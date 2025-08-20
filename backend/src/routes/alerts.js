const express = require('express');
const router = express.Router();
const scenarioManager = require('../services/scenarioManager');

// Mock alerts data
const generateMockAlerts = (scenarioId) => {
  const baseAlerts = [
    {
      id: '1',
      title: 'Suspicious Login Attempt',
      description: 'Multiple failed login attempts detected from unknown IP address',
      severity: 'high',
      status: 'new',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
      source: '192.168.1.100',
      category: 'authentication'
    },
    {
      id: '2',
      title: 'Unusual Network Traffic',
      description: 'Abnormal data transfer patterns detected',
      severity: 'medium',
      status: 'acknowledged',
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
      source: '10.0.0.50',
      category: 'network'
    },
    {
      id: '3',
      title: 'Database Access Violation',
      description: 'Unauthorized access attempt to patient records database',
      severity: 'critical',
      status: 'new',
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
      source: '172.16.0.25',
      category: 'data_access'
    },
    {
      id: '4',
      title: 'Malware Detection',
      description: 'Suspicious file detected on medical device',
      severity: 'high',
      status: 'acknowledged',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 minutes ago
      source: '192.168.1.150',
      category: 'malware'
    },
    {
      id: '5',
      title: 'System Performance Degradation',
      description: 'Unusual CPU and memory usage patterns detected',
      severity: 'medium',
      status: 'new',
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(), // 20 minutes ago
      source: '10.0.0.100',
      category: 'performance'
    }
  ];

  // Add scenario-specific alerts
  if (scenarioId === 'ransomware') {
    baseAlerts.push({
      id: '6',
      title: 'Ransomware Activity Detected',
      description: 'File encryption activity detected across multiple systems',
      severity: 'critical',
      status: 'new',
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 minutes ago
      source: '192.168.1.200',
      category: 'ransomware'
    });
  }

  if (scenarioId === 'dataBreach') {
    baseAlerts.push({
      id: '7',
      title: 'Data Exfiltration Detected',
      description: 'Large data transfer to external server detected',
      severity: 'critical',
      status: 'new',
      timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), // 10 minutes ago
      source: '10.0.0.75',
      category: 'data_breach'
    });
  }

  return baseAlerts;
};

// GET /api/alerts
router.get('/', (req, res) => {
  const { limit = 10, status } = req.query;
  
  const scenarioData = scenarioManager.getCurrentScenarioData();
  let alerts = generateMockAlerts(scenarioData.id);
  
  if (status) {
    const statusArray = status.split(',');
    alerts = alerts.filter(alert => statusArray.includes(alert.status));
  }
  
  if (limit) {
    alerts = alerts.slice(0, parseInt(limit));
  }
  
  res.json({ alerts: alerts });
});

module.exports = router; 