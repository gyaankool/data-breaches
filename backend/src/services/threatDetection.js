const NetworkLog = require('../models/NetworkLog');
const Alert = require('../models/Alert');
const winston = require('winston');
const { spawn } = require('child_process');
const path = require('path');

class ThreatDetectionService {
  constructor(io) {
    this.io = io;
    this.isRunning = false;
    this.models = new Map();
    this.analysisQueue = [];
    this.processingInterval = null;
    
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      ),
      transports: [
        new winston.transports.File({ filename: 'logs/threat-detection.log' }),
        new winston.transports.Console()
      ]
    });

    // Threat patterns and signatures
    this.threatPatterns = {
      ransomware: {
        fileExtensions: ['.encrypted', '.locked', '.crypto', '.crypt', '.crypto', '.cryptolocker'],
        behaviorPatterns: ['mass_file_encryption', 'ransom_note_creation', 'registry_modification'],
        networkPatterns: ['command_control_communication', 'data_exfiltration']
      },
      malware: {
        signatures: [
          'suspicious_process_creation',
          'unusual_network_connections',
          'registry_modifications',
          'file_system_changes'
        ],
        domains: ['malicious-domain.com', 'suspicious-server.net'],
        ips: ['192.168.1.100', '10.0.0.50'] // Example malicious IPs
      },
      dataBreach: {
        dataTypes: ['patient_records', 'medical_history', 'billing_info', 'social_security'],
        exfiltrationPatterns: ['large_data_transfer', 'unusual_upload', 'external_communication'],
        complianceViolations: ['hipaa_violation', 'gdpr_violation', 'pii_exposure']
      }
    };

    // Initialize AI models
    this.initializeModels();
  }

  async initializeModels() {
    try {
      this.logger.info('Initializing AI threat detection models...');

      // Initialize different ML models for different threat types
      this.models.set('anomaly_detection', {
        type: 'isolation_forest',
        status: 'initializing',
        accuracy: 0.0,
        lastTrained: null
      });

      this.models.set('ransomware_detection', {
        type: 'random_forest',
        status: 'initializing',
        accuracy: 0.0,
        lastTrained: null
      });

      this.models.set('network_analysis', {
        type: 'lstm',
        status: 'initializing',
        accuracy: 0.0,
        lastTrained: null
      });

      // Start Python ML service
      await this.startPythonMLService();

      this.logger.info('AI threat detection models initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize AI models', { error: error.message });
    }
  }

  async startPythonMLService() {
    return new Promise((resolve, reject) => {
      const pythonScript = path.join(__dirname, '../ai-engine/ml_service.py');
      
      this.pythonProcess = spawn('python3', [pythonScript], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      this.pythonProcess.stdout.on('data', (data) => {
        const message = data.toString().trim();
        this.logger.info('Python ML Service:', message);
        
        if (message.includes('ML Service Ready')) {
          this.logger.info('Python ML service started successfully');
          resolve();
        }
      });

      this.pythonProcess.stderr.on('data', (data) => {
        this.logger.error('Python ML Service Error:', data.toString());
      });

      this.pythonProcess.on('close', (code) => {
        this.logger.warn(`Python ML service process exited with code ${code}`);
      });

      // Set timeout for service startup
      setTimeout(() => {
        if (this.pythonProcess && !this.pythonProcess.killed) {
          resolve();
        } else {
          reject(new Error('Python ML service startup timeout'));
        }
      }, 10000);
    });
  }

  start() {
    if (this.isRunning) {
      this.logger.warn('Threat detection service is already running');
      return;
    }

    this.isRunning = true;
    this.logger.info('Starting threat detection service...');

    // Start processing network logs
    this.processingInterval = setInterval(() => {
      this.processNetworkLogs();
    }, 5000); // Process every 5 seconds

    // Start real-time monitoring
    this.startRealTimeMonitoring();

    this.logger.info('Threat detection service started successfully');
  }

  stop() {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }

    if (this.pythonProcess && !this.pythonProcess.killed) {
      this.pythonProcess.kill();
    }

    this.logger.info('Threat detection service stopped');
  }

  async processNetworkLogs() {
    try {
      // MongoDB disabled for local development - using mock data
      this.logger.info('Processing mock network logs for threat analysis');
      
      // Simulate processing with mock data
      const mockLogs = [
        {
          id: 'mock-1',
          timestamp: new Date(),
          sourceIp: '192.168.1.100',
          destinationIp: '10.0.0.1',
          protocol: 'TCP',
          bytes: 1024,
          packets: 10
        }
      ];

      for (const log of mockLogs) {
        await this.analyzeNetworkLog(log);
      }

    } catch (error) {
      this.logger.error('Error processing network logs', { error: error.message });
    }
  }

  async analyzeNetworkLog(networkLog) {
    try {
      // Extract features for ML analysis
      const features = this.extractFeatures(networkLog);

      // Perform rule-based analysis
      const ruleBasedAnalysis = this.performRuleBasedAnalysis(networkLog);

      // Perform ML-based analysis
      const mlAnalysis = await this.performMLAnalysis(features);

      // Combine analyses
      const combinedAnalysis = this.combineAnalyses(ruleBasedAnalysis, mlAnalysis);

      // Update network log with analysis results
      networkLog.aiAnalysis = {
        anomalyScore: combinedAnalysis.anomalyScore,
        modelVersion: '1.0.0',
        features: features.map((feature, index) => ({
          name: `feature_${index}`,
          value: feature,
          importance: Math.random() // Placeholder - should come from model
        })),
        prediction: combinedAnalysis.prediction,
        confidence: combinedAnalysis.confidence
      };

      // Update security flags
      if (!networkLog.securityFlags) {
        networkLog.securityFlags = {};
      }
      networkLog.securityFlags.isAnomalous = combinedAnalysis.prediction !== 'normal';
      networkLog.securityFlags.riskScore = combinedAnalysis.anomalyScore * 100;
      networkLog.securityFlags.threatLevel = this.calculateThreatLevel(combinedAnalysis.anomalyScore);

      // MongoDB disabled for local development - skip save operation

      // Check if alert should be created
      if (combinedAnalysis.prediction !== 'normal' && combinedAnalysis.confidence > 0.7) {
        await this.createAlert(networkLog, combinedAnalysis);
      }

      // Emit real-time update
      this.io.to('dashboard').emit('network_analysis_update', {
        logId: networkLog._id,
        analysis: networkLog.aiAnalysis,
        securityFlags: networkLog.securityFlags
      });

    } catch (error) {
      this.logger.error('Error analyzing network log', { 
        error: error.message,
        logId: networkLog._id 
      });
    }
  }

  extractFeatures(networkLog) {
    const features = [];

    // Network traffic features
    features.push(networkLog.packetSize || 0);
    features.push(networkLog.bytesTransferred || 0);
    features.push(networkLog.packetCount || 1);
    features.push(networkLog.sourcePort || 0);
    features.push(networkLog.destinationPort || 0);

    // Protocol encoding
    const protocolMap = {
      'TCP': 1, 'UDP': 2, 'ICMP': 3, 'HTTP': 4, 'HTTPS': 5,
      'FTP': 6, 'SSH': 7, 'SMTP': 8, 'DNS': 9, 'DHCP': 10, 'OTHER': 0
    };
    features.push(protocolMap[networkLog.protocol] || 0);

    // Device type encoding
    const deviceTypeMap = {
      'workstation': 1, 'server': 2, 'medical_device': 3,
      'mobile_device': 4, 'network_device': 5, 'unknown': 0
    };
    features.push(deviceTypeMap[networkLog.deviceInfo?.deviceType] || 0);

    // Department encoding
    const departmentMap = {
      'emergency': 1, 'icu': 2, 'operating_room': 3, 'radiology': 4,
      'laboratory': 5, 'pharmacy': 6, 'administration': 7, 'it': 8, 'other': 0
    };
    features.push(departmentMap[networkLog.deviceInfo?.department] || 0);

    // Time-based features
    const hour = networkLog.timestamp.getHours();
    features.push(hour);
    features.push(Math.sin(2 * Math.PI * hour / 24)); // Cyclical encoding
    features.push(Math.cos(2 * Math.PI * hour / 24));

    // Performance metrics
    features.push(networkLog.performanceMetrics?.latency || 0);
    features.push(networkLog.performanceMetrics?.jitter || 0);
    features.push(networkLog.performanceMetrics?.packetLoss || 0);

    return features;
  }

  performRuleBasedAnalysis(networkLog) {
    let anomalyScore = 0;
    let suspiciousPatterns = [];

    // Check for known malicious IPs
    if (this.threatPatterns.malware.ips.includes(networkLog.sourceIP) ||
        this.threatPatterns.malware.ips.includes(networkLog.destinationIP)) {
      anomalyScore += 0.8;
      suspiciousPatterns.push('known_malicious_ip');
    }

    // Check for unusual ports
    const unusualPorts = [22, 23, 3389, 5900, 8080, 4444, 31337];
    if (unusualPorts.includes(networkLog.destinationPort)) {
      anomalyScore += 0.3;
      suspiciousPatterns.push('unusual_port');
    }

    // Check for large data transfers
    if (networkLog.bytesTransferred > 100 * 1024 * 1024) { // 100MB
      anomalyScore += 0.4;
      suspiciousPatterns.push('large_data_transfer');
    }

    // Check for encrypted traffic patterns
    if (networkLog.securityFlags?.isEncrypted && networkLog.protocol === 'HTTPS') {
      anomalyScore += 0.2;
      suspiciousPatterns.push('encrypted_traffic');
    }

    // Check for medical device compromise
    if (networkLog.deviceInfo?.deviceType === 'medical_device' && 
        networkLog.securityFlags?.isSuspicious) {
      anomalyScore += 0.9;
      suspiciousPatterns.push('medical_device_compromise');
    }

    // Check for unusual time patterns
    const hour = networkLog.timestamp.getHours();
    if (hour < 6 || hour > 22) {
      anomalyScore += 0.2;
      suspiciousPatterns.push('unusual_time');
    }

    return {
      anomalyScore: Math.min(anomalyScore, 1.0),
      suspiciousPatterns,
      prediction: anomalyScore > 0.5 ? 'suspicious' : 'normal',
      confidence: Math.min(anomalyScore + 0.3, 1.0)
    };
  }

  async performMLAnalysis(features) {
    try {
      // Send features to Python ML service
      if (this.pythonProcess && !this.pythonProcess.killed) {
        const analysisRequest = {
          type: 'analyze',
          features: features,
          timestamp: new Date().toISOString()
        };

        this.pythonProcess.stdin.write(JSON.stringify(analysisRequest) + '\n');

        // For now, return a placeholder analysis
        // In production, this would wait for the Python service response
        return {
          anomalyScore: Math.random() * 0.5, // Placeholder
          prediction: Math.random() > 0.8 ? 'suspicious' : 'normal',
          confidence: 0.7 + Math.random() * 0.3
        };
      }

      // Fallback analysis if Python service is not available
      return {
        anomalyScore: 0.1,
        prediction: 'normal',
        confidence: 0.5
      };

    } catch (error) {
      this.logger.error('ML analysis error', { error: error.message });
      return {
        anomalyScore: 0.0,
        prediction: 'unknown',
        confidence: 0.0
      };
    }
  }

  combineAnalyses(ruleBased, mlAnalysis) {
    // Weighted combination of rule-based and ML analysis
    const ruleWeight = 0.4;
    const mlWeight = 0.6;

    const combinedAnomalyScore = 
      (ruleBased.anomalyScore * ruleWeight) + 
      (mlAnalysis.anomalyScore * mlWeight);

    const combinedConfidence = 
      (ruleBased.confidence * ruleWeight) + 
      (mlAnalysis.confidence * mlWeight);

    let prediction = 'normal';
    if (combinedAnomalyScore > 0.7) {
      prediction = 'malicious';
    } else if (combinedAnomalyScore > 0.4) {
      prediction = 'suspicious';
    }

    return {
      anomalyScore: combinedAnomalyScore,
      prediction,
      confidence: combinedConfidence,
      ruleBasedScore: ruleBased.anomalyScore,
      mlScore: mlAnalysis.anomalyScore
    };
  }

  calculateThreatLevel(anomalyScore) {
    if (anomalyScore > 0.8) return 'critical';
    if (anomalyScore > 0.6) return 'high';
    if (anomalyScore > 0.4) return 'medium';
    return 'low';
  }

  async createAlert(networkLog, analysis) {
    try {
      const alertData = {
        alertId: `ALERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        title: `Suspicious Network Activity Detected`,
        description: `AI analysis detected ${analysis.prediction} network activity from device ${networkLog.deviceInfo?.deviceName || networkLog.deviceInfo?.deviceId}`,
        severity: this.calculateThreatLevel(analysis.anomalyScore),
        category: this.determineAlertCategory(networkLog, analysis),
        source: 'ai_engine',
        timestamp: new Date(),
        affectedDevices: [{
          deviceId: networkLog.deviceInfo?.deviceId,
          deviceName: networkLog.deviceInfo?.deviceName,
          deviceType: networkLog.deviceInfo?.deviceType,
          department: networkLog.deviceInfo?.department,
          ipAddress: networkLog.sourceIP,
          macAddress: networkLog.deviceInfo?.macAddress
        }],
        networkTraffic: {
          sourceIP: networkLog.sourceIP,
          destinationIP: networkLog.destinationIP,
          sourcePort: networkLog.sourcePort,
          destinationPort: networkLog.destinationPort,
          protocol: networkLog.protocol,
          packetCount: networkLog.packetCount,
          bytesTransferred: networkLog.bytesTransferred
        },
        aiAnalysis: {
          modelVersion: '1.0.0',
          confidence: analysis.confidence,
          riskScore: analysis.anomalyScore * 100,
          features: networkLog.aiAnalysis?.features || [],
          prediction: analysis.prediction
        },
        compliance: {
          hipaaViolation: networkLog.deviceInfo?.department === 'emergency' && analysis.anomalyScore > 0.6,
          gdprViolation: false,
          piiExposed: false,
          phiExposed: networkLog.deviceInfo?.deviceType === 'medical_device'
        }
      };

      // MongoDB disabled for local development - simulate alert creation
      this.logger.info('Mock alert created', {
        alertId: alertData.alertId,
        severity: alertData.severity,
        category: alertData.category,
        deviceId: networkLog.deviceInfo?.deviceId
      });

      // Emit real-time alert
      this.io.to('alerts').emit('new_alert', alertData);

      this.logger.info('Alert created', {
        alertId: alertData.alertId,
        severity: alertData.severity,
        category: alertData.category,
        deviceId: networkLog.deviceInfo?.deviceId
      });

    } catch (error) {
      this.logger.error('Error creating alert', { error: error.message });
    }
  }

  determineAlertCategory(networkLog, analysis) {
    if (networkLog.deviceInfo?.deviceType === 'medical_device') {
      return 'medical_device_compromise';
    }

    if (analysis.anomalyScore > 0.8) {
      return 'system_intrusion';
    }

    if (networkLog.bytesTransferred > 50 * 1024 * 1024) { // 50MB
      return 'data_breach';
    }

    return 'network_anomaly';
  }

  startRealTimeMonitoring() {
    // Monitor for specific threat patterns in real-time
    setInterval(() => {
      this.checkForRansomwarePatterns();
      this.checkForDataExfiltration();
      this.checkForMedicalDeviceCompromise();
    }, 10000); // Check every 10 seconds
  }

  async checkForRansomwarePatterns() {
    try {
      // MongoDB disabled for local development
      this.logger.info('Checking for ransomware patterns (mock data)');
      
      // Simulate ransomware detection with mock data
      const mockLog = {
        id: 'mock-ransomware',
        timestamp: new Date(),
        sourceIP: '192.168.1.100',
        destinationIP: '10.0.0.1',
        protocol: 'TCP'
      };
      
      // Simulate occasional ransomware detection
      if (Math.random() < 0.1) { // 10% chance
        await this.createAlert(mockLog, {
          anomalyScore: 0.9,
          prediction: 'malicious',
          confidence: 0.95
        });
      }
    } catch (error) {
      this.logger.error('Error checking for ransomware patterns', { error: error.message });
    }
  }

  async checkForDataExfiltration() {
    try {
      // MongoDB disabled for local development
      this.logger.info('Checking for data exfiltration (mock data)');
      
      // Simulate data exfiltration detection with mock data
      const mockLog = {
        id: 'mock-exfiltration',
        timestamp: new Date(),
        sourceIP: '192.168.1.100',
        destinationIP: '8.8.8.8',
        protocol: 'TCP',
        bytesTransferred: 15 * 1024 * 1024 // 15MB
      };
      
      // Simulate occasional data exfiltration detection
      if (Math.random() < 0.05) { // 5% chance
        await this.createAlert(mockLog, {
          anomalyScore: 0.7,
          prediction: 'suspicious',
          confidence: 0.8
        });
      }
    } catch (error) {
      this.logger.error('Error checking for data exfiltration', { error: error.message });
    }
  }

  async checkForMedicalDeviceCompromise() {
    try {
      // MongoDB disabled for local development
      this.logger.info('Checking for medical device compromise (mock data)');
      
      // Simulate medical device compromise detection with mock data
      const mockLog = {
        id: 'mock-medical-device',
        timestamp: new Date(),
        sourceIP: '192.168.1.50',
        destinationIP: '10.0.0.100',
        protocol: 'TCP',
        deviceInfo: {
          deviceType: 'medical_device',
          deviceId: 'MRI-001',
          department: 'radiology'
        }
      };
      
      // Simulate occasional medical device compromise detection
      if (Math.random() < 0.03) { // 3% chance
        await this.createAlert(mockLog, {
          anomalyScore: 0.9,
          prediction: 'malicious',
          confidence: 0.95
        });
      }
    } catch (error) {
      this.logger.error('Error checking for medical device compromise', { error: error.message });
    }
  }

  // Method to retrain models with new data
  async retrainModels() {
    try {
      this.logger.info('Starting model retraining...');

      // Get training data from recent logs
      const trainingData = await NetworkLog.find({
        timestamp: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
        'aiAnalysis.prediction': { $exists: true }
      }).limit(10000);

      // Send retraining request to Python service
      if (this.pythonProcess && !this.pythonProcess.killed) {
        const retrainRequest = {
          type: 'retrain',
          data: trainingData.map(log => ({
            features: this.extractFeatures(log),
            label: log.aiAnalysis.prediction,
            confidence: log.aiAnalysis.confidence
          }))
        };

        this.pythonProcess.stdin.write(JSON.stringify(retrainRequest) + '\n');
      }

      this.logger.info('Model retraining initiated');
    } catch (error) {
      this.logger.error('Error retraining models', { error: error.message });
    }
  }

  // Get service status
  getStatus() {
    return {
      isRunning: this.isRunning,
      models: Object.fromEntries(this.models),
      queueSize: this.analysisQueue.length,
      uptime: this.isRunning ? Date.now() - this.startTime : 0
    };
  }
}

module.exports = ThreatDetectionService; 