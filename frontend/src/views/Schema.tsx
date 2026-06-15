import React, { useState } from 'react';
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
  Button,
  Chip,
  Alert,
} from '@mui/material';
import { Copy, Download, Check, HelpCircle } from 'lucide-react';
import { useAppStore } from '../store';

export const Schema: React.FC = () => {
  const schema = useAppStore(state => state.schema);
  const [copied, setCopied] = useState(false);

  const schemaJson = React.useMemo(() => {
    const formatted: Record<string, string> = {};
    schema.forEach(field => {
      formatted[field.name] = field.type;
    });
    return JSON.stringify(formatted, null, 2);
  }, [schema]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(schemaJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy schema:', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([schemaJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tantivy_schema.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, animation: 'fadeIn 0.4s ease-out' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
            Index Schema
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
            Inspect the field types and parameters of the open Tantivy index.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={handleCopy}
            startIcon={copied ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
            sx={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-color)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              '&:hover': { borderColor: 'var(--border-color-hover)', background: 'rgba(255,255,255,0.02)' },
            }}
          >
            {copied ? 'Copied!' : 'Copy JSON'}
          </Button>
          <Button
            variant="contained"
            onClick={handleDownload}
            startIcon={<Download size={16} />}
            sx={{
              background: 'var(--primary)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              '&:hover': { background: 'var(--primary-hover)' },
            }}
          >
            Download JSON
          </Button>
        </Box>
      </Box>

      {schema.length === 0 ? (
        <Alert severity="info">No fields found in schema or index is closed.</Alert>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' }, gap: 4, alignItems: 'stretch' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <TableContainer
              component={Paper}
              className="glass-panel"
              sx={{
                background: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)',
                flex: 1,
              }}
            >
              <Table size="small">
                <TableHead sx={{ background: 'var(--bg-primary)' }}>
                  <TableRow sx={{ '& th': { color: 'var(--text-secondary)', fontWeight: 600, py: 1.5, borderColor: 'var(--border-color)' } }}>
                    <TableCell>Field Name</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell align="center">Stored</TableCell>
                    <TableCell align="center">Indexed</TableCell>
                    <TableCell align="center">Fast</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {schema.map((field) => (
                    <TableRow
                      key={field.name}
                      sx={{
                        '&:hover': { background: 'rgba(255,255,255,0.01)' },
                        '& td': { color: 'var(--text-primary)', py: 1.5, borderColor: 'var(--border-color)' },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                        {field.name}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={field.type}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontSize: 11,
                            background: 'var(--bg-primary)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-color)',
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        {field.stored ? (
                          <Chip label="Yes" size="small" color="success" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                        ) : (
                          <Chip label="No" size="small" color="default" variant="outlined" sx={{ height: 20, fontSize: 10, borderColor: 'var(--border-color)', color: 'var(--text-muted)' }} />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {field.indexed ? (
                          <Chip label="Yes" size="small" color="info" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                        ) : (
                          <Chip label="No" size="small" color="default" variant="outlined" sx={{ height: 20, fontSize: 10, borderColor: 'var(--border-color)', color: 'var(--text-muted)' }} />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {field.fast ? (
                          <Chip label="Yes" size="small" color="warning" variant="outlined" sx={{ height: 20, fontSize: 10 }} />
                        ) : (
                          <Chip label="No" size="small" color="default" variant="outlined" sx={{ height: 20, fontSize: 10, borderColor: 'var(--border-color)', color: 'var(--text-muted)' }} />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Paper
              className="glass-panel"
              sx={{
                p: 3,
                background: 'var(--bg-secondary)',
                borderColor: 'var(--border-color)',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 13,
                whiteSpace: 'pre-wrap',
                flex: 1,
                overflowY: 'auto',
                color: 'var(--text-primary)',
                maxHeight: 500,
              }}
            >
              <Typography variant="subtitle2" sx={{ fontFamily: 'Outfit, sans-serif', color: 'var(--text-secondary)', mb: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <HelpCircle size={14} /> Schema Mapping JSON
              </Typography>
              <Box component="pre" sx={{ m: 0 }}>
                {schemaJson}
              </Box>
            </Paper>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Schema;
