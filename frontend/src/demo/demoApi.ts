// Backend stand-in for the hosted demo (npm run build:demo). It answers the same /api routes as the
// real backend, from the 1,000 documents of mock_index held in memory. Edits last until a reload.
import documents from './documents.json';
import { compile, type Doc } from './query';

export const DEMO_API = '/demo-api';
export const DEMO_PATH = 'mock_index (sample data)';

const FIELDS = [
  { name: 'id', type: 'u64', stored: true, indexed: false, fast: true },
  { name: 'title', type: 'text', stored: true, indexed: true, fast: false },
  { name: 'description', type: 'text', stored: true, indexed: true, fast: false },
  { name: 'category', type: 'text', stored: true, indexed: true, fast: true },
  { name: 'price', type: 'f64', stored: true, indexed: false, fast: true },
  { name: 'in_stock', type: 'bool', stored: true, indexed: false, fast: true },
  { name: 'rating', type: 'f64', stored: true, indexed: false, fast: true },
  { name: 'created_at', type: 'date', stored: true, indexed: false, fast: true },
  { name: 'tags', type: 'text', stored: true, indexed: true, fast: false },
];
const NAMES = FIELDS.map((f) => f.name);
const INDEX_BYTES = 133_000; // size of the files in mock_index/

let docs: Doc[] = (documents as Doc[]).map((d) => ({ ...d }));
let deleted = 0;
let modified = Date.UTC(2026, 5, 15);

// The three segments of mock_index; documents added in the demo go to a new one.
const BASE_SEGMENTS = [
  { id: '55c755cf', max_doc: 428 },
  { id: '9b195578', max_doc: 302 },
  { id: '1bfe9c89', max_doc: 270 },
];

function segments() {
  const added = Math.max(0, docs.length + deleted - 1000);
  const list = [...BASE_SEGMENTS, ...(added ? [{ id: 'demo0001', max_doc: added }] : [])];
  return list.map((s, i) => {
    const gone = i === 0 ? Math.min(deleted, s.max_doc) : 0;
    return { ...s, num_docs: s.max_doc - gone, num_deleted_docs: gone, size_in_bytes: Math.round((s.max_doc / 1000) * INDEX_BYTES) };
  });
}

const idIndex = (idField: string, id: unknown) => docs.findIndex((d) => String(d[idField]) === String(id));

function insert(doc: Doc, idField: string) {
  if (doc[idField] === undefined || doc[idField] === '') throw new Error(`Missing field '${idField}'`);
  docs.push(doc);
}
function update(id: unknown, doc: Doc, idField: string) {
  const i = idIndex(idField, id);
  if (i < 0) throw new Error(`Document ${id} not found`);
  docs[i] = doc;
  deleted += 1; // an update is a delete plus an add
}
function remove(id: unknown, idField: string) {
  const i = idIndex(idField, id);
  if (i < 0) throw new Error(`Document ${id} not found`);
  docs.splice(i, 1);
  deleted += 1;
}

function search(body: { query?: string; limit?: number; offset?: number; sort_by?: string; sort_order?: string }) {
  const t0 = performance.now();
  const score = compile(body.query ?? '*', NAMES);
  const hits = docs.map((doc) => ({ doc, s: score(doc) })).filter((h) => h.s > 0);
  if (body.sort_by) {
    const key = body.sort_by;
    const dir = body.sort_order === 'desc' ? -1 : 1;
    hits.sort((a, b) => {
      const [x, y] = [a.doc[key] as string | number, b.doc[key] as string | number];
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  } else {
    hits.sort((a, b) => b.s - a.s);
  }
  const from = body.offset ?? 0;
  return {
    results: hits.slice(from, from + (body.limit ?? 50)).map((h) => h.doc),
    total_results: hits.length,
    query_time_ms: Math.round((performance.now() - t0) * 100) / 100,
  };
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

const csvCell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`; // never a formula in a spreadsheet
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function handle(method: string, url: URL, body: any): Response {
  const route = url.pathname.slice(DEMO_API.length);
  const idField = url.searchParams.get('id_field') || body?.id_field || 'id';
  const changed = (data: unknown) => { modified = Date.now(); return json(data); };

  if (route === '/index/open' || route === '/index/close') return json({ success: true });
  if (route === '/index/create-mock') return json({ message: 'The demo already uses the sample index.' });
  if (route === '/schema') return json({ fields: FIELDS });
  if (route === '/segments') return json(segments());
  if (route === '/stats') {
    const field_type_counts: Record<string, number> = {};
    for (const f of FIELDS) field_type_counts[f.type] = (field_type_counts[f.type] ?? 0) + 1;
    const segs = segments();
    return json({
      num_docs: docs.length, num_deleted_docs: deleted, num_segments: segs.length,
      index_size_bytes: segs.reduce((sum, s) => sum + s.size_in_bytes, 0), last_modified_ms: modified, field_type_counts,
    });
  }
  if (route === '/search') return json(search(body));
  if (route === '/export') {
    const rows = search({ query: body.query, limit: docs.length }).results;
    if (body.format !== 'csv') return json(rows);
    return new Response([NAMES.join(','), ...rows.map((d) => NAMES.map((n) => csvCell(d[n])).join(','))].join('\n'),
      { headers: { 'Content-Type': 'text/csv' } });
  }
  if (route === '/document' && method === 'POST') { insert(body, idField); return changed({ success: true }); }
  if (route === '/document/bulk') {
    const errors: string[] = [];
    let ok = 0;
    for (const doc of body.documents as Doc[]) {
      try {
        if (body.action === 'insert') insert(doc, idField);
        else if (body.action === 'update') update(doc[idField], doc, idField);
        else remove(doc[idField], idField);
        ok++;
      } catch (e) { errors.push((e as Error).message); }
    }
    return changed({ success_count: ok, failure_count: errors.length, errors });
  }
  const one = /^\/document\/([^/]+)$/.exec(route);
  if (one) {
    const id = decodeURIComponent(one[1]);
    if (method === 'PUT') { update(id, body, idField); return changed({ success: true }); }
    if (method === 'DELETE') { remove(id, idField); return changed({ success: true }); }
    const i = idIndex(idField, id);
    return i < 0 ? json({ error: 'not found' }, 404) : json(docs[i]);
  }
  return new Response('Not found', { status: 404 });
}

/** Sends the app's own API calls to the in-memory backend; every other request goes to the network. */
export function installDemoApi() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin || !url.pathname.startsWith(DEMO_API)) return realFetch(input, init);
    try {
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
      return handle((init?.method ?? 'GET').toUpperCase(), url, body);
    } catch (e) {
      return new Response((e as Error).message, { status: 400 });
    }
  };
}
