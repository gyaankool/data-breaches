import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

interface NetworkTrafficChartProps {
  data: any[];
}

const NetworkTrafficChart: React.FC<NetworkTrafficChartProps> = ({ data }) => {
  return (
    <Paper sx={{ p: 2, backgroundColor: '#1a1a1a' }}>
      <Typography variant="h6" gutterBottom>
        Network Traffic
      </Typography>
      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Network traffic chart will be implemented here
        </Typography>
      </Box>
    </Paper>
  );
};

export default NetworkTrafficChart; 