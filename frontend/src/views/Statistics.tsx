import React from 'react';
import {
  Box,
  Typography,
  Paper,
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAppStore } from '../store';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];

export const Statistics: React.FC = () => {
  const stats = useAppStore(state => state.stats);
  const segments = useAppStore(state => state.segments);

  // 1. Data for segments bar chart
  const segmentData = React.useMemo(() => {
    return segments.map((seg, idx) => ({
      name: `Seg #${idx + 1}`,
      Active: seg.num_docs,
      Deleted: seg.num_deleted_docs,
    }));
  }, [segments]);

  // 2. Data for field types pie chart
  const fieldTypeData = React.useMemo(() => {
    if (!stats || !stats.field_type_counts) return [];
    return Object.entries(stats.field_type_counts).map(([type, count]) => ({
      name: type.toUpperCase(),
      value: count,
    }));
  }, [stats]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, animation: 'fadeIn 0.4s ease-out' }}>
      <Box>
        <Typography variant="h4" sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 0.5 }}>
          Index Statistics
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
          Visualize index composition, segments distribution, and field declarations.
        </Typography>
      </Box>

      {segments.length === 0 ? (
        <Paper className="glass-panel" sx={{ p: 4, textAlign: 'center', color: 'var(--text-muted)' }}>
          No statistics available. Open an index to view charts.
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '8fr 4fr' }, gap: 4 }}>
          {/* Document Distribution Bar Chart */}
          <Paper
            className="glass-panel"
            sx={{
              p: 3,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
              height: 400,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', mb: 3 }}>
              Document Distribution by Segment
            </Typography>
            <Box sx={{ flex: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={segmentData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} />
                  <YAxis stroke="var(--text-secondary)" fontSize={11} />
                  <ChartTooltip
                    contentStyle={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      color: 'var(--text-primary)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                  <Bar dataKey="Active" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Deleted" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>

          {/* Field Types Pie Chart */}
          <Paper
            className="glass-panel"
            sx={{
              p: 3,
              background: 'var(--bg-secondary)',
              borderColor: 'var(--border-color)',
              height: 400,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography variant="h6" sx={{ fontFamily: 'Outfit, sans-serif', mb: 3 }}>
              Schema Field Types Usage
            </Typography>
            {fieldTypeData.length === 0 ? (
              <Box sx={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Loading field types...
              </Box>
            ) : (
              <Box sx={{ flex: 1, minHeight: 0, position: 'relative' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fieldTypeData}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {fieldTypeData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      contentStyle={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 8,
                        color: 'var(--text-primary)',
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      wrapperStyle={{ fontSize: 11, bottom: 0 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            )}
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default Statistics;
