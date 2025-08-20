const express = require('express');
const router = express.Router();
const scenarioManager = require('../services/scenarioManager');

// GET /api/analytics/dashboard-metrics
router.get('/dashboard-metrics', (req, res) => {
  const scenarioData = scenarioManager.getCurrentScenarioData();
  
  // Generate mock dashboard metrics based on scenario
  const metrics = {
    totalAlerts: scenarioData.id === 'normal' ? 5 : scenarioData.id === 'ransomware' ? 15 : 10,
    criticalAlerts: scenarioData.id === 'normal' ? 1 : scenarioData.id === 'ransomware' ? 8 : 3,
    highAlerts: scenarioData.id === 'normal' ? 2 : scenarioData.id === 'ransomware' ? 5 : 4,
    resolvedAlerts: scenarioData.id === 'normal' ? 2 : scenarioData.id === 'ransomware' ? 2 : 3,
    activeDevices: scenarioData.devices.activeCount,
    networkHealth: scenarioData.id === 'normal' ? 95 : scenarioData.id === 'ransomware' ? 45 : 75,
    complianceScore: scenarioData.id === 'normal' ? 98 : scenarioData.id === 'ransomware' ? 65 : 85,
    threatLevel: scenarioData.threatLevel
  };
  
  res.json(metrics);
});

module.exports = router; 