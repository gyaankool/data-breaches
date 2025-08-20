const scenarios = {
  normal: {
    id: 'normal',
    name: 'Normal Operations',
    description: 'Standard healthcare cybersecurity monitoring with baseline threat detection',
    threatLevel: 'low',
    networkTraffic: {
      baseline: 1000,
      variance: 200,
      anomalyThreshold: 0.8
    },
    alerts: {
      frequency: 'low',
      severity: ['info', 'warning'],
      responseTime: 300000 // 5 minutes
    },
    devices: {
      activeCount: 50,
      vulnerableCount: 2,
      compromisedCount: 0
    }
  },

  ransomware: {
    id: 'ransomware',
    name: 'Ransomware Attack',
    description: 'Simulated ransomware attack targeting healthcare systems and patient data',
    threatLevel: 'critical',
    networkTraffic: {
      baseline: 5000,
      variance: 1000,
      anomalyThreshold: 0.6
    },
    alerts: {
      frequency: 'high',
      severity: ['warning', 'critical'],
      responseTime: 60000 // 1 minute
    },
    devices: {
      activeCount: 45,
      vulnerableCount: 15,
      compromisedCount: 8
    },
    indicators: [
      'File encryption activity detected',
      'Unusual network connections to known malicious IPs',
      'Rapid file system changes',
      'Suspicious PowerShell commands',
      'Ransomware note files created'
    ]
  },

  dataBreach: {
    id: 'dataBreach',
    name: 'Data Breach Scenario',
    description: 'Simulated unauthorized access to patient health records',
    threatLevel: 'high',
    networkTraffic: {
      baseline: 3000,
      variance: 500,
      anomalyThreshold: 0.7
    },
    alerts: {
      frequency: 'medium',
      severity: ['warning', 'high'],
      responseTime: 120000 // 2 minutes
    },
    devices: {
      activeCount: 48,
      vulnerableCount: 8,
      compromisedCount: 3
    },
    indicators: [
      'Large data transfers to external servers',
      'Unauthorized access to patient databases',
      'Suspicious login attempts',
      'Data exfiltration patterns',
      'Unusual database queries'
    ]
  },

  insiderThreat: {
    id: 'insiderThreat',
    name: 'Insider Threat',
    description: 'Simulated malicious activity from within the organization',
    threatLevel: 'medium',
    networkTraffic: {
      baseline: 1500,
      variance: 300,
      anomalyThreshold: 0.75
    },
    alerts: {
      frequency: 'medium',
      severity: ['info', 'warning', 'high'],
      responseTime: 180000 // 3 minutes
    },
    devices: {
      activeCount: 52,
      vulnerableCount: 5,
      compromisedCount: 1
    },
    indicators: [
      'Unusual access patterns during off-hours',
      'Attempts to access unauthorized data',
      'Data copying to personal devices',
      'Suspicious email activities',
      'Privilege escalation attempts'
    ]
  },

  ddos: {
    id: 'ddos',
    name: 'DDoS Attack',
    description: 'Simulated distributed denial of service attack',
    threatLevel: 'high',
    networkTraffic: {
      baseline: 10000,
      variance: 2000,
      anomalyThreshold: 0.5
    },
    alerts: {
      frequency: 'high',
      severity: ['warning', 'high', 'critical'],
      responseTime: 90000 // 1.5 minutes
    },
    devices: {
      activeCount: 40,
      vulnerableCount: 12,
      compromisedCount: 0
    },
    indicators: [
      'Excessive network traffic from multiple sources',
      'Service availability degradation',
      'Unusual connection patterns',
      'Resource exhaustion',
      'Botnet activity detection'
    ]
  },

  zeroDay: {
    id: 'zeroDay',
    name: 'Zero-Day Exploit',
    description: 'Simulated unknown vulnerability exploitation',
    threatLevel: 'critical',
    networkTraffic: {
      baseline: 2000,
      variance: 400,
      anomalyThreshold: 0.6
    },
    alerts: {
      frequency: 'medium',
      severity: ['high', 'critical'],
      responseTime: 60000 // 1 minute
    },
    devices: {
      activeCount: 47,
      vulnerableCount: 20,
      compromisedCount: 5
    },
    indicators: [
      'Unknown attack patterns',
      'Unusual system behavior',
      'Unexpected process creation',
      'Memory corruption indicators',
      'Unknown malware signatures'
    ]
  }
};

module.exports = scenarios; 