import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const ComplianceStatus: React.FC = () => {
  return (
    <Paper sx={{ p: 2, backgroundColor: '#1a1a1a' }}>
      <Typography variant="h6" gutterBottom>
        Compliance Status
      </Typography>
      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Compliance status will be implemented here
        </Typography>
      </Box>
    </Paper>
  );
};

export default ComplianceStatus; 