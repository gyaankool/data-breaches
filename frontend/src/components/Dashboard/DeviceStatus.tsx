import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const DeviceStatus: React.FC = () => {
  return (
    <Paper sx={{ p: 2, backgroundColor: '#1a1a1a' }}>
      <Typography variant="h6" gutterBottom>
        Device Status
      </Typography>
      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Device status will be implemented here
        </Typography>
      </Box>
    </Paper>
  );
};

export default DeviceStatus; 