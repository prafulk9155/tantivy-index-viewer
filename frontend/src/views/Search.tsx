import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListSubheader,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  Star,
  Trash,
  Clock,
  HelpCircle,
  Eye,
} from 'lucide-react';
import { useAppStore } from '../store';
import { DocDrawer } from '../components/DocDrawer';

export const Search: React.FC = () => {
  const queryHistory = useAppStore(state => state.queryHistory);
  const savedQueries = useAppStore(state => state.savedQueries);
  const addQueryHistory = useAppStore(state => state.addQueryHistory);
  const deleteHistoryItem = useAppStore(state => state.deleteHistoryItem);
  const saveQuery = useAppStore(state => state.saveQuery);
  const deleteSavedQuery = useAppStore(state => state.deleteSavedQuery);
  const idField = useAppStore(state => state.idField);
  const backendUrl = useAppStore(state => state.backendUrl);

  // Search States
  const [queryInput, setQueryInput] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [totalResults, setTotalResults] = useState<number | null>(null);
  const [timeMs, setTimeMs] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Details drawer
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Save Query Dialog
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState('');

  const executeSearch = async (queryString: string) => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const response = await fetch(`${backendUrl}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryString,
          limit: 50,
          offset: 0,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Search failed');
      }

      const data = await response.json();
      setResults(data.results);
      setTotalResults(data.total_results);
      setTimeMs(data.query_time_ms);
      addQueryHistory(queryString);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || 'Search execution failed');
      setResults([]);
      setTotalResults(null);
      setTimeMs(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchClick = () => {
    executeSearch(queryInput);
  };

  const handleHistoryClick = (q: string) => {
    setQueryInput(q);
    executeSearch(q);
  };

  const handleSaveQueryTrigger = () => {
    if (!queryInput.trim()) return;
    setSaveName('');
    setSaveDialogOpen(true);
  };

  const handleSaveQueryConfirm = () => {
    if (saveName.trim() && queryInput.trim()) {
      saveQuery(saveName, queryInput);
      setSaveDialogOpen(false);
    }
  };

  const examples = [
    { title: 'Full Text', code: 'laptop gaming' },
    { title: 'Field Search', code: 'title:laptop' },
    { title: 'Boolean Search', code: 'title:laptop AND category:electronics' },
    { title: 'Range Search', code: 'price:[1000 TO 5000]' },
    { title: 'Fuzzy Search', code: 'lapto~' },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, animation: 'fadeIn 0.4s ease-out' }}>
      <Box>
        <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
          Search Console
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
          Run powerful search queries against your Tantivy index.
        </Typography>
      </Box>

      {errorMsg && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {errorMsg}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '9fr 3fr' }, gap: 3 }}>
        {/* Main Search Panel */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper
            className="glass-panel"
            sx={{
              p: 3,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
            }}
          >
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Enter query (e.g. title:laptop AND price:[100 TO 500]) or leave empty for *..."
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchClick()}
                disabled={loading}
                size="small"
                slotProps={{
                  input: {
                    sx: {
                      color: 'var(--text-primary)',
                      fontFamily: 'monospace',
                      fontSize: 13,
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color)' },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color-hover)' },
                    },
                  },
                }}
              />
              <IconButton
                onClick={handleSaveQueryTrigger}
                disabled={!queryInput.trim()}
                sx={{ color: 'var(--warning)', border: '1px solid var(--border-color)', borderRadius: 2 }}
              >
                <Star size={18} />
              </IconButton>
              <Button
                variant="contained"
                onClick={handleSearchClick}
                disabled={loading}
                startIcon={<SearchIcon size={16} />}
                sx={{
                  background: 'var(--primary)',
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 600,
                  px: 3,
                  textTransform: 'none',
                  '&:hover': { background: 'var(--primary-hover)' },
                }}
              >
                Search
              </Button>
            </Box>

            <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'var(--text-muted)' }}>
                <HelpCircle size={14} />
                <Typography variant="caption" sx={{ fontSize: 11 }}>
                  Supports Lucene Query Parser Syntax
                </Typography>
              </Box>
              
              {totalResults !== null && (
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: 13 }}>
                  <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{totalResults}</span> results • Query Time:{' '}
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>{timeMs}ms</span>
                </Typography>
              )}
            </Box>
          </Paper>

          {/* Results Table */}
          {totalResults !== null && (
            <Paper
              className="glass-panel"
              sx={{
                background: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)',
                overflow: 'hidden',
              }}
            >
              {results.length === 0 ? (
                <Box sx={{ p: 4, textAlign: 'center', color: 'var(--text-muted)' }}>
                  No documents matched your query.
                </Box>
              ) : (
                <TableContainer sx={{ maxHeight: 500 }}>
                  <Table size="small">
                    <TableHead sx={{ background: 'var(--bg-primary)' }}>
                      <TableRow sx={{ '& th': { color: 'var(--text-secondary)', fontWeight: 600, py: 1.5, borderColor: 'var(--border-color)' } }}>
                        <TableCell>ID Field</TableCell>
                        <TableCell>Document Payload Preview</TableCell>
                        <TableCell align="right" sx={{ width: 80 }}>Inspect</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.map((doc, idx) => {
                        const preview = { ...doc };
                        delete preview[idField];
                        const previewStr = JSON.stringify(preview);
                        return (
                          <TableRow
                            key={idx}
                            hover
                            onClick={() => {
                              setSelectedDoc(doc);
                              setDrawerOpen(true);
                            }}
                            sx={{
                              cursor: 'pointer',
                              '&:hover': { background: 'rgba(255,255,255,0.01)' },
                              '& td': { color: 'var(--text-primary)', py: 1.5, borderColor: 'var(--border-color)' },
                            }}
                          >
                            <TableCell sx={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 12 }}>
                              {doc[idField] !== undefined ? doc[idField].toString() : `Row #${idx}`}
                            </TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, maxWidth: 450, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                              {previewStr}
                            </TableCell>
                            <TableCell align="right">
                              <IconButton size="small" sx={{ color: 'var(--text-secondary)' }}>
                                <Eye size={16} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          )}
        </Box>

        {/* Sidebar Controls */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Query Examples */}
          <Paper
            className="glass-panel"
            sx={{
              p: 2.5,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, mb: 1.5 }}>
              Query Templates
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {examples.map((ex, i) => (
                <Box key={i}>
                  <Typography variant="caption" sx={{ color: 'var(--text-secondary)', display: 'block', mb: 0.2 }}>
                    {ex.title}
                  </Typography>
                  <Box
                    onClick={() => setQueryInput(ex.code)}
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      background: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                      fontFamily: 'monospace',
                      fontSize: 11,
                      color: 'var(--primary)',
                      cursor: 'pointer',
                      wordBreak: 'break-all',
                      '&:hover': { borderColor: 'var(--primary)' },
                    }}
                  >
                    {ex.code}
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>

          {/* History and Favorites */}
          <Paper
            className="glass-panel"
            sx={{
              p: 2,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
              maxHeight: 450,
              overflowY: 'auto',
            }}
          >
            {/* Favorites List */}
            {savedQueries.length > 0 && (
              <>
                <List
                  subheader={
                    <ListSubheader sx={{ background: 'transparent', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 12, px: 1, py: 0.5, lineHeight: 'normal' }}>
                      Favorite Queries
                    </ListSubheader>
                  }
                  disablePadding
                  sx={{ mb: 2 }}
                >
                  {savedQueries.map((item, i) => (
                    <ListItem
                      key={i}
                      disablePadding
                      secondaryAction={
                        <IconButton size="small" onClick={() => deleteSavedQuery(item.name)} sx={{ color: 'var(--text-muted)' }}>
                          <Trash size={12} />
                        </IconButton>
                      }
                      sx={{ borderBottom: '1px solid var(--border-color)' }}
                    >
                      <ListItemText
                        onClick={() => handleHistoryClick(item.query)}
                        primary={<Typography sx={{ fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--text-primary)' }}>{item.name}</Typography>}
                        secondary={<Typography sx={{ fontSize: 10, cursor: 'pointer', fontFamily: 'monospace', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{item.query}</Typography>}
                        sx={{ py: 1, pr: 4 }}
                      />
                    </ListItem>
                  ))}
                </List>
                <Divider sx={{ borderColor: 'var(--border-color)', my: 1.5 }} />
              </>
            )}

            {/* History List */}
            <List
              subheader={
                <ListSubheader sx={{ background: 'transparent', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 12, px: 1, py: 0.5, lineHeight: 'normal' }}>
                  Query History
                </ListSubheader>
              }
              disablePadding
            >
              {queryHistory.length === 0 ? (
                <Box sx={{ p: 2, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
                  No history.
                </Box>
              ) : (
                queryHistory.map((q, i) => (
                  <ListItem
                    key={i}
                    disablePadding
                    secondaryAction={
                      <IconButton size="small" onClick={() => deleteHistoryItem(q)} sx={{ color: 'var(--text-muted)' }}>
                        <Trash size={12} />
                      </IconButton>
                    }
                    sx={{ borderBottom: '1px solid var(--border-color)' }}
                  >
                    <Clock size={12} style={{ color: 'var(--text-muted)', marginRight: 6 }} />
                    <ListItemText
                      onClick={() => handleHistoryClick(q)}
                      primary={<Typography sx={{ fontSize: 11, cursor: 'pointer', fontFamily: 'monospace', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>{q}</Typography>}
                      sx={{ py: 1, pr: 4 }}
                    />
                  </ListItem>
                ))
              )}
            </List>
          </Paper>
        </Box>
      </Box>

      {/* Save Query Dialog */}
      <Dialog
        open={saveDialogOpen}
        onClose={() => setSaveDialogOpen(false)}
        slotProps={{
          paper: {
            sx: {
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
            },
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: 'Outfit, sans-serif' }}>Save Query as Favorite</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Query Name"
            fullWidth
            variant="outlined"
            size="small"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            slotProps={{
              inputLabel: { sx: { color: 'var(--text-secondary)' } },
              input: {
                sx: {
                  color: 'var(--text-primary)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color)' },
                },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSaveDialogOpen(false)} sx={{ color: 'var(--text-secondary)' }}>
            Cancel
          </Button>
          <Button onClick={handleSaveQueryConfirm} variant="contained" sx={{ background: 'var(--primary)' }} disabled={!saveName.trim()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Doc details drawer */}
      <DocDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedDoc(null);
        }}
        document={selectedDoc}
        onSave={async () => false}
        readOnly
      />
    </Box>
  );
};

export default Search;
