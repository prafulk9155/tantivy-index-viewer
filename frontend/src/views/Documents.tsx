import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  OutlinedInput,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Plus,
  Eye,
  Trash2,
  Download,
  SlidersHorizontal,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../store';
import { DocDrawer } from '../components/DocDrawer';
import { CreateDocModal } from '../components/CreateDocModal';
import { BulkOperations } from '../components/BulkOperations';

export const Documents: React.FC = () => {
  const schema = useAppStore(state => state.schema);
  const idField = useAppStore(state => state.idField);
  const backendUrl = useAppStore(state => state.backendUrl);
  const fetchStats = useAppStore(state => state.fetchStats);
  const fetchSegments = useAppStore(state => state.fetchSegments);

  // Table State
  const [docs, setDocs] = useState<any[]>([]);
  const [totalDocs, setTotalDocs] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Sort State
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Column visibility
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);

  // Drawer/Modal State
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [showBulk, setShowBulk] = useState(false);

  // Delete Confirm Dialog State
  const [deleteConfirmDoc, setDeleteConfirmDoc] = useState<any | null>(null);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Initialize columns when schema is loaded
  useEffect(() => {
    if (schema.length > 0 && visibleColumns.length === 0) {
      // Show first 4 columns by default to avoid clutter
      setVisibleColumns(schema.slice(0, 4).map(f => f.name));
    }
  }, [schema, visibleColumns]);

  // Fetch documents
  const loadDocs = async () => {
    try {
      const offset = page * rowsPerPage;
      const response = await fetch(`${backendUrl}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: '*',
          limit: rowsPerPage,
          offset,
          sort_by: sortBy || undefined,
          sort_order: sortBy ? sortOrder : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }

      const data = await response.json();
      setDocs(data.results);
      setTotalDocs(data.total_results);
    } catch (e: any) {
      console.error(e);
      setAlertMsg({ type: 'error', text: e.message || 'Failed to load documents' });
    }
  };

  useEffect(() => {
    loadDocs();
  }, [page, rowsPerPage, sortBy, sortOrder]);

  const handleSort = (field: string) => {
    const isAsc = sortBy === field && sortOrder === 'asc';
    setSortBy(field);
    setSortOrder(isAsc ? 'desc' : 'asc');
  };

  const handleChangePage = (_: any, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // CRUD Actions
  const handleCreateSubmit = async (docPayload: any) => {
    try {
      const res = await fetch(`${backendUrl}/document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docPayload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Create operation failed');
      }

      setAlertMsg({ type: 'success', text: 'Document created successfully!' });
      loadDocs();
      fetchStats();
      fetchSegments();
      return true;
    } catch (e: any) {
      setAlertMsg({ type: 'error', text: e.message || 'Failed to create document' });
      return false;
    }
  };

  const handleUpdateSubmit = async (docPayload: any) => {
    if (!selectedDoc) return false;
    const docId = selectedDoc[idField];
    if (docId === undefined) {
      setAlertMsg({ type: 'error', text: `Missing value for ID field '${idField}'` });
      return false;
    }

    try {
      const res = await fetch(`${backendUrl}/document/${docId}?id_field=${idField}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docPayload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Update operation failed');
      }

      setAlertMsg({ type: 'success', text: 'Document updated successfully!' });
      loadDocs();
      fetchStats();
      fetchSegments();
      return true;
    } catch (e: any) {
      setAlertMsg({ type: 'error', text: e.message || 'Failed to update document' });
      return false;
    }
  };

  const handleDeleteTrigger = (doc: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmDoc(doc);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmDoc) return;
    const docId = deleteConfirmDoc[idField];

    try {
      const res = await fetch(`${backendUrl}/document/${docId}?id_field=${idField}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Delete failed');
      }

      setAlertMsg({ type: 'success', text: 'Document deleted successfully!' });
      loadDocs();
      fetchStats();
      fetchSegments();
    } catch (e: any) {
      setAlertMsg({ type: 'error', text: e.message || 'Failed to delete document' });
    } finally {
      setDeleteConfirmDoc(null);
    }
  };

  // Export
  const handleExport = async (format: 'json' | 'csv') => {
    try {
      const res = await fetch(`${backendUrl}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: '*',
          format,
          id_field: idField,
        }),
      });

      if (!res.ok) throw new Error('Export failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `export_${Date.now()}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      setAlertMsg({ type: 'error', text: e.message || 'Export failed' });
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, animation: 'fadeIn 0.4s ease-out' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
            Document Explorer
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
            Browse, inspect, and manage documents in the index.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => setShowBulk(!showBulk)}
            startIcon={<Upload size={16} />}
            sx={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-color)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              '&:hover': { borderColor: 'var(--border-color-hover)', background: 'rgba(255,255,255,0.02)' },
            }}
          >
            Bulk Operations
          </Button>

          <Button
            variant="outlined"
            onClick={() => handleExport('json')}
            startIcon={<Download size={16} />}
            sx={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-color)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              '&:hover': { borderColor: 'var(--border-color-hover)' },
            }}
          >
            Export JSON
          </Button>

          <Button
            variant="outlined"
            onClick={() => handleExport('csv')}
            startIcon={<Download size={16} />}
            sx={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-color)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              '&:hover': { borderColor: 'var(--border-color-hover)' },
            }}
          >
            Export CSV
          </Button>

          <Button
            variant="contained"
            onClick={() => setCreateModalOpen(true)}
            startIcon={<Plus size={16} />}
            sx={{
              background: 'var(--primary)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              '&:hover': { background: 'var(--primary-hover)' },
            }}
          >
            Add Document
          </Button>
        </Box>
      </Box>

      {alertMsg && (
        <Alert severity={alertMsg.type} onClose={() => setAlertMsg(null)} sx={{ borderRadius: 2 }}>
          {alertMsg.text}
        </Alert>
      )}

      {showBulk && (
        <Box sx={{ mb: 2 }}>
          <BulkOperations
            onComplete={() => {
              loadDocs();
              fetchStats();
              fetchSegments();
            }}
          />
        </Box>
      )}

      <Paper
        className="glass-panel"
        sx={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid var(--border-color)' }}>
          {/* Column Toggle Menu */}
          <FormControl sx={{ m: 0, width: 220 }} size="small">
            <InputLabel id="column-select-label" sx={{ color: 'var(--text-secondary)' }}>
              Toggle Columns
            </InputLabel>
            <Select
              labelId="column-select-label"
              id="column-select"
              multiple
              value={visibleColumns}
              onChange={(e) => setVisibleColumns(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
              input={
                <OutlinedInput
                  label="Toggle Columns"
                  sx={{
                    color: 'var(--text-primary)',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color-hover)' },
                  }}
                />
              }
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <SlidersHorizontal size={14} style={{ color: 'var(--text-secondary)' }} />
                  <Typography variant="body2">{selected.length} columns</Typography>
                </Box>
              )}
              MenuProps={{
                slotProps: {
                  paper: {
                    sx: {
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-color)',
                    },
                  },
                },
              }}
            >
              {schema.map((field) => (
                <MenuItem key={field.name} value={field.name} sx={{ py: 0.5 }}>
                  <Checkbox checked={visibleColumns.indexOf(field.name) > -1} size="small" />
                  <ListItemText primary={<Typography style={{ fontSize: 13 }}>{field.name}</Typography>} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <TableContainer sx={{ maxHeight: 'calc(100vh - 350px)' }}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow sx={{ '& th': { background: 'var(--bg-primary)', color: 'var(--text-secondary)', fontWeight: 600, py: 1.5, borderColor: 'var(--border-color)' } }}>
                {visibleColumns.map((colName) => {
                  const fieldInfo = schema.find(f => f.name === colName);
                  const isSortable = fieldInfo?.fast;
                  return (
                    <TableCell
                      key={colName}
                      onClick={() => isSortable && handleSort(colName)}
                      sx={{
                        cursor: isSortable ? 'pointer' : 'default',
                        userSelect: 'none',
                        '&:hover': isSortable ? { color: 'var(--text-primary)' } : {},
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {colName}
                        {isSortable && (
                          sortBy === colName ? (
                            sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                          ) : (
                            <ArrowUpDown size={12} style={{ color: 'var(--text-muted)' }} />
                          )
                        )}
                      </Box>
                    </TableCell>
                  );
                })}
                <TableCell align="right" sx={{ width: 120 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            
            <TableBody>
              {docs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={visibleColumns.length + 1} align="center" sx={{ py: 4, color: 'var(--text-muted)' }}>
                    No documents found.
                  </TableCell>
                </TableRow>
              ) : (
                docs.map((doc, idx) => (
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
                    {visibleColumns.map((colName) => {
                      const val = doc[colName];
                      let displayVal = '';
                      if (val !== undefined && val !== null) {
                        displayVal = typeof val === 'object' ? JSON.stringify(val) : val.toString();
                      }
                      return (
                        <TableCell key={colName} sx={{ fontFamily: 'monospace', fontSize: 12, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {displayVal}
                        </TableCell>
                      );
                    })}
                    <TableCell align="right" sx={{ py: 0.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }} onClick={(e) => e.stopPropagation()}>
                        <Tooltip title="View / Edit">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedDoc(doc);
                              setDrawerOpen(true);
                            }}
                            sx={{ color: 'var(--text-secondary)' }}
                          >
                            <Eye size={16} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            onClick={(e) => handleDeleteTrigger(doc, e)}
                            sx={{ color: 'var(--danger)' }}
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100]}
          component="div"
          count={totalDocs}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            background: 'var(--bg-primary)',
            color: 'var(--text-secondary)',
            borderTop: '1px solid var(--border-color)',
            '& .MuiTablePagination-selectIcon': { color: 'var(--text-secondary)' },
          }}
        />
      </Paper>

      {/* Side Drawer JSON Viewer */}
      <DocDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedDoc(null);
        }}
        document={selectedDoc}
        onSave={handleUpdateSubmit}
      />

      {/* Add Document Modal */}
      <CreateDocModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteConfirmDoc}
        onClose={() => setDeleteConfirmDoc(null)}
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
        <DialogTitle sx={{ fontFamily: 'Outfit, sans-serif' }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to delete this document with {idField} = "{deleteConfirmDoc?.[idField]}"?
            This action cannot be undone and will commit immediately.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteConfirmDoc(null)} sx={{ color: 'var(--text-secondary)' }}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
