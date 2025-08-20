class AlertService {
  constructor(io) {
    this.io = io;
    this.isRunning = false;
  }

  start() {
    this.isRunning = true;
    console.log('Alert Service started');
  }

  stop() {
    this.isRunning = false;
    console.log('Alert Service stopped');
  }
}

module.exports = AlertService; 