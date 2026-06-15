import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Alert,
} from '@mui/material';
import { FormInput, Code, Plus } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { useAppStore } from '../store';

interface CreateDocModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (doc: any) => Promise<boolean>;
}

export const CreateDocModal: React.FC<CreateDocModalProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const schema = useAppStore(state => state.schema);
  const themeMode = useAppStore(state => state.themeMode);
  
  const [viewMode, setViewMode] = useState<'form' | 'json'>('form');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [jsonText, setJsonText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Initialize form structure when schema loads
  useEffect(() => {
    if (open) {
      const initial: Record<string, any> = {};
      schema.forEach(field => {
        if (field.name.toLowerCase() === 'id' && field.type === 'u64') {
          // Leave blank or populate later
          initial[field.name] = '';
        } else if (field.type === 'bool') {
          initial[field.name] = false;
        } else if (field.type === 'u64' || field.type === 'i64' || field.type === 'f64') {
          initial[field.name] = '';
        } else {
          initial[field.name] = '';
        }
      });
      setFormData(initial);
      setJsonText(JSON.stringify(initial, null, 2));
      setError(null);
      setViewMode('form');
    }
  }, [open, schema]);

  const handleFieldChange = (name: string, value: any) => {
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    setJsonText(JSON.stringify(updated, null, 2));
  };

  const handleJsonChange = (val: string | undefined) => {
    setJsonText(val || '');
  };

  const validateAndParse = (): any => {
    if (viewMode === 'json') {
      return JSON.parse(jsonText);
    }

    // Parse form inputs into correct types matching schema
    const parsed: Record<string, any> = {};
    schema.forEach(field => {
      const val = formData[field.name];
      if (val === undefined || val === '') return;

      if (field.type === 'u64' || field.type === 'i64') {
        const num = parseInt(val, 10);
        if (isNaN(num)) throw new Error(`Field '${field.name}' must be an integer`);
        parsed[field.name] = num;
      } else if (field.type === 'f64') {
        const num = parseFloat(val);
        if (isNaN(num)) throw new Error(`Field '${field.name}' must be a float`);
        parsed[field.name] = num;
      } else if (field.type === 'bool') {
        parsed[field.name] = !!val;
      } else if (field.type === 'json') {
        try {
          parsed[field.name] = JSON.parse(val);
        } catch {
          throw new Error(`Field '${field.name}' must be a valid JSON object/array`);
        }
      } else {
        parsed[field.name] = val;
      }
    });
    return parsed;
  };

  const handleSave = async () => {
    setError(null);
    try {
      const parsedDoc = validateAndParse();
      setSubmitting(true);
      const success = await onSubmit(parsedDoc);
      setSubmitting(false);
      if (success) {
        onClose();
      }
    } catch (e: any) {
      setError(e.message || 'Invalid input or JSON');
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 3,
          },
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>
          Create New Document
        </Typography>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(_, val) => val && setViewMode(val)}
          size="small"
          sx={{ border: '1px solid var(--border-color)' }}
        >
          <ToggleButton value="form" sx={{ py: 0.5, px: 1.5, color: 'var(--text-secondary)' }}>
            <FormInput size={15} style={{ marginRight: 6 }} /> Form
          </ToggleButton>
          <ToggleButton value="json" sx={{ py: 0.5, px: 1.5, color: 'var(--text-secondary)' }}>
            <Code size={15} style={{ marginRight: 6 }} /> JSON
          </ToggleButton>
        </ToggleButtonGroup>
      </DialogTitle>
      
      <DialogContent dividers sx={{ borderColor: 'var(--border-color)', minHeight: 300, display: 'flex', flexDirection: 'column' }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {viewMode === 'form' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, py: 1 }}>
            {schema.map(field => {
              if (field.type === 'bool') {
                return (
                  <FormControlLabel
                    key={field.name}
                    control={
                      <Checkbox
                        checked={!!formData[field.name]}
                        onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                        sx={{ color: 'var(--text-muted)' }}
                      />
                    }
                    label={`${field.name} (${field.type})`}
                  />
                );
              }

              const isNum = field.type === 'u64' || field.type === 'i64' || field.type === 'f64';
              return (
                <TextField
                  key={field.name}
                  label={`${field.name} (${field.type})`}
                  variant="outlined"
                  fullWidth
                  size="small"
                  type={isNum ? 'number' : 'text'}
                  value={formData[field.name] || ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  multiline={field.type === 'text' || field.type === 'json'}
                  rows={field.type === 'json' ? 3 : 1}
                  placeholder={field.type === 'json' ? '{"key": "value"}' : undefined}
                  slotProps={{
                    inputLabel: {
                      sx: { color: 'var(--text-secondary)' },
                    },
                    input: {
                      sx: {
                        color: 'var(--text-primary)',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-color)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'var(--border-color-hover)',
                        },
                      },
                    },
                  }}
                />
              );
            })}
          </Box>
        ) : (
          <Box sx={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: 2, overflow: 'hidden', minHeight: 350 }}>
            <Editor
              height="100%"
              defaultLanguage="json"
              value={jsonText}
              onChange={handleJsonChange}
              theme={themeMode === 'dark' ? 'vs-dark' : 'light'}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, bg: 'var(--bg-primary)' }}>
        <Button onClick={onClose} sx={{ color: 'var(--text-secondary)' }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={submitting}
          startIcon={<Plus size={16} />}
          onClick={handleSave}
          sx={{
            backgroundColor: 'var(--primary)',
            '&:hover': { backgroundColor: 'var(--primary-hover)' },
          }}
        >
          {submitting ? 'Creating...' : 'Create Document'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
