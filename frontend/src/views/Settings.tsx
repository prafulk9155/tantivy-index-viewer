import React from 'react';
import {
  Box,
  Typography,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Divider,
  ToggleButtonGroup,
  ToggleButton,
  Alert,
  TextField,
} from '@mui/material';
import { Sun, Moon, Trash2, Key, History, Server } from 'lucide-react';
import { useAppStore } from '../store';

export const Settings: React.FC = () => {
  const schema = useAppStore(state => state.schema);
  const idField = useAppStore(state => state.idField);
  const themeMode = useAppStore(state => state.themeMode);
  
  const backendUrl = useAppStore(state => state.backendUrl);
  const setBackendUrl = useAppStore(state => state.setBackendUrl);
  
  const setIdField = useAppStore(state => state.setIdField);
  const setThemeMode = useAppStore(state => state.setThemeMode);

  const [urlInput, setUrlInput] = React.useState(backendUrl);
  
  const clearQueryHistory = useAppStore(state => state.clearQueryHistory);
  const clearRecentPaths = useAppStore(state => state.clearRecentPaths);
  const deleteSavedQuery = useAppStore(state => state.deleteSavedQuery);
  const savedQueries = useAppStore(state => state.savedQueries);

  const [alert, setAlert] = React.useState<string | null>(null);

  const triggerAlert = (msg: string) => {
    setAlert(msg);
    setTimeout(() => setAlert(null), 3000);
  };

  const handleIdChange = (val: string) => {
    setIdField(val);
    triggerAlert(`Primary ID field set to '${val}'`);
  };

  const handleThemeChange = (mode: 'light' | 'dark') => {
    setThemeMode(mode);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, animation: 'fadeIn 0.4s ease-out' }}>
      <Box>
        <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
          Settings
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
          Configure connection defaults, GUI preferences, and local storage variables.
        </Typography>
      </Box>

      {alert && (
        <Alert severity="success" sx={{ borderRadius: 2 }}>
          {alert}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' }, gap: 4 }}>
        {/* Core preferences */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper
            className="glass-panel"
            sx={{
              p: 3,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5,
            }}
          >
            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Server size={18} style={{ color: 'var(--primary)' }} /> API Connection Settings
            </Typography>

            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              Specify the URL of the running Tantivy Viewer backend server. When deploying the frontend to Vercel, configure this to match your hosted API URL (including HTTPS if required).
            </Typography>

            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TextField
                fullWidth
                size="small"
                label="Backend API URL"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                slotProps={{
                  inputLabel: { sx: { color: 'var(--text-secondary)' } },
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
              <Button
                variant="contained"
                onClick={() => {
                  setBackendUrl(urlInput);
                  triggerAlert(`Backend API URL set to '${urlInput}'`);
                }}
                sx={{
                  background: 'var(--primary)',
                  textTransform: 'none',
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 600,
                  px: 3,
                  '&:hover': { background: 'var(--primary-hover)' },
                }}
              >
                Save
              </Button>
            </Box>

            <Divider sx={{ borderColor: 'var(--border-color)', my: 1 }} />

            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Key size={18} style={{ color: 'var(--primary)' }} /> Index Configurations
            </Typography>

            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              Tantivy does not enforce a strict primary key. Set which field identifies documents for update and delete requests.
            </Typography>

            {schema.length === 0 ? (
              <Alert severity="warning" sx={{ fontSize: 12 }}>
                Open an index to change primary key field bindings.
              </Alert>
            ) : (
              <FormControl fullWidth size="small">
                <InputLabel id="id-select-label" sx={{ color: 'var(--text-secondary)' }}>Primary ID Field</InputLabel>
                <Select
                  labelId="id-select-label"
                  id="id-select"
                  value={idField}
                  label="Primary ID Field"
                  onChange={(e) => handleIdChange(e.target.value as string)}
                  sx={{
                    color: 'var(--text-primary)',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border-color-hover)' },
                  }}
                >
                  {schema.map(f => (
                    <MenuItem key={f.name} value={f.name}>
                      {f.name} ({f.type})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <Divider sx={{ borderColor: 'var(--border-color)', my: 1 }} />

            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Sun size={18} style={{ color: 'var(--warning)' }} /> Theme Modes
            </Typography>
            <Box>
              <ToggleButtonGroup
                value={themeMode}
                exclusive
                onChange={(_, val) => val && handleThemeChange(val)}
                size="small"
                sx={{ border: '1px solid var(--border-color)' }}
              >
                <ToggleButton value="dark" sx={{ py: 0.5, px: 2, color: 'var(--text-secondary)' }}>
                  <Moon size={14} style={{ marginRight: 6 }} /> Dark Mode
                </ToggleButton>
                <ToggleButton value="light" sx={{ py: 0.5, px: 2, color: 'var(--text-secondary)' }}>
                  <Sun size={14} style={{ marginRight: 6 }} /> Light Mode
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Paper>
        </Box>

        {/* Data purgers */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Paper
            className="glass-panel"
            sx={{
              p: 3,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: 2.5,
            }}
          >
            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', display: 'flex', alignItems: 'center', gap: 1 }}>
              <History size={18} style={{ color: 'var(--danger)' }} /> Purge Storage Data
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Search History
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                    Clears recent searches list
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<Trash2 size={14} />}
                  onClick={() => {
                    clearQueryHistory();
                    triggerAlert('Search history cleared');
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  Clear
                </Button>
              </Box>

              <Divider sx={{ borderColor: 'var(--border-color)' }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Recent Folders
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                    Clears connection history list
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<Trash2 size={14} />}
                  onClick={() => {
                    clearRecentPaths();
                    triggerAlert('Recent paths cleared');
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  Clear
                </Button>
              </Box>

              <Divider sx={{ borderColor: 'var(--border-color)' }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Saved Queries
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                    Clears all favorite query definitions
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<Trash2 size={14} />}
                  disabled={savedQueries.length === 0}
                  onClick={() => {
                    savedQueries.forEach(q => deleteSavedQuery(q.name));
                    triggerAlert('Saved queries cleared');
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  Clear
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default Settings;
