const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  alertId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
    index: true
  },
  category: {
    type: String,
    enum: [
      'network_anomaly',
      'ransomware_detection',
      'data_breach',
      'unauthorized_access',
      'malware_detection',
      'phishing_attempt',
      'ddos_attack',
      'port_scan',
      'vulnerability_exploit',
      'compliance_violation',
      'medical_device_compromise',
      'patient_data_exposure',
      'system_intrusion',
      'suspicious_behavior',
      'other'
    ],
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['new', 'acknowledged', 'investigating', 'resolved', 'false_positive', 'escalated'],
    default: 'new',
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
    index: true
  },
  source: {
    type: String,
    enum: ['ai_engine', 'manual', 'siem', 'firewall', 'ids_ips', 'endpoint_protection', 'compliance_monitor', 'other'],
    required: true
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  acknowledgedAt: {
    type: Date,
    default: null
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  acknowledgedBy: {
    userId: String,
    username: String,
    fullName: String
  },
  resolvedBy: {
    userId: String,
    username: String,
    fullName: String
  },
  affectedDevices: [{
    deviceId: String,
    deviceName: String,
    deviceType: String,
    department: String,
    ipAddress: String,
    macAddress: String
  }],
  affectedUsers: [{
    userId: String,
    username: String,
    fullName: String,
    department: String,
    role: String
  }],
  networkTraffic: {
    sourceIP: String,
    destinationIP: String,
    sourcePort: Number,
    destinationPort: Number,
    protocol: String,
    packetCount: Number,
    bytesTransferred: Number
  },
  threatIntelligence: {
    iocType: {
      type: String,
      enum: ['ip_address', 'domain', 'url', 'file_hash', 'email', 'registry_key', 'other'],
      default: 'other'
    },
    iocValue: String,
    threatName: String,
    threatFamily: String,
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    reputation: {
      type: String,
      enum: ['malicious', 'suspicious', 'benign', 'unknown'],
      default: 'unknown'
    }
  },
  aiAnalysis: {
    modelVersion: String,
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    features: [{
      name: String,
      value: Number,
      importance: Number
    }],
    prediction: {
      type: String,
      enum: ['true_positive', 'false_positive', 'unknown'],
      default: 'unknown'
    }
  },
  automatedResponse: {
    actions: [{
      action: {
        type: String,
        enum: [
          'isolate_device',
          'block_ip',
          'quarantine_file',
          'disable_user',
          'backup_triggered',
          'notification_sent',
          'incident_created',
          'compliance_report_generated'
        ]
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
      status: {
        type: String,
        enum: ['pending', 'executing', 'completed', 'failed'],
        default: 'pending'
      },
      details: mongoose.Schema.Types.Mixed
    }],
    playbookExecuted: String,
    playbookVersion: String
  },
  compliance: {
    hipaaViolation: {
      type: Boolean,
      default: false
    },
    gdprViolation: {
      type: Boolean,
      default: false
    },
    piiExposed: {
      type: Boolean,
      default: false
    },
    phiExposed: {
      type: Boolean,
      default: false
    },
    affectedRecords: Number,
    dataTypes: [String]
  },
  investigation: {
    assignedTo: {
      userId: String,
      username: String,
      fullName: String
    },
    notes: [{
      content: String,
      author: {
        userId: String,
        username: String,
        fullName: String
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }],
    evidence: [{
      type: {
        type: String,
        enum: ['log_file', 'screenshot', 'network_capture', 'file_sample', 'memory_dump', 'other']
      },
      filename: String,
      fileSize: Number,
      checksum: String,
      uploadedAt: {
        type: Date,
        default: Date.now
      },
      uploadedBy: {
        userId: String,
        username: String
      }
    }],
    timeline: [{
      event: String,
      timestamp: {
        type: Date,
        default: Date.now
      },
      details: mongoose.Schema.Types.Mixed
    }]
  },
  escalation: {
    escalatedAt: {
      type: Date,
      default: null
    },
    escalatedBy: {
      userId: String,
      username: String,
      fullName: String
    },
    escalationReason: String,
    escalationLevel: {
      type: String,
      enum: ['level1', 'level2', 'level3', 'management'],
      default: 'level1'
    }
  },
  tags: [{
    type: String,
    index: true
  }],
  metadata: {
    correlationId: String,
    parentAlertId: String,
    childAlertIds: [String],
    externalReferences: [{
      source: String,
      reference: String,
      url: String
    }],
    rawData: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for alert age
alertSchema.virtual('age').get(function() {
  return Date.now() - this.timestamp.getTime();
});

// Virtual for time to acknowledge
alertSchema.virtual('timeToAcknowledge').get(function() {
  if (this.acknowledgedAt) {
    return this.acknowledgedAt.getTime() - this.timestamp.getTime();
  }
  return null;
});

// Virtual for time to resolve
alertSchema.virtual('timeToResolve').get(function() {
  if (this.resolvedAt) {
    return this.resolvedAt.getTime() - this.timestamp.getTime();
  }
  return null;
});

// Virtual for is escalated
alertSchema.virtual('isEscalated').get(function() {
  return !!this.escalation.escalatedAt;
});

// Pre-save middleware to generate alert ID
alertSchema.pre('save', function(next) {
  if (this.isNew && !this.alertId) {
    this.alertId = `ALERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
  next();
});

// Indexes for performance and queries
alertSchema.index({ timestamp: -1 });
alertSchema.index({ severity: 1, timestamp: -1 });
alertSchema.index({ status: 1, timestamp: -1 });
alertSchema.index({ category: 1, timestamp: -1 });
alertSchema.index({ 'affectedDevices.deviceId': 1 });
alertSchema.index({ 'affectedUsers.userId': 1 });
alertSchema.index({ 'threatIntelligence.iocValue': 1 });
alertSchema.index({ 'compliance.hipaaViolation': 1, timestamp: -1 });
alertSchema.index({ 'compliance.gdprViolation': 1, timestamp: -1 });

// Compound indexes for common queries
alertSchema.index({ 
  severity: 1, 
  status: 1, 
  timestamp: -1 
});

alertSchema.index({ 
  category: 1, 
  severity: 1, 
  timestamp: -1 
});

// Static method to get alert statistics
alertSchema.statics.getAlertStats = async function(startDate, endDate, filters = {}) {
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
        totalAlerts: { $sum: 1 },
        criticalAlerts: {
          $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
        },
        highAlerts: {
          $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
        },
        resolvedAlerts: {
          $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
        },
        falsePositives: {
          $sum: { $cond: [{ $eq: ['$status', 'false_positive'] }, 1, 0] }
        },
        avgTimeToResolve: {
          $avg: {
            $cond: [
              { $eq: ['$status', 'resolved'] },
              { $subtract: ['$resolvedAt', '$timestamp'] },
              null
            ]
          }
        }
      }
    }
  ]);
};

// Static method to get alerts by category
alertSchema.statics.getAlertsByCategory = async function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        timestamp: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        criticalCount: {
          $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
        },
        highCount: {
          $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
        },
        resolvedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
        }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Static method to get top threat sources
alertSchema.statics.getTopThreatSources = async function(startDate, endDate, limit = 10) {
  return this.aggregate([
    {
      $match: {
        timestamp: { $gte: startDate, $lte: endDate },
        'networkTraffic.sourceIP': { $exists: true, $ne: null }
      }
    },
    {
      $group: {
        _id: '$networkTraffic.sourceIP',
        alertCount: { $sum: 1 },
        criticalCount: {
          $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
        },
        highCount: {
          $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
        },
        categories: { $addToSet: '$category' },
        avgRiskScore: { $avg: '$aiAnalysis.riskScore' }
      }
    },
    {
      $project: {
        sourceIP: '$_id',
        alertCount: 1,
        criticalCount: 1,
        highCount: 1,
        categories: 1,
        avgRiskScore: 1
      }
    },
    { $sort: { alertCount: -1 } },
    { $limit: limit }
  ]);
};

module.exports = mongoose.model('Alert', alertSchema); 