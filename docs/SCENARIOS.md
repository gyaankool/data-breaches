# Healthcare Cybersecurity System - Demonstration Scenarios

This document describes the different scenarios available for demonstrating the healthcare cybersecurity system's capabilities.

## Overview

The system includes 5 different scenarios that simulate various security threats and situations that healthcare organizations might face. Each scenario provides realistic data to demonstrate how the system responds to different types of security incidents.

## Available Scenarios

### 1. Normal Operations
- **Threat Level**: Low
- **Description**: Typical day with minimal security incidents
- **Key Features**:
  - Routine security scans completed successfully
  - HIPAA compliance audits passed
  - Normal network traffic patterns
  - High compliance scores (99%)
  - Excellent network health (98%)

**Use Case**: Demonstrate baseline system performance and normal operations.

### 2. Ransomware Attack
- **Threat Level**: Critical
- **Description**: Active ransomware attack affecting multiple systems
- **Key Features**:
  - Multiple critical alerts for ransomware activity
  - Patient data encryption attempts detected
  - Medical device compromise (MRI machine)
  - Unusual network propagation patterns
  - Low network health (45%) and compliance score (35%)

**Use Case**: Show how the system detects and responds to active ransomware threats affecting patient care.

### 3. Data Breach Attempt
- **Threat Level**: High
- **Description**: Suspicious data exfiltration activity detected
- **Key Features**:
  - Large data transfers to external servers
  - Unauthorized database access attempts
  - Phishing email detection
  - Suspicious external connections
  - Moderate network health (75%) and compliance score (65%)

**Use Case**: Demonstrate data breach detection and prevention capabilities.

### 4. Medical Device Compromise
- **Threat Level**: Critical
- **Description**: Critical medical devices showing signs of compromise
- **Key Features**:
  - Ventilator system compromise alerts
  - Infusion pump anomalies
  - Medical device network isolation issues
  - Unusual device-to-device communication
  - Very low network health (30%) and compliance score (25%)

**Use Case**: Highlight the critical nature of medical device security and patient safety.

### 5. Compliance Violation
- **Threat Level**: Medium
- **Description**: Multiple HIPAA and GDPR compliance violations detected
- **Key Features**:
  - Unauthorized patient data access
  - Data retention policy violations
  - Access control failures
  - Incomplete audit trails
  - Moderate network health (85%) but low compliance score (45%)

**Use Case**: Show compliance monitoring and violation detection capabilities.

## How to Use Scenarios

### Via Web Interface
1. Navigate to the main dashboard
2. Look for the "Demonstration Scenarios" section at the top
3. Click "Switch to Scenario" on any scenario card
4. The dashboard will automatically update with new data
5. All components (alerts, network logs, metrics) will reflect the selected scenario

### Via API
```bash
# List all available scenarios
GET /api/scenarios

# Get current scenario
GET /api/scenarios/current

# Switch to a specific scenario
POST /api/scenarios/switch
Content-Type: application/json

{
  "scenarioId": "ransomware"
}

# Get all data for current scenario
GET /api/scenarios/data
```

## Scenario Data Structure

Each scenario includes:

```javascript
{
  name: "Scenario Name",
  description: "Scenario description",
  threatLevel: "low|medium|high|critical",
  alerts: [...],           // Array of security alerts
  networkLogs: [...],      // Array of network traffic logs
  metrics: {
    totalAlerts: number,
    criticalAlerts: number,
    highAlerts: number,
    resolvedAlerts: number,
    activeDevices: number,
    networkHealth: number,
    complianceScore: number,
    threatLevel: string
  }
}
```

## Technical Implementation

### Backend
- **File**: `backend/src/data/scenarios.js`
- **Manager**: `backend/src/services/scenarioManager.js`
- **Routes**: `backend/src/routes/scenarios.js`

### Frontend
- **Component**: `frontend/src/components/ScenarioSelector.tsx`
- **Integration**: `frontend/src/components/Dashboard/Dashboard.tsx`

### Data Synchronization
- All routes (alerts, network, analytics) use the shared scenario manager
- Scenario changes are immediately reflected across all API endpoints
- Frontend automatically refreshes data when scenarios are switched

## Customization

To add new scenarios:

1. **Add scenario data** in `backend/src/data/scenarios.js`
2. **Follow the data structure** shown above
3. **Include realistic healthcare-specific threats**
4. **Test the scenario** by switching to it via the UI

## Best Practices for Demonstrations

1. **Start with Normal Operations** to establish baseline
2. **Progress through threat levels** (low → medium → high → critical)
3. **Explain the healthcare context** for each threat
4. **Highlight patient safety implications** for medical device scenarios
5. **Show compliance implications** for healthcare regulations
6. **Demonstrate real-time updates** when switching scenarios

## Security Considerations

- All scenario data is fictional and for demonstration purposes only
- No real patient data or actual security incidents are used
- Scenarios are designed to be realistic but not based on real events
- The system is in demonstration mode and should not be used for production security monitoring

## Troubleshooting

### Common Issues
1. **Scenario not switching**: Check browser console for API errors
2. **Data not updating**: Ensure the scenario manager is properly initialized
3. **UI not reflecting changes**: Verify the frontend is calling the refresh function

### Debug Commands
```bash
# Check current scenario
curl http://localhost:8000/api/scenarios/current

# List all scenarios
curl http://localhost:8000/api/scenarios

# Switch to ransomware scenario
curl -X POST http://localhost:8000/api/scenarios/switch \
  -H "Content-Type: application/json" \
  -d '{"scenarioId": "ransomware"}'
``` 