import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Tooltip,
} from '@mui/material';
import { Layers, HardDrive, BarChart } from 'lucide-react';
import { useAppStore } from '../store';

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const Segments: React.FC = () => {
  const segments = useAppStore(state => state.segments);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, animation: 'fadeIn 0.4s ease-out' }}>
      <Box>
        <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
          Segments Viewer
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
          Explore the individual segments that form the open Tantivy index.
        </Typography>
      </Box>

      {segments.length === 0 ? (
        <Paper className="glass-panel" sx={{ p: 4, textAlign: 'center', color: 'var(--text-muted)' }}>
          No active segments found. Index might be empty or closed.
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3 }}>
          {segments.map((seg, idx) => {
            const total = seg.num_docs + seg.num_deleted_docs;
            const deletePercentage = total > 0 ? (seg.num_deleted_docs / total) * 100 : 0;
            const activePercentage = total > 0 ? (seg.num_docs / total) * 100 : 0;

            return (
              <Paper
                key={seg.id}
                className="glass-panel glass-panel-hover"
                sx={{
                  p: 3,
                  background: 'var(--bg-secondary)',
                  borderColor: 'var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Layers size={18} style={{ color: 'var(--primary)' }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 13 }}>
                      Segment #{idx + 1}
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    ID: {seg.id.slice(0, 8)}...
                  </Typography>
                </Box>

                <Typography variant="caption" sx={{ color: 'var(--text-muted)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  Full Segment ID: {seg.id}
                </Typography>

                <Divider sx={{ borderColor: 'var(--border-color)' }} />

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Active Docs
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {seg.num_docs.toLocaleString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Deleted Docs
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--danger)' }}>
                      {seg.num_deleted_docs.toLocaleString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Max Capacity
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {seg.max_doc.toLocaleString()}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                      Disk Size
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <HardDrive size={14} style={{ color: 'var(--success)' }} />
                      {formatBytes(seg.size_in_bytes)}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ borderColor: 'var(--border-color)' }} />

                {/* Visual allocation chart */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <BarChart size={12} /> Live / Deletions distribution
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                      {deletePercentage.toFixed(1)}% deleted
                    </Typography>
                  </Box>
                  
                  {/* Visual Segment block representation */}
                  <Box
                    sx={{
                      height: 12,
                      width: '100%',
                      borderRadius: 2,
                      background: 'var(--bg-primary)',
                      overflow: 'hidden',
                      display: 'flex',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <Tooltip title={`Active: ${seg.num_docs} (${activePercentage.toFixed(0)}%)`}>
                      <Box sx={{ width: `${activePercentage}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #818cf8)' }} />
                    </Tooltip>
                    <Tooltip title={`Deleted: ${seg.num_deleted_docs} (${deletePercentage.toFixed(0)}%)`}>
                      <Box sx={{ width: `${deletePercentage}%`, height: '100%', background: 'linear-gradient(90deg, #ef4444, #f87171)' }} />
                    </Tooltip>
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default Segments;
