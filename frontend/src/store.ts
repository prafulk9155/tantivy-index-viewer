import { create } from 'zustand';

export interface SchemaField {
  name: string;
  type: string;
  stored: boolean;
  indexed: boolean;
  fast: boolean;
}

export interface IndexStats {
  num_docs: number;
  num_deleted_docs: number;
  num_segments: number;
  index_size_bytes: number;
  last_modified_ms: number;
  field_type_counts: Record<string, number>;
}

export interface SegmentInfo {
  id: string;
  num_docs: number;
  num_deleted_docs: number;
  max_doc: number;
  size_in_bytes: number;
}

interface AppState {
  connectedPath: string | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  error: string | null;
  schema: SchemaField[];
  stats: IndexStats | null;
  segments: SegmentInfo[];
  
  // Local storage persisted state
  recentPaths: string[];
  queryHistory: string[];
  savedQueries: { name: string; query: string }[];
  themeMode: 'light' | 'dark';
  idField: string;
  backendUrl: string;

  // API Actions
  connectIndex: (path: string) => Promise<boolean>;
  closeIndex: () => Promise<void>;
  createMockIndex: (path: string) => Promise<{ success: boolean; message: string }>;
  fetchSchema: () => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchSegments: () => Promise<void>;
  
  // Local Actions
  addRecentPath: (path: string) => void;
  clearRecentPaths: () => void;
  addQueryHistory: (query: string) => void;
  clearQueryHistory: () => void;
  deleteHistoryItem: (query: string) => void;
  saveQuery: (name: string, query: string) => void;
  deleteSavedQuery: (name: string) => void;
  setThemeMode: (mode: 'light' | 'dark') => void;
  setIdField: (field: string) => void;
  setBackendUrl: (url: string) => void;
}

export const BACKEND_URL = (import.meta.env.VITE_API_URL as string) || (import.meta.env.DEV ? 'http://127.0.0.1:8085/api' : '/api');

// Safe localStorage helper
const getLocal = <T>(key: string, fallback: T): T => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

const setLocal = (key: string, val: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.error('Failed to write to localStorage:', e);
  }
};

export const useAppStore = create<AppState>((set, get) => ({
  connectedPath: getLocal('connectedPath', null),
  connectionStatus: getLocal('connectedPath', null) ? 'connected' : 'disconnected',
  error: null,
  schema: [],
  stats: null,
  segments: [],
  
  recentPaths: getLocal('recentPaths', []),
  queryHistory: getLocal('queryHistory', []),
  savedQueries: getLocal('savedQueries', []),
  themeMode: getLocal('themeMode', 'dark'),
  idField: getLocal('idField', 'id'),
  backendUrl: getLocal('backendUrl', BACKEND_URL),

  connectIndex: async (path: string) => {
    set({ connectionStatus: 'connecting', error: null });
    try {
      const response = await fetch(`${get().backendUrl}/index/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
      
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Failed to open index');
      }
      
      await response.json();
      set({
        connectedPath: path,
        connectionStatus: 'connected',
        error: null,
      });
      setLocal('connectedPath', path);
      get().addRecentPath(path);
      
      // Auto-load index data
      await get().fetchSchema();
      await get().fetchStats();
      await get().fetchSegments();
      return true;
    } catch (e: any) {
      set({ connectionStatus: 'error', error: e.message || 'Connection failed' });
      return false;
    }
  },

  closeIndex: async () => {
    try {
      await fetch(`${get().backendUrl}/index/close`, { method: 'POST' });
    } catch (e) {
      console.error('Error closing index on backend:', e);
    }
    set({
      connectedPath: null,
      connectionStatus: 'disconnected',
      schema: [],
      stats: null,
      segments: [],
      error: null,
    });
    localStorage.removeItem('connectedPath');
  },

  createMockIndex: async (path: string) => {
    try {
      const response = await fetch(`${get().backendUrl}/index/create-mock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Mock generation failed');
      }
      const data = await response.json();
      return { success: true, message: data.message };
    } catch (e: any) {
      return { success: false, message: e.message || 'Mock generation failed' };
    }
  },

  fetchSchema: async () => {
    if (!get().connectedPath) return;
    try {
      const res = await fetch(`${get().backendUrl}/schema`);
      if (res.ok) {
        const data = await res.json();
        set({ schema: data.fields });
        // Attempt to auto-detect ID field if not set
        const fields = data.fields as SchemaField[];
        const hasId = fields.find(f => f.name.toLowerCase() === 'id' || f.name.toLowerCase() === '_id');
        if (hasId) {
          set({ idField: hasId.name });
          setLocal('idField', hasId.name);
        } else if (fields.length > 0) {
          set({ idField: fields[0].name });
          setLocal('idField', fields[0].name);
        }
      }
    } catch (e) {
      console.error('Error fetching schema:', e);
    }
  },

  fetchStats: async () => {
    if (!get().connectedPath) return;
    try {
      const res = await fetch(`${get().backendUrl}/stats`);
      if (res.ok) {
        const data = await res.json();
        set({ stats: data });
      }
    } catch (e) {
      console.error('Error fetching stats:', e);
    }
  },

  fetchSegments: async () => {
    if (!get().connectedPath) return;
    try {
      const res = await fetch(`${get().backendUrl}/segments`);
      if (res.ok) {
        const data = await res.json();
        set({ segments: data });
      }
    } catch (e) {
      console.error('Error fetching segments:', e);
    }
  },

  addRecentPath: (path: string) => {
    const list = get().recentPaths.filter(p => p !== path);
    const updated = [path, ...list].slice(0, 5); // Keep top 5
    set({ recentPaths: updated });
    setLocal('recentPaths', updated);
  },

  clearRecentPaths: () => {
    set({ recentPaths: [] });
    setLocal('recentPaths', []);
  },

  addQueryHistory: (query: string) => {
    if (!query.trim()) return;
    const list = get().queryHistory.filter(q => q !== query);
    const updated = [query, ...list].slice(0, 50); // Keep top 50
    set({ queryHistory: updated });
    setLocal('queryHistory', updated);
  },

  clearQueryHistory: () => {
    set({ queryHistory: [] });
    setLocal('queryHistory', []);
  },

  deleteHistoryItem: (query: string) => {
    const updated = get().queryHistory.filter(q => q !== query);
    set({ queryHistory: updated });
    setLocal('queryHistory', updated);
  },

  saveQuery: (name: string, query: string) => {
    const list = get().savedQueries.filter(q => q.name !== name);
    const updated = [{ name, query }, ...list];
    set({ savedQueries: updated });
    setLocal('savedQueries', updated);
  },

  deleteSavedQuery: (name: string) => {
    const updated = get().savedQueries.filter(q => q.name !== name);
    set({ savedQueries: updated });
    setLocal('savedQueries', updated);
  },

  setThemeMode: (themeMode: 'light' | 'dark') => {
    set({ themeMode });
    setLocal('themeMode', themeMode);
  },

  setIdField: (idField: string) => {
    set({ idField });
    setLocal('idField', idField);
  },

  setBackendUrl: (backendUrl: string) => {
    set({ backendUrl });
    setLocal('backendUrl', backendUrl);
  },
}));
