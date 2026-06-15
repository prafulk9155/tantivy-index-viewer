import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Alert,
  CircularProgress,
} from '@mui/material';
import { FolderOpen, ArrowRight, Sparkles, History, HardDrive } from 'lucide-react';
import { useAppStore } from '../store';

export const Connect: React.FC = () => {
  const [path, setPath] = useState('');
  const [mockPath, setMockPath] = useState('');
  const [loading, setLoading] = useState(false);
  const [mockLoading, setMockLoading] = useState(false);
  const [infoMsg, setInfoMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const connectIndex = useAppStore(state => state.connectIndex);
  const createMockIndex = useAppStore(state => state.createMockIndex);
  const recentPaths = useAppStore(state => state.recentPaths);
  const error = useAppStore(state => state.error);

  const handleConnect = async (targetPath: string) => {
    setInfoMsg(null);
    setLoading(true);
    const success = await connectIndex(targetPath);
    setLoading(false);
    if (!success) {
      setInfoMsg({ type: 'error', text: 'Failed to open directory. Make sure it is a valid Tantivy index and is not locked by another process.' });
    }
  };

  const handleGenerateMock = async () => {
    setInfoMsg(null);
    if (!mockPath.trim()) {
      setInfoMsg({ type: 'error', text: 'Please specify a target path for the mock index' });
      return;
    }

    setMockLoading(true);
    const res = await createMockIndex(mockPath);
    setMockLoading(false);

    if (res.success) {
      setInfoMsg({ type: 'success', text: res.message });
      // Automatically connect to the newly created mock index
      setLoading(true);
      await connectIndex(mockPath);
      setLoading(false);
    } else {
      setInfoMsg({ type: 'error', text: res.message });
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 700,
        mx: 'auto',
        my: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        px: 2,
        animation: 'fadeIn 0.5s ease-out',
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <Typography
          variant="h3"
          sx={{
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 800,
            mb: 1,
            background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Tantivy Index Manager
        </Typography>
        <Typography variant="body1" sx={{ color: 'var(--text-secondary)' }}>
          Explore, query, and manage your local Tantivy indices with ease
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {infoMsg && (
        <Alert severity={infoMsg.type} sx={{ borderRadius: 2 }}>
          {infoMsg.text}
        </Alert>
      )}

      <Paper
        className="glass-panel"
        sx={{
          p: 4,
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
        }}
      >
        <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FolderOpen size={20} className="gradient-text" /> Connect to Index
        </Typography>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField
            fullWidth
            label="Local Index Directory Path"
            placeholder="e.g. D:\praful\idea\tantivy-viewer-web\mock_index"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            disabled={loading}
            size="small"
            slotProps={{
              inputLabel: { sx: { color: 'var(--text-secondary)' } },
              input: {
                sx: {
                  color: 'var(--text-primary)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color-hover)' },
                },
              },
            }}
          />
          <Button
            variant="contained"
            disabled={loading || !path.trim()}
            onClick={() => handleConnect(path)}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <ArrowRight size={16} />}
            sx={{
              background: 'var(--primary)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              py: 1,
              '&:hover': { background: 'var(--primary-hover)' },
            }}
          >
            {loading ? 'Connecting...' : 'Connect'}
          </Button>
        </Box>
      </Paper>

      {/* Mock index generation box */}
      <Paper
        className="glass-panel"
        sx={{
          p: 4,
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
        }}
      >
        <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Sparkles size={20} color="var(--warning)" /> Spin up a Mock Index
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
          Don't have a Tantivy index ready? Initialize a sample index with 1,000 product documents at any path below.
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField
            fullWidth
            label="Mock Index Target Directory Path"
            placeholder="e.g. D:\praful\idea\tantivy-viewer-web\mock_index"
            value={mockPath}
            onChange={(e) => setMockPath(e.target.value)}
            disabled={mockLoading}
            size="small"
            slotProps={{
              inputLabel: { sx: { color: 'var(--text-secondary)' } },
              input: {
                sx: {
                  color: 'var(--text-primary)',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color-hover)' },
                },
              },
            }}
          />
          <Button
            variant="outlined"
            disabled={mockLoading || !mockPath.trim()}
            onClick={handleGenerateMock}
            startIcon={mockLoading ? <CircularProgress size={16} color="inherit" /> : <Sparkles size={16} />}
            sx={{
              color: 'var(--text-primary)',
              borderColor: 'var(--border-color)',
              textTransform: 'none',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 600,
              py: 1,
              '&:hover': { borderColor: 'var(--border-color-hover)', background: 'rgba(255,255,255,0.02)' },
            }}
          >
            {mockLoading ? 'Generating Mock Index...' : 'Generate Mock Index & Connect'}
          </Button>
        </Box>
      </Paper>

      {recentPaths.length > 0 && (
        <Paper
          className="glass-panel"
          sx={{
            p: 3,
            background: 'var(--bg-secondary)',
            borderColor: 'var(--border-color)',
          }}
        >
          <Typography variant="subtitle1" sx={{ fontFamily: 'Outfit, sans-serif', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <History size={16} color="var(--text-secondary)" /> Recent Connections
          </Typography>
          <List disablePadding>
            {recentPaths.map((p, idx) => (
              <ListItem key={idx} disablePadding sx={{ borderBottom: idx < recentPaths.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <ListItemButton onClick={() => handleConnect(p)} sx={{ py: 1.5 }}>
                  <ListItemIcon sx={{ minWidth: 36, color: 'var(--text-muted)' }}>
                    <HardDrive size={18} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: 13, fontFamily: 'monospace', wordBreak: 'break-all' }}>{p}</Typography>}
                  />
                  <ArrowRight size={14} color="var(--text-muted)" />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );
};

export default Connect;
