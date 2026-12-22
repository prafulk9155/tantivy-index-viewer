// A small subset of Tantivy's query syntax, evaluated in the browser for the hosted demo:
//   laptop · title:laptop · a AND b · a OR b · NOT a · -a · "exact phrase" · price:[10 TO 50] · lapto~ · *
export type Doc = Record<string, unknown>;

const TEXT_FIELDS = ['title', 'description', 'category', 'tags'];

export const tokenize = (value: unknown): string[] =>
  String(value ?? '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

const withinOneEdit = (a: string, b: string): boolean => {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  return long.slice(i + 1) === short.slice(i);
};

type Clause = { field?: string; text: string; phrase: boolean };

const LEX = /\s*(\(|\)|(?:-)?(?:[\w.]+:)?(?:"[^"]*"|[[{][^\]}]*[\]}]|[^\s()]+))/y;

function lex(query: string): string[] {
  const out: string[] = [];
  LEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while (LEX.lastIndex < query.trimEnd().length && (m = LEX.exec(query))) out.push(m[1]);
  return out;
}

const comparable = (value: unknown): number | string => {
  if (typeof value === 'number') return value;
  const n = Number(value);
  return value !== '' && !Number.isNaN(n) ? n : String(value).toLowerCase();
};

/** Score of one clause against a document; 0 means no match. */
function scoreClause(doc: Doc, { field, text, phrase }: Clause, fields: string[]): number {
  if (field && !fields.includes(field)) throw new Error(`Field does not exist: '${field}'`);
  if (text === '*') return 1;

  const range = /^([[{])\s*(\S+)\s+TO\s+(\S+)\s*([\]}])$/.exec(text);
  if (range) {
    if (!field) throw new Error('A range query needs a field, for example price:[10 TO 50]');
    const v = comparable(doc[field]);
    const [lo, hi] = [comparable(range[2]), comparable(range[3])];
    const above = range[2] === '*' || (range[1] === '[' ? v >= lo : v > lo);
    const below = range[3] === '*' || (range[4] === ']' ? v <= hi : v < hi);
    return above && below ? 1 : 0;
  }

  const fuzzy = !phrase && text.endsWith('~');
  const wanted = tokenize(fuzzy ? text.slice(0, -1) : text);
  if (!wanted.length) return 0;

  let score = 0;
  for (const f of field ? [field] : TEXT_FIELDS) {
    if (!TEXT_FIELDS.includes(f)) {
      if (String(doc[f]).toLowerCase() === text.toLowerCase()) score += 1;
      continue;
    }
    const words = tokenize(doc[f]);
    const hits = phrase || wanted.length > 1
      ? words.filter((_, i) => wanted.every((w, k) => words[i + k] === w)).length
      : words.filter((w) => (fuzzy ? withinOneEdit(w, wanted[0]) : w === wanted[0])).length;
    // More matches in a shorter field rank higher.
    if (hits) score += hits / Math.sqrt(words.length);
  }
  return score;
}

/** Compiles a query into a scoring function. AND binds tighter than OR; bare words are ORed, as in Tantivy. */
export function compile(query: string, fields: string[]): (doc: Doc) => number {
  const tokens = lex(query.trim() || '*');
  let pos = 0;
  type Node = (doc: Doc) => number;

  const parseOr = (): Node => {
    const parts = [parseAnd()];
    const excluded: Node[] = [];
    while (pos < tokens.length && tokens[pos] !== ')') {
      if (tokens[pos] === 'OR') pos++;
      if (tokens[pos] === 'NOT' || /^-./.test(tokens[pos] ?? '')) excluded.push(parseNegated());
      else parts.push(parseAnd());
    }
    return (doc) => (excluded.some((n) => n(doc) > 0) ? 0 : parts.reduce((sum, n) => sum + n(doc), 0));
  };
  // Returns the clause that must NOT match.
  const parseNegated = (): Node => {
    if (tokens[pos] === 'NOT') pos++;
    else tokens[pos] = tokens[pos].slice(1);
    return parseUnit();
  };
  const parseAnd = (): Node => {
    const parts = [parseMaybeNot()];
    while (tokens[pos] === 'AND') { pos++; parts.push(parseMaybeNot()); }
    return (doc) => {
      const scores = parts.map((n) => n(doc));
      return scores.every((s) => s > 0) ? scores.reduce((a, b) => a + b, 0) : 0;
    };
  };
  const parseMaybeNot = (): Node => {
    if (tokens[pos] === 'NOT' || /^-./.test(tokens[pos] ?? '')) {
      const n = parseNegated();
      return (doc) => (n(doc) > 0 ? 0 : 1);
    }
    return parseUnit();
  };
  const parseUnit = (): Node => {
    const t = tokens[pos++];
    if (t === undefined || t === ')' || t === 'AND' || t === 'OR') throw new Error('Syntax Error: the query is incomplete');
    if (t === '(') {
      const inner = parseOr();
      if (tokens[pos++] !== ')') throw new Error("Syntax Error: missing ')'");
      return inner;
    }
    const m = /^(?:([\w.]+):)?(.+)$/s.exec(t);
    if (!m) throw new Error(`Syntax Error: '${t}'`);
    const phrase = m[2].startsWith('"');
    const clause: Clause = { field: m[1], text: phrase ? m[2].replace(/^"|"$/g, '') : m[2], phrase };
    return (doc) => scoreClause(doc, clause, fields);
  };

  const root = parseOr();
  if (pos < tokens.length) throw new Error(`Syntax Error near '${tokens[pos]}'`);
  return root;
}
