const scenarios = require('../data/scenarios');

class ScenarioManager {
  constructor() {
    this.currentScenario = 'normal';
    this.listeners = [];
  }

  // Get current scenario data
  getCurrentScenarioData() {
    return scenarios[this.currentScenario] || scenarios.normal;
  }

  // Get current scenario ID
  getCurrentScenario() {
    return this.currentScenario;
  }

  // Switch to a different scenario
  switchScenario(scenarioId) {
    if (!scenarios[scenarioId]) {
      throw new Error(`Invalid scenario ID: ${scenarioId}`);
    }

    this.currentScenario = scenarioId;
    
    // Notify all listeners
    this.listeners.forEach(listener => {
      try {
        listener(scenarioId, scenarios[scenarioId]);
      } catch (error) {
        console.error('Error in scenario change listener:', error);
      }
    });

    return scenarios[scenarioId];
  }

  // Get all available scenarios
  getAllScenarios() {
    return Object.keys(scenarios).map(key => ({
      id: key,
      name: scenarios[key].name,
      description: scenarios[key].description,
      threatLevel: scenarios[key].threatLevel,
      isActive: key === this.currentScenario
    }));
  }

  // Add a listener for scenario changes
  addListener(listener) {
    this.listeners.push(listener);
  }

  // Remove a listener
  removeListener(listener) {
    const index = this.listeners.indexOf(listener);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
  }
}

// Create singleton instance
const scenarioManager = new ScenarioManager();

module.exports = scenarioManager; 