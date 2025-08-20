class NetworkMonitorService {
  constructor(io) {
    this.io = io;
    this.isRunning = false;
  }

  start() {
    this.isRunning = true;
    console.log('Network Monitor Service started');
  }

  stop() {
    this.isRunning = false;
    console.log('Network Monitor Service stopped');
  }
}

module.exports = NetworkMonitorService; 