import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

interface ThreatMapProps {
  alerts: any[];
}

const ThreatMap: React.FC<ThreatMapProps> = ({ alerts }) => {
  return (
    <Paper sx={{ p: 2, backgroundColor: '#1a1a1a' }}>
      <Typography variant="h6" gutterBottom>
        Threat Map
      </Typography>
      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Threat map visualization will be implemented here
        </Typography>
      </Box>
    </Paper>
  );
};

export default ThreatMap; 