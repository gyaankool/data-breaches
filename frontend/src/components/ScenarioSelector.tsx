import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Grid,
  Alert,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  Security,
  Warning,
  Error,
  CheckCircle,
  Info
} from '@mui/icons-material';
import axios from 'axios';

interface Scenario {
  id: string;
  name: string;
  description: string;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;  
}

interface ScenarioSelectorProps {
  onScenarioChange?: (scenarioId: string) => void;
}

const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({ onScenarioChange }) => {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [currentScenario, setCurrentScenario] = useState<string>('normal');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [scenariosResponse, currentResponse] = await Promise.all([
        axios.get('/api/scenarios'),
        axios.get('/api/scenarios/current')
      ]);

      setScenarios(scenariosResponse.data.scenarios);
      setCurrentScenario(currentResponse.data.currentScenario);
    } catch (error: any) {
      console.error('Failed to fetch scenarios:', error);
      setError(error.response?.data?.error || 'Failed to load scenarios');
    } finally {
      setLoading(false);
    }
  };

  const switchScenario = async (scenarioId: string) => {
    try {
      setSwitching(true);
      setError(null);

      const response = await axios.post('/api/scenarios/switch', {
        scenarioId
      });

      setCurrentScenario(scenarioId);
      
      // Update scenarios list to reflect active state
      setScenarios(prev => prev.map(scenario => ({
        ...scenario,
        isActive: scenario.id === scenarioId
      })));

      // Notify parent component
      if (onScenarioChange) {
        onScenarioChange(scenarioId);
      }

      // Show success message briefly
      setTimeout(() => {
        // You could add a toast notification here
      }, 1000);

    } catch (error: any) {
      console.error('Failed to switch scenario:', error);
      setError(error.response?.data?.error || 'Failed to switch scenario');
    } finally {
      setSwitching(false);
    }
  };

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      default:
        return 'success';
    }
  };

  const getThreatLevelIcon = (level: string) => {
    switch (level) {
      case 'critical':
        return <Error />;
      case 'high':
        return <Warning />;
      case 'medium':
        return <Security />;
      default:
        return <CheckCircle />;
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Demonstration Scenarios
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Switch between different scenarios to see how the system responds to various security threats
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2}>
          {scenarios.map((scenario) => (
            <Grid item xs={12} sm={6} md={4} key={scenario.id}>
              <Card 
                variant={scenario.isActive ? "elevation" : "outlined"}
                sx={{ 
                  height: '100%',
                  border: scenario.isActive ? 2 : 1,
                  borderColor: scenario.isActive ? 'primary.main' : 'divider',
                  position: 'relative'
                }}
              >
                <CardContent>
                  {scenario.isActive && (
                    <Chip
                      label="Active"
                      color="primary"
                      size="small"
                      sx={{ position: 'absolute', top: 8, right: 8 }}
                    />
                  )}
                  
                  <Box display="flex" alignItems="center" mb={1}>
                    {getThreatLevelIcon(scenario.threatLevel)}
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {scenario.name}
                    </Typography>
                  </Box>

                  <Chip
                    label={scenario.threatLevel.toUpperCase()}
                    color={getThreatLevelColor(scenario.threatLevel) as any}
                    size="small"
                    sx={{ mb: 1 }}
                  />

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {scenario.description}
                  </Typography>

                  <Button
                    variant={scenario.isActive ? "outlined" : "contained"}
                    fullWidth
                    disabled={scenario.isActive || switching}
                    onClick={() => switchScenario(scenario.id)}
                    startIcon={switching && scenario.id === currentScenario ? <CircularProgress size={16} /> : null}
                  >
                    {scenario.isActive ? 'Active' : 'Switch to Scenario'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ my: 2 }} />
        
        <Box display="flex" alignItems="center" gap={1}>
          <Info color="action" fontSize="small" />
          <Typography variant="body2" color="text.secondary">
            Each scenario demonstrates different threat levels and security incidents. 
            The dashboard will update automatically when you switch scenarios.
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ScenarioSelector; 