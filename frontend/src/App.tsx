import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  LayoutDashboard,
  FileCode2,
  TableProperties,
  SearchCode,
  FolderTree,
  AreaChart,
  Settings2,
  Sun,
  Moon,
  Link,
} from 'lucide-react';
import { useAppStore } from './store';
import { Connect } from './views/Connect';
import { Dashboard } from './views/Dashboard';
import { Schema } from './views/Schema';
import { Documents } from './views/Documents';
import { Search } from './views/Search';
import { Segments } from './views/Segments';
import { Statistics } from './views/Statistics';
import { Settings } from './views/Settings';

type ActiveView = 'dashboard' | 'schema' | 'documents' | 'search' | 'segments' | 'statistics' | 'settings';

export const App: React.FC = () => {
  const connectionStatus = useAppStore(state => state.connectionStatus);
  const themeMode = useAppStore(state => state.themeMode);
  const setThemeMode = useAppStore(state => state.setThemeMode);
  const connectedPath = useAppStore(state => state.connectedPath);

  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  // Inject theme classes into document body for variables
  useEffect(() => {
    document.body.className = `theme-${themeMode}`;
  }, [themeMode]);

  const toggleTheme = () => {
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  };

  if (connectionStatus === 'disconnected' || connectionStatus === 'connecting' || !connectedPath) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
        {/* Top Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1.5,
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              }}
            />
            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
              Tantivy Index Manager
            </Typography>
          </Box>

          <Tooltip title={themeMode === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}>
            <IconButton onClick={toggleTheme} sx={{ color: 'var(--text-secondary)' }}>
              {themeMode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </IconButton>
          </Tooltip>
        </Box>
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <Connect />
        </Box>
      </Box>
    );
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'schema':
        return <Schema />;
      case 'documents':
        return <Documents />;
      case 'search':
        return <Search />;
      case 'segments':
        return <Segments />;
      case 'statistics':
        return <Statistics />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'schema', label: 'Schema', icon: <FileCode2 size={18} /> },
    { id: 'documents', label: 'Documents', icon: <TableProperties size={18} /> },
    { id: 'search', label: 'Search', icon: <SearchCode size={18} /> },
    { id: 'segments', label: 'Segments', icon: <FolderTree size={18} /> },
    { id: 'statistics', label: 'Statistics', icon: <AreaChart size={18} /> },
    { id: 'settings', label: 'Settings', icon: <Settings2 size={18} /> },
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      {import.meta.env.VITE_DEMO === 'true' && (
        <Box role="note" sx={{ px: 3, py: 0.75, textAlign: 'center', fontSize: 13, background: 'var(--primary)', color: '#fff' }}>
          Live demo: 1,000 sample documents, searched in your browser. Your changes are lost on reload.{' '}
          <a href="https://github.com/prafulk9155/tantivy-index-viewer" style={{ color: 'inherit' }}>Source code</a>
        </Box>
      )}
      {/* Top Header */}
      <Box
        sx={{
          height: 60,
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 3,
          zIndex: 10,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1.5,
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            }}
          />
          <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
            Tantivy Index Manager
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'var(--success)' }}>
            <Link size={14} />
            <Typography variant="caption" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
              Connected
            </Typography>
          </Box>

          <Tooltip title={themeMode === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}>
            <IconButton onClick={toggleTheme} sx={{ color: 'var(--text-secondary)' }}>
              {themeMode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Container */}
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {/* Sidebar Nav */}
        <Box
          sx={{
            width: 240,
            borderRight: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: 2,
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <Box
                  key={item.id}
                  onClick={() => setActiveView(item.id as ActiveView)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 2,
                    py: 1.25,
                    borderRadius: 2,
                    cursor: 'pointer',
                    color: active ? 'var(--primary)' : 'var(--text-secondary)',
                    background: active ? 'var(--primary-glow)' : 'transparent',
                    border: active ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
                    fontWeight: active ? 600 : 500,
                    fontSize: 14,
                    transition: 'all var(--transition-speed) var(--ease-in-out)',
                    '&:hover': {
                      background: active ? 'var(--primary-glow)' : 'rgba(255,255,255,0.02)',
                      color: active ? 'var(--primary)' : 'var(--text-primary)',
                    },
                  }}
                >
                  {item.icon}
                  {item.label}
                </Box>
              );
            })}
          </Box>

          <Box sx={{ p: 1.5, borderRadius: 2.5, background: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}>
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)', display: 'block', fontWeight: 600, mb: 0.5 }}>
              Active Database
            </Typography>
            <Typography variant="caption" sx={{ color: 'var(--text-muted)', fontFamily: 'monospace', wordBreak: 'break-all', display: 'block', lineHeight: 1.3 }}>
              {connectedPath}
            </Typography>
          </Box>
        </Box>

        {/* Content Area */}
        <Box sx={{ flex: 1, p: 4, overflowY: 'auto', background: 'var(--bg-primary)' }}>
          {/* Small Navigation header for mobile screens */}
          <Box
            sx={{
              display: { xs: 'flex', md: 'none' },
              flexWrap: 'wrap',
              gap: 1,
              mb: 3,
              p: 1,
              borderRadius: 2.5,
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
            }}
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <IconButton
                  key={item.id}
                  onClick={() => setActiveView(item.id as ActiveView)}
                  sx={{
                    color: active ? 'var(--primary)' : 'var(--text-secondary)',
                    background: active ? 'var(--primary-glow)' : 'transparent',
                    borderRadius: 2,
                    p: 1.25,
                  }}
                >
                  {item.icon}
                </IconButton>
              );
            })}
          </Box>

          {renderActiveView()}
        </Box>
      </Box>
    </Box>
  );
};

export default App;
