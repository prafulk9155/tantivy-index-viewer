import React, { useState, useEffect } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
  Alert,
  Tooltip,
} from '@mui/material';
import { X, Copy, Download, Save, Check } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { useAppStore } from '../store';

interface DocDrawerProps {
  open: boolean;
  onClose: () => void;
  document: any;
  onSave: (updatedDoc: any) => Promise<boolean>;
  readOnly?: boolean;
}

export const DocDrawer: React.FC<DocDrawerProps> = ({
  open,
  onClose,
  document,
  onSave,
  readOnly = false,
}) => {
  const [editorVal, setEditorVal] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const themeMode = useAppStore(state => state.themeMode);

  useEffect(() => {
    if (document) {
      setEditorVal(JSON.stringify(document, null, 2));
      setError(null);
    }
  }, [document]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(editorVal);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([editorVal], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `document_${document?.id || 'export'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = async () => {
    setError(null);
    try {
      const parsed = JSON.parse(editorVal);
      setSaving(true);
      const success = await onSave(parsed);
      setSaving(false);
      if (success) {
        onClose();
      }
    } catch (e: any) {
      setError(e.message || 'Invalid JSON format');
      setSaving(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100%', sm: 600 },
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            borderLeft: '1px solid var(--border-color)',
          },
        },
      }}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif' }}>
          {readOnly ? 'View Document' : 'Edit Document'}
        </Typography>
        <IconButton onClick={onClose} sx={{ color: 'var(--text-secondary)' }}>
          <X size={20} />
        </IconButton>
      </Box>
      <Divider sx={{ borderColor: 'var(--border-color)' }} />

      <Box sx={{ display: 'flex', gap: 1, p: 1.5, bg: 'var(--bg-primary)' }}>
        <Tooltip title="Copy JSON">
          <IconButton onClick={handleCopy} size="small" sx={{ color: 'var(--text-secondary)' }}>
            {copied ? <Check size={18} color="var(--success)" /> : <Copy size={18} />}
          </IconButton>
        </Tooltip>
        <Tooltip title="Download JSON">
          <IconButton onClick={handleDownload} size="small" sx={{ color: 'var(--text-secondary)' }}>
            <Download size={18} />
          </IconButton>
        </Tooltip>
      </Box>
      <Divider sx={{ borderColor: 'var(--border-color)' }} />

      <Box sx={{ flex: 1, position: 'relative', minHeight: 250 }}>
        <Editor
          height="100%"
          defaultLanguage="json"
          value={editorVal}
          onChange={(val) => setEditorVal(val || '')}
          theme={themeMode === 'dark' ? 'vs-dark' : 'light'}
          options={{
            readOnly: readOnly || saving,
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ m: 2 }}>
          {error}
        </Alert>
      )}

      <Divider sx={{ borderColor: 'var(--border-color)' }} />
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
        <Button variant="outlined" onClick={onClose} sx={{ color: 'var(--text-secondary)', borderColor: 'var(--border-color)' }}>
          Cancel
        </Button>
        {!readOnly && (
          <Button
            variant="contained"
            startIcon={<Save size={16} />}
            disabled={saving}
            onClick={handleSave}
            sx={{
              backgroundColor: 'var(--primary)',
              '&:hover': { backgroundColor: 'var(--primary-hover)' },
            }}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        )}
      </Box>
    </Drawer>
  );
};
