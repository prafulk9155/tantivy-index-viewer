import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  LinearProgress,
  Alert,
  Paper,
  Divider,
} from '@mui/material';
import { Upload, HelpCircle, FileCheck, RefreshCw } from 'lucide-react';
import { useAppStore } from '../store';

interface BulkOperationsProps {
  onComplete: () => void;
}

export const BulkOperations: React.FC<BulkOperationsProps> = ({ onComplete }) => {
  const [action, setAction] = useState<string>('insert');
  const [file, setFile] = useState<File | null>(null);
  const [parsedDocs, setParsedDocs] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<{
    success: boolean;
    message: string;
    errors?: string[];
  } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const idField = useAppStore(state => state.idField);
  const backendUrl = useAppStore(state => state.backendUrl);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    setStatus(null);
    setParsedDocs(null);
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const json = JSON.parse(text);
        if (!Array.isArray(json)) {
          throw new Error('JSON file must contain an array of objects');
        }
        setParsedDocs(json);
      } catch (err: any) {
        setFileError(err.message || 'Failed to parse JSON file');
        setFile(null);
      }
    };
    reader.readAsText(selected);
  };

  const handleRun = async () => {
    if (!parsedDocs || parsedDocs.length === 0) return;

    setLoading(true);
    setProgress(10);
    setStatus(null);

    try {
      // Send to backend bulk endpoint
      setProgress(40);
      const res = await fetch(`${backendUrl}/document/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          id_field: idField,
          documents: parsedDocs,
        }),
      });

      setProgress(80);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Bulk operation failed');
      }

      const result = await res.json();
      setProgress(100);
      setLoading(false);

      setStatus({
        success: result.failure_count === 0,
        message: `Processed ${parsedDocs.length} items. Success: ${result.success_count}, Failures: ${result.failure_count}`,
        errors: result.errors,
      });

      onComplete();
    } catch (e: any) {
      setLoading(false);
      setProgress(0);
      setStatus({
        success: false,
        message: e.message || 'Failed to execute bulk operation',
      });
    }
  };

  return (
    <Paper
      className="glass-panel"
      sx={{
        p: 3,
        background: 'var(--bg-secondary)',
        color: 'var(--text-primary)',
        borderColor: 'var(--border-color)',
      }}
    >
      <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', mb: 2 }}>
        Bulk Operations
      </Typography>
      <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
        Upload a JSON file containing an array of documents to perform high-speed index operations.
      </Typography>

      <Box sx={{ mb: 3 }}>
        <FormControl component="fieldset">
          <FormLabel component="legend" sx={{ color: 'var(--text-secondary)', mb: 1, fontSize: 13 }}>
            Select Action
          </FormLabel>
          <RadioGroup row value={action} onChange={(e) => setAction(e.target.value)}>
            <FormControlLabel
              value="insert"
              control={<Radio sx={{ color: 'var(--text-muted)' }} />}
              label="Bulk Insert"
            />
            <FormControlLabel
              value="update"
              control={<Radio sx={{ color: 'var(--text-muted)' }} />}
              label="Bulk Update"
            />
            <FormControlLabel
              value="delete"
              control={<Radio sx={{ color: 'var(--text-muted)' }} />}
              label="Bulk Delete"
            />
          </RadioGroup>
        </FormControl>
      </Box>

      <Divider sx={{ borderColor: 'var(--border-color)', my: 2 }} />

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 3 }}>
        <Button
          variant="outlined"
          component="label"
          startIcon={<Upload size={16} />}
          sx={{
            color: 'var(--text-primary)',
            borderColor: 'var(--border-color)',
            '&:hover': { borderColor: 'var(--border-color-hover)' },
          }}
        >
          Select JSON File
          <input type="file" accept=".json" hidden onChange={handleFileChange} />
        </Button>

        {file && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FileCheck size={18} color="var(--success)" />
            <Typography variant="body2">
              {file.name} ({parsedDocs?.length || 0} documents)
            </Typography>
          </Box>
        )}
      </Box>

      {fileError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {fileError}
        </Alert>
      )}

      {loading && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Executing bulk operations... {progress}%
          </Typography>
          <LinearProgress variant="determinate" value={progress} sx={{ borderRadius: 2, height: 6 }} />
        </Box>
      )}

      {status && (
        <Alert severity={status.success ? 'success' : 'warning'} sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {status.message}
          </Typography>
          {status.errors && status.errors.length > 0 && (
            <Box sx={{ mt: 1, maxHeight: 150, overflowY: 'auto', fontSize: 12 }}>
              {status.errors.slice(0, 10).map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
              {status.errors.length > 10 && (
                <div>• and {status.errors.length - 10} more errors...</div>
              )}
            </Box>
          )}
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'var(--text-muted)' }}>
          <HelpCircle size={14} />
          <Typography variant="caption">
            {action === 'insert'
              ? 'Inserts all objects in the array as new documents.'
              : action === 'update'
              ? `Replaces documents matching the key '${idField}' value.`
              : `Deletes documents matching the key '${idField}' value.`}
          </Typography>
        </Box>

        <Button
          variant="contained"
          disabled={!parsedDocs || loading}
          onClick={handleRun}
          startIcon={loading ? <RefreshCw size={16} className="animate-spin" /> : null}
          sx={{
            backgroundColor: 'var(--primary)',
            '&:hover': { backgroundColor: 'var(--primary-hover)' },
          }}
        >
          Run Bulk {action.charAt(0).toUpperCase() + action.slice(1)}
        </Button>
      </Box>
    </Paper>
  );
};
