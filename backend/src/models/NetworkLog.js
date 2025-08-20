const mongoose = require('mongoose');

const networkLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  sourceIP: {
    type: String,
    required: true,
    index: true
  },
  destinationIP: {
    type: String,
    required: true,
    index: true
  },
  sourcePort: {
    type: Number,
    required: true
  },
  destinationPort: {
    type: Number,
    required: true
  },
  protocol: {
    type: String,
    enum: ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS', 'FTP', 'SSH', 'SMTP', 'DNS', 'DHCP', 'OTHER'],
    required: true,
    index: true
  },
  packetSize: {
    type: Number,
    required: true
  },
  packetCount: {
    type: Number,
    default: 1
  },
  bytesTransferred: {
    type: Number,
    default: 0
  },
  deviceInfo: {
    deviceId: {
      type: String,
      required: true,
      index: true
    },
    deviceType: {
      type: String,
      enum: ['workstation', 'server', 'medical_device', 'mobile_device', 'network_device', 'unknown'],
      default: 'unknown'
    },
    deviceName: String,
    macAddress: String,
    vendor: String,
    operatingSystem: String,
    department: {
      type: String,
      enum: ['emergency', 'icu', 'operating_room', 'radiology', 'laboratory', 'pharmacy', 'administration', 'it', 'other'],
      default: 'other'
    },
    location: {
      building: String,
      floor: String,
      room: String
    }
  },
  userInfo: {
    userId: String,
    username: String,
    department: String,
    role: String
  },
  applicationInfo: {
    applicationName: String,
    processId: Number,
    commandLine: String,
    filePath: String
  },
  securityFlags: {
    isEncrypted: {
      type: Boolean,
      default: false
    },
    isSuspicious: {
      type: Boolean,
      default: false
    },
    isAnomalous: {
      type: Boolean,
      default: false
    },
    threatLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low'
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  },
  payload: {
    dataType: {
      type: String,
      enum: ['text', 'binary', 'encrypted', 'compressed', 'unknown'],
      default: 'unknown'
    },
    contentType: String,
    fileExtension: String,
    fileSize: Number,
    checksum: String
  },
  networkSegment: {
    segmentId: String,
    segmentName: String,
    vlanId: Number,
    subnet: String
  },
  firewallRules: {
    ruleId: String,
    ruleName: String,
    action: {
      type: String,
      enum: ['allow', 'deny', 'log'],
      default: 'allow'
    }
  },
  performanceMetrics: {
    latency: Number,
    jitter: Number,
    packetLoss: Number,
    bandwidth: Number
  },
  aiAnalysis: {
    anomalyScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    modelVersion: String,
    features: [{
      name: String,
      value: Number,
      importance: Number
    }],
    prediction: {
      type: String,
      enum: ['normal', 'suspicious', 'malicious', 'unknown'],
      default: 'normal'
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    }
  },
  tags: [{
    type: String,
    index: true
  }],
  metadata: {
    collectorId: String,
    collectorVersion: String,
    rawData: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for duration (if end timestamp is available)
networkLogSchema.virtual('duration').get(function() {
  if (this.endTimestamp) {
    return this.endTimestamp - this.timestamp;
  }
  return null;
});

// Virtual for bandwidth usage
networkLogSchema.virtual('bandwidthUsage').get(function() {
  if (this.bytesTransferred && this.duration) {
    return (this.bytesTransferred * 8) / (this.duration / 1000); // bits per second
  }
  return null;
});

// Indexes for performance and queries
networkLogSchema.index({ timestamp: -1, sourceIP: 1 });
networkLogSchema.index({ timestamp: -1, destinationIP: 1 });
networkLogSchema.index({ 'deviceInfo.deviceId': 1, timestamp: -1 });
networkLogSchema.index({ 'securityFlags.threatLevel': 1, timestamp: -1 });
networkLogSchema.index({ 'aiAnalysis.prediction': 1, timestamp: -1 });
networkLogSchema.index({ 'securityFlags.isAnomalous': 1, timestamp: -1 });
networkLogSchema.index({ protocol: 1, timestamp: -1 });
networkLogSchema.index({ 'deviceInfo.department': 1, timestamp: -1 });

// Compound indexes for common queries
networkLogSchema.index({ 
  timestamp: -1, 
  'securityFlags.threatLevel': 1, 
  'deviceInfo.deviceId': 1 
});

networkLogSchema.index({ 
  timestamp: -1, 
  'aiAnalysis.prediction': 1, 
  'securityFlags.isAnomalous': 1 
});

// TTL index to automatically delete old logs (keep for 1 year)
networkLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

// Static method to get network statistics
networkLogSchema.statics.getNetworkStats = async function(startDate, endDate, filters = {}) {
  const matchStage = {
    timestamp: {
      $gte: startDate,
      $lte: endDate
    },
    ...filters
  };

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalPackets: { $sum: '$packetCount' },
        totalBytes: { $sum: '$bytesTransferred' },
        avgLatency: { $avg: '$performanceMetrics.latency' },
        avgJitter: { $avg: '$performanceMetrics.jitter' },
        avgPacketLoss: { $avg: '$performanceMetrics.packetLoss' },
        suspiciousCount: {
          $sum: { $cond: [{ $eq: ['$securityFlags.isSuspicious', true] }, 1, 0] }
        },
        anomalousCount: {
          $sum: { $cond: [{ $eq: ['$securityFlags.isAnomalous', true] }, 1, 0] }
        },
        criticalThreats: {
          $sum: { $cond: [{ $eq: ['$securityFlags.threatLevel', 'critical'] }, 1, 0] }
        }
      }
    }
  ]);
};

// Static method to get device traffic summary
networkLogSchema.statics.getDeviceTraffic = async function(deviceId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        'deviceInfo.deviceId': deviceId,
        timestamp: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$timestamp' }
        },
        totalPackets: { $sum: '$packetCount' },
        totalBytes: { $sum: '$bytesTransferred' },
        avgRiskScore: { $avg: '$securityFlags.riskScore' },
        suspiciousCount: {
          $sum: { $cond: [{ $eq: ['$securityFlags.isSuspicious', true] }, 1, 0] }
        },
        anomalousCount: {
          $sum: { $cond: [{ $eq: ['$securityFlags.isAnomalous', true] }, 1, 0] }
        }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

// Static method to get top threat sources
networkLogSchema.statics.getTopThreatSources = async function(startDate, endDate, limit = 10) {
  return this.aggregate([
    {
      $match: {
        timestamp: { $gte: startDate, $lte: endDate },
        $or: [
          { 'securityFlags.isSuspicious': true },
          { 'securityFlags.isAnomalous': true },
          { 'securityFlags.threatLevel': { $in: ['high', 'critical'] } }
        ]
      }
    },
    {
      $group: {
        _id: '$sourceIP',
        threatCount: { $sum: 1 },
        avgRiskScore: { $avg: '$securityFlags.riskScore' },
        maxThreatLevel: { $max: '$securityFlags.threatLevel' },
        deviceCount: { $addToSet: '$deviceInfo.deviceId' }
      }
    },
    {
      $project: {
        sourceIP: '$_id',
        threatCount: 1,
        avgRiskScore: 1,
        maxThreatLevel: 1,
        uniqueDevices: { $size: '$deviceCount' }
      }
    },
    { $sort: { threatCount: -1 } },
    { $limit: limit }
  ]);
};

module.exports = mongoose.model('NetworkLog', networkLogSchema); 