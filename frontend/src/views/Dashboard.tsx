import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
} from '@mui/material';
import {
  FileText,
  Trash2,
  Layers,
  FileCode,
  HardDrive,
  Clock,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store';

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const Dashboard: React.FC = () => {
  const connectedPath = useAppStore(state => state.connectedPath);
  const stats = useAppStore(state => state.stats);
  const schema = useAppStore(state => state.schema);
  const closeIndex = useAppStore(state => state.closeIndex);
  const fetchStats = useAppStore(state => state.fetchStats);
  const fetchSegments = useAppStore(state => state.fetchSegments);
  const fetchSchema = useAppStore(state => state.fetchSchema);

  const handleRefresh = async () => {
    await fetchStats();
    await fetchSegments();
    await fetchSchema();
  };

  const cards = [
    {
      title: 'Active Documents',
      value: stats?.num_docs.toLocaleString() ?? '0',
      icon: <FileText size={24} color="var(--primary)" />,
      desc: 'Total active index documents',
    },
    {
      title: 'Deleted Documents',
      value: stats?.num_deleted_docs.toLocaleString() ?? '0',
      icon: <Trash2 size={24} color="var(--danger)" />,
      desc: 'Documents marked as deleted',
    },
    {
      title: 'Active Segments',
      value: stats?.num_segments.toString() ?? '0',
      icon: <Layers size={24} color="var(--info)" />,
      desc: 'Total segments in the index',
    },
    {
      title: 'Schema Fields',
      value: schema.length.toString(),
      icon: <FileCode size={24} color="var(--warning)" />,
      desc: 'Total schema field declarations',
    },
    {
      title: 'Index Size',
      value: stats ? formatBytes(stats.index_size_bytes) : '0 Bytes',
      icon: <HardDrive size={24} color="var(--success)" />,
      desc: 'Disk space occupied by index files',
    },
    {
      title: 'Last Modified',
      value: stats?.last_modified_ms
        ? new Date(stats.last_modified_ms).toLocaleString()
        : 'Unknown',
      icon: <Clock size={24} color="var(--text-muted)" />,
      desc: 'Last directory write timestamp',
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, animation: 'fadeIn 0.4s ease-out' }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
            Index Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: 13, wordBreak: 'break-all' }}>
            Path: {connectedPath}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={handleRefresh}
            startIcon={<RefreshCw size={16} />}
            sx={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-color)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              '&:hover': { borderColor: 'var(--border-color-hover)', background: 'rgba(255,255,255,0.02)' },
            }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={closeIndex}
            startIcon={<XCircle size={16} />}
            sx={{
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
            }}
          >
            Close Index
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        {cards.map((card, idx) => (
          <Paper
            key={idx}
            className="glass-panel glass-panel-hover"
            sx={{
              p: 3,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="subtitle2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                {card.title}
              </Typography>
              <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800 }}>
                {card.value}
              </Typography>
              <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                {card.desc}
              </Typography>
            </Box>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {card.icon}
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default Dashboard;
