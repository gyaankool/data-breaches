const express = require('express');
const router = express.Router();
const scenarioManager = require('../services/scenarioManager');

// Generate mock network logs
const generateMockNetworkLogs = (scenarioId, limit = 50) => {
  const logs = [];
  const baseTime = Date.now();
  
  for (let i = 0; i < limit; i++) {
    const timestamp = new Date(baseTime - i * 1000 * 60).toISOString(); // Each log 1 minute apart
    
    logs.push({
      id: `log_${i + 1}`,
      timestamp: timestamp,
      sourceIP: `192.168.1.${Math.floor(Math.random() * 254) + 1}`,
      destinationIP: `10.0.0.${Math.floor(Math.random() * 254) + 1}`,
      protocol: ['TCP', 'UDP', 'HTTP', 'HTTPS'][Math.floor(Math.random() * 4)],
      port: Math.floor(Math.random() * 65535) + 1,
      bytes: Math.floor(Math.random() * 1000000) + 1000,
      packets: Math.floor(Math.random() * 100) + 1,
      status: ['normal', 'suspicious', 'blocked'][Math.floor(Math.random() * 3)],
      aiAnalysis: scenarioId === 'normal' ? 'Normal traffic pattern' : 'Anomaly detected',
      securityFlags: scenarioId === 'normal' ? [] : ['unusual_pattern', 'high_volume']
    });
  }
  
  return logs;
};

// GET /api/network/recent-logs
router.get('/recent-logs', (req, res) => {
  const { limit = 50 } = req.query;
  
  const scenarioData = scenarioManager.getCurrentScenarioData();
  const logs = generateMockNetworkLogs(scenarioData.id, parseInt(limit));
  
  res.json({ logs: logs });
});

module.exports = router; 