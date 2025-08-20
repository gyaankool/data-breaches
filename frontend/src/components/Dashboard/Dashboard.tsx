import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  Security,
  Warning,
  CheckCircle,
  Error,
  Refresh,
  TrendingUp,
  TrendingDown,
  Devices,
  NetworkCheck,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import axios from 'axios';

// Components
import ThreatMap from './ThreatMap';
import NetworkTrafficChart from './NetworkTrafficChart';
import AlertSummary from './AlertSummary';
import DeviceStatus from './DeviceStatus';
import ComplianceStatus from './ComplianceStatus';
import ScenarioSelector from '../ScenarioSelector';

// Types
import { Alert as AlertType } from '../../types/alerts';
import { NetworkLog } from '../../types/network';

interface DashboardMetrics {
  totalAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
  resolvedAlerts: number;
  activeDevices: number;
  networkHealth: number;
  complianceScore: number;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalAlerts: 0,
    criticalAlerts: 0,
    highAlerts: 0,
    resolvedAlerts: 0,
    activeDevices: 0,
    networkHealth: 0,
    complianceScore: 0,
    threatLevel: 'low',
  });
  const [recentAlerts, setRecentAlerts] = useState<AlertType[]>([]);
  const [networkLogs, setNetworkLogs] = useState<NetworkLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time updates
    if (socket?.socket) {
      socket.socket.on('new_alert', (alert: AlertType) => {
        setRecentAlerts(prev => [alert, ...prev.slice(0, 9)]);
        updateMetrics();
      });

      socket.socket.on('network_analysis_update', (data: any) => {
        // Update network logs with new analysis
        setNetworkLogs(prev => 
          prev.map(log => 
            log.id === data.logId 
              ? { ...log, aiAnalysis: data.analysis, securityFlags: data.securityFlags }
              : log
          )
        );
      });

      return () => {
        socket.socket?.off('new_alert');
        socket.socket?.off('network_analysis_update');
      };
    }
  }, [socket]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        metricsResponse,
        alertsResponse,
        networkResponse,
      ] = await Promise.all([
        axios.get('/api/analytics/dashboard-metrics'),
        axios.get('/api/alerts?limit=10&status=new,acknowledged'),
        axios.get('/api/network/recent-logs?limit=50'),
      ]);

      setMetrics(metricsResponse.data);
      setRecentAlerts(alertsResponse.data.alerts);
      setNetworkLogs(networkResponse.data.logs);

    } catch (error: any) {
      console.error('Failed to fetch dashboard data:', error);
      setError(error.response?.data?.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateMetrics = async () => {
    try {
      const response = await axios.get('/api/analytics/dashboard-metrics');
      setMetrics(response.data);
    } catch (error) {
      console.error('Failed to update metrics:', error);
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
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Healthcare Cybersecurity Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back, {user?.firstName} {user?.lastName}
          </Typography>
        </Box>
        <IconButton onClick={fetchDashboardData} disabled={loading}>
          <Refresh />
        </IconButton>
      </Box>

      {/* Scenario Selector */}
      <ScenarioSelector onScenarioChange={fetchDashboardData} />

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Key Metrics */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Total Alerts
                  </Typography>
                  <Typography variant="h4">
                    {metrics.totalAlerts}
                  </Typography>
                </Box>
                <Warning color="warning" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Critical Alerts
                  </Typography>
                  <Typography variant="h4" color="error">
                    {metrics.criticalAlerts}
                  </Typography>
                </Box>
                <Error color="error" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Active Devices
                  </Typography>
                  <Typography variant="h4">
                    {metrics.activeDevices}
                  </Typography>
                </Box>
                <Devices color="primary" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Network Health
                  </Typography>
                  <Typography variant="h4" color="success.main">
                    {metrics.networkHealth}%
                  </Typography>
                </Box>
                <NetworkCheck color="success" sx={{ fontSize: 40 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Threat Level and Compliance */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Threat Level
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                {getThreatLevelIcon(metrics.threatLevel)}
                <Chip
                  label={metrics.threatLevel.toUpperCase()}
                  color={getThreatLevelColor(metrics.threatLevel) as any}
                  size="medium"
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                System is monitoring {metrics.activeDevices} devices for security threats
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Compliance Score
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <CheckCircle color="success" />
                <Typography variant="h4" color="success.main">
                  {metrics.complianceScore}%
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                HIPAA and GDPR compliance monitoring active
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts and Visualizations */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Network Traffic Analysis
              </Typography>
              <NetworkTrafficChart data={networkLogs} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Threat Map
              </Typography>
              <ThreatMap alerts={recentAlerts} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Alerts and Device Status */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Alerts
              </Typography>
              <AlertSummary alerts={recentAlerts} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Device Status
              </Typography>
              <DeviceStatus />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Compliance Status */}
      <Grid container spacing={3} mt={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Compliance Status
              </Typography>
              <ComplianceStatus />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard; 