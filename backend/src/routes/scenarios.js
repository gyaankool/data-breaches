const express = require('express');
const router = express.Router();
const scenarioManager = require('../services/scenarioManager');

// GET /api/scenarios - List all available scenarios
router.get('/', (req, res) => {
  const scenarioList = scenarioManager.getAllScenarios();
  res.json({ scenarios: scenarioList });
});

// GET /api/scenarios/current - Get current scenario info
router.get('/current', (req, res) => {
  const currentScenario = scenarioManager.getCurrentScenario();
  const scenarioData = scenarioManager.getCurrentScenarioData();
  
  res.json({
    currentScenario,
    scenario: {
      id: currentScenario,
      name: scenarioData.name,
      description: scenarioData.description,
      threatLevel: scenarioData.threatLevel
    }
  });
});

// POST /api/scenarios/switch - Switch to a different scenario
router.post('/switch', (req, res) => {
  try {
    const { scenarioId } = req.body;
    const scenario = scenarioManager.switchScenario(scenarioId);
    
    res.json({
      message: `Switched to ${scenario.name} scenario`,
      scenario: {
        id: scenarioId,
        name: scenario.name,
        description: scenario.description,
        threatLevel: scenario.threatLevel
      }
    });
  } catch (error) {
    res.status(400).json({
      error: error.message,
      availableScenarios: scenarioManager.getAllScenarios().map(s => s.id)
    });
  }
});

// GET /api/scenarios/data - Get all data for current scenario
router.get('/data', (req, res) => {
  const currentScenario = scenarioManager.getCurrentScenario();
  const scenarioData = scenarioManager.getCurrentScenarioData();
  
  res.json({
    currentScenario,
    scenario: {
      id: currentScenario,
      name: scenarioData.name,
      description: scenarioData.description,
      threatLevel: scenarioData.threatLevel
    },
    data: {
      alerts: scenarioData.alerts,
      networkLogs: scenarioData.networkLogs,
      metrics: scenarioData.metrics
    }
  });
});

module.exports = router; 