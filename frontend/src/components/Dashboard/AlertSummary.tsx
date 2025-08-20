import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

interface AlertSummaryProps {
  alerts: any[];
}

const AlertSummary: React.FC<AlertSummaryProps> = ({ alerts }) => {
  return (
    <Paper sx={{ p: 2, backgroundColor: '#1a1a1a' }}>
      <Typography variant="h6" gutterBottom>
        Alert Summary
      </Typography>
      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Alert summary will be implemented here
        </Typography>
      </Box>
    </Paper>
  );
};

export default AlertSummary; 