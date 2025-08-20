# Healthcare AI Cybersecurity System - Complete Documentation

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Technology Stack](#technology-stack)
4. [Installation & Setup](#installation--setup)
5. [Configuration](#configuration)
6. [API Documentation](#api-documentation)
7. [Frontend Components](#frontend-components)
8. [Backend Services](#backend-services)
9. [Security Features](#security-features)
10. [AI/ML Features](#aiml-features)
11. [Compliance Features](#compliance-features)
12. [Monitoring & Analytics](#monitoring--analytics)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)
15. [Development Guide](#development-guide)

## Overview

The Healthcare AI Cybersecurity System is a comprehensive security monitoring and threat detection platform specifically designed for healthcare environments. It provides real-time monitoring, AI-powered threat detection, compliance tracking, and incident response capabilities to protect sensitive healthcare data and ensure regulatory compliance.

### Key Features
- **Real-time Threat Detection**: AI-powered anomaly detection and threat identification
- **Healthcare Compliance**: HIPAA and GDPR compliance monitoring
- **Network Security**: Comprehensive network traffic analysis and monitoring
- **Incident Response**: Automated alerting and incident management
- **Dashboard Analytics**: Real-time security metrics and visualizations
- **Multi-scenario Testing**: Simulated attack scenarios for training and testing

## System Architecture

### High-Level Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   AI Engine     │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (Python)      │
│   Port: 3000    │    │   Port: 8000    │    │   Port: 5000    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx Proxy   │    │   MongoDB       │    │   Redis Cache   │
│   Port: 80      │    │   Port: 27017   │    │   Port: 6379    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Component Architecture

#### Frontend Layer
- **React 18** with TypeScript
- **Material-UI** for component library
- **Socket.IO Client** for real-time updates
- **Axios** for HTTP requests
- **Chart.js** for data visualization

#### Backend Layer
- **Node.js** with Express.js
- **Socket.IO** for WebSocket connections
- **JWT** for authentication
- **MongoDB** for data persistence
- **Redis** for session management

#### AI/ML Layer
- **Python** with TensorFlow/Scikit-learn
- **Anomaly Detection** algorithms
- **Behavioral Analysis** models
- **Threat Classification** systems

#### Infrastructure Layer
- **Docker** containerization
- **Nginx** reverse proxy
- **Prometheus** monitoring
- **Grafana** dashboards

## Technology Stack

### Frontend Technologies
```json
{
  "react": "^18.2.0",
  "typescript": "4.9.5",
  "@mui/material": "^5.14.20",
  "@mui/icons-material": "^5.14.19",
  "socket.io-client": "^4.7.4",
  "axios": "^1.6.2",
  "chart.js": "^4.4.0",
  "react-chartjs-2": "^5.2.0"
}
```

### Backend Technologies
```json
{
  "express": "^4.18.2",
  "socket.io": "^4.7.4",
  "mongoose": "^8.0.0",
  "jsonwebtoken": "^9.0.2",
  "bcryptjs": "^2.4.3",
  "cors": "^2.8.5",
  "helmet": "^7.1.0",
  "winston": "^3.11.0"
}
```

### AI/ML Technologies
```python
{
  "tensorflow": "2.13.0",
  "scikit-learn": "1.3.0",
  "numpy": "1.24.3",
  "pandas": "2.0.3",
  "transformers": "4.31.0",
  "scapy": "2.5.0"
}
```

## Installation & Setup

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB 5.0+
- Redis 6.0+
- Docker and Docker Compose

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd healthcare-cybersecurity
   ```

2. **Run the setup script**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

3. **Deploy the system**
   ```bash
   ./deploy.sh
   ```

4. **Access the system**
   - Frontend Dashboard: http://localhost:3000
   - Default Admin: admin / Admin@2024!

### Development Setup

1. **Set up development environment**
   ```bash
   ./dev-setup.sh
   ```

2. **Start development servers**
   ```bash
   # Backend
   cd backend && npm run dev
   
   # Frontend (in another terminal)
   cd frontend && npm start
   ```

## Configuration

### Environment Variables

#### Backend (.env)
```bash
# Database Configuration
MONGODB_URI=mongodb://admin:healthcare_secure_2024@localhost:27017/healthcare-cybersecurity?authSource=admin
REDIS_URL=redis://:healthcare_redis_2024@localhost:6379

# Security Configuration
JWT_SECRET=healthcare_jwt_secret_2024_very_secure_key_change_in_production
SESSION_SECRET=healthcare_session_secret_2024_change_in_production

# Application Configuration
NODE_ENV=development
PORT=8000
FRONTEND_URL=http://localhost:3000

# AI Model Configuration
AI_MODEL_PATH=./models
AI_CONFIDENCE_THRESHOLD=0.7
AI_ANOMALY_THRESHOLD=0.6

# Logging Configuration
LOG_LEVEL=info
LOG_FILE_PATH=./logs

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend (.env)
```bash
REACT_APP_API_URL=http://localhost:8000
REACT_APP_SOCKET_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
REACT_APP_VERSION=1.0.0
```

## API Documentation

### Authentication Endpoints

#### POST /api/auth/login
Authenticate user and return JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "Admin@2024!"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": "1",
    "username": "admin",
    "email": "admin@healthcare.com",
    "firstName": "System",
    "lastName": "Administrator",
    "role": "admin",
    "department": "IT",
    "permissions": ["read", "write", "admin"]
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2025-07-25T02:18:18.792Z"
}
```

#### GET /api/auth/profile
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "id": "1",
    "username": "admin",
    "email": "admin@healthcare.com",
    "firstName": "System",
    "lastName": "Administrator",
    "role": "admin",
    "department": "IT",
    "permissions": ["read", "write", "admin"],
    "lastLogin": "2025-07-24T02:18:18.792Z",
    "isActive": true,
    "twoFactorEnabled": false
  }
}
```

### Alerts Endpoints

#### GET /api/alerts
Get security alerts with optional filtering.

**Query Parameters:**
- `limit` (number): Maximum number of alerts to return (default: 10)
- `status` (string): Filter by status (comma-separated: new,acknowledged,resolved)

**Response:**
```json
{
  "alerts": [
    {
      "id": "1",
      "title": "Suspicious Login Attempt",
      "description": "Multiple failed login attempts detected from unknown IP address",
      "severity": "high",
      "status": "new",
      "timestamp": "2025-07-24T05:53:50.041Z",
      "source": "192.168.1.100",
      "category": "authentication"
    }
  ]
}
```

### Analytics Endpoints

#### GET /api/analytics/dashboard-metrics
Get dashboard metrics and KPIs.

**Response:**
```json
{
  "totalAlerts": 5,
  "criticalAlerts": 1,
  "highAlerts": 2,
  "resolvedAlerts": 2,
  "activeDevices": 50,
  "networkHealth": 95,
  "complianceScore": 98,
  "threatLevel": "low"
}
```

### Network Endpoints

#### GET /api/network/recent-logs
Get recent network traffic logs.

**Query Parameters:**
- `limit` (number): Maximum number of logs to return (default: 50)

**Response:**
```json
{
  "logs": [
    {
      "id": "log_1",
      "timestamp": "2025-07-24T06:24:51.340Z",
      "sourceIP": "192.168.1.66",
      "destinationIP": "10.0.0.172",
      "protocol": "HTTPS",
      "port": 42901,
      "bytes": 390863,
      "packets": 82,
      "status": "suspicious",
      "aiAnalysis": "Normal traffic pattern",
      "securityFlags": []
    }
  ]
}
```

## Frontend Components

### Core Components

#### Dashboard Component (`Dashboard.tsx`)
Main dashboard component displaying security metrics, alerts, and visualizations.

**Features:**
- Real-time metrics display
- Alert summary
- Network traffic charts
- Threat map visualization
- Device status monitoring
- Compliance status

**Key Props:**
```typescript
interface DashboardProps {
  // Component is self-contained, no external props required
}
```

#### AlertSummary Component (`AlertSummary.tsx`)
Displays recent security alerts with filtering and sorting capabilities.

**Features:**
- Alert list with severity indicators
- Status filtering
- Real-time updates via WebSocket
- Alert details modal

#### NetworkTrafficChart Component (`NetworkTrafficChart.tsx`)
Visualizes network traffic patterns and anomalies.

**Features:**
- Time-series traffic data
- Protocol distribution
- Anomaly highlighting
- Interactive tooltips

#### ThreatMap Component (`ThreatMap.tsx`)
Geographic visualization of threat sources and attacks.

**Features:**
- World map visualization
- Threat source plotting
- Attack path visualization
- Real-time threat updates

### Authentication Components

#### Login Component (`Login.tsx`)
User authentication interface.

**Features:**
- Username/password authentication
- Form validation
- Error handling
- Remember me functionality

#### AuthContext (`AuthContext.tsx`)
React context for authentication state management.

**Features:**
- User session management
- Token storage and refresh
- Authentication state
- Role-based access control

### Real-time Communication

#### SocketContext (`SocketContext.tsx`)
WebSocket connection management for real-time updates.

**Features:**
- Socket.IO connection management
- Automatic reconnection
- Event handling
- Connection status monitoring

## Backend Services

### Core Services

#### NetworkMonitorService (`networkMonitor.js`)
Monitors network traffic and detects anomalies.

**Key Methods:**
```javascript
class NetworkMonitorService {
  start() // Start monitoring
  stop() // Stop monitoring
  analyzeTraffic(log) // Analyze network log
  detectAnomalies() // Detect traffic anomalies
}
```

#### ThreatDetectionService (`threatDetection.js`)
AI-powered threat detection and classification.

**Key Methods:**
```javascript
class ThreatDetectionService {
  start() // Start threat detection
  analyzeThreat(data) // Analyze threat data
  classifyThreat(threat) // Classify threat type
  generateAlert(threat) // Generate security alert
}
```

#### AlertService (`alertService.js`)
Manages security alerts and notifications.

**Key Methods:**
```javascript
class AlertService {
  start() // Start alert service
  createAlert(alertData) // Create new alert
  updateAlert(alertId, updates) // Update alert
  sendNotification(alert) // Send alert notification
}
```

#### ScenarioManager (`scenarioManager.js`)
Manages cybersecurity scenarios and simulations.

**Key Methods:**
```javascript
class ScenarioManager {
  getCurrentScenario() // Get current scenario
  switchScenario(scenarioId) // Switch to different scenario
  getAllScenarios() // Get all available scenarios
  addListener(listener) // Add scenario change listener
}
```

### Middleware

#### Authentication Middleware (`auth.js`)
JWT token validation and user authentication.

**Features:**
- Token verification
- Role-based access control
- Session management
- Audit logging

#### Error Handler (`errorHandler.js`)
Centralized error handling and logging.

**Features:**
- Error logging
- Error response formatting
- Stack trace handling
- Error categorization

#### Logger (`logger.js`)
Structured logging with Winston.

**Features:**
- Multiple log levels
- File and console output
- Structured logging
- Log rotation

## Security Features

### Authentication & Authorization

#### JWT Token Management
- Secure token generation and validation
- Token refresh mechanism
- Session management
- Token revocation

#### Role-Based Access Control (RBAC)
- Admin: Full system access
- Analyst: Read/write access to security data
- Viewer: Read-only access

#### Multi-Factor Authentication Support
- TOTP support (ready for implementation)
- SMS-based 2FA
- Email verification

### Data Protection

#### Encryption
- End-to-end encryption for communications
- Data encryption at rest
- Secure key management
- TLS/SSL for all connections

#### Input Validation
- Request sanitization
- SQL injection prevention
- XSS protection
- CSRF protection

### Network Security

#### Rate Limiting
- API rate limiting
- Login attempt limiting
- DDoS protection
- Brute force protection

#### Security Headers
- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security

## AI/ML Features

### Anomaly Detection

#### Network Traffic Analysis
- Behavioral pattern analysis
- Statistical anomaly detection
- Machine learning-based classification
- Real-time threat scoring

#### User Behavior Analysis
- Login pattern analysis
- Access pattern monitoring
- Privilege escalation detection
- Insider threat detection

### Threat Classification

#### ML Models
- Random Forest for threat classification
- Neural networks for pattern recognition
- Support Vector Machines for anomaly detection
- Ensemble methods for improved accuracy

#### Feature Engineering
- Network traffic features
- User behavior features
- System performance features
- Temporal features

### Predictive Analytics

#### Threat Prediction
- Risk scoring algorithms
- Threat likelihood assessment
- Attack vector prediction
- Vulnerability assessment

## Compliance Features

### HIPAA Compliance

#### Data Protection
- PHI identification and classification
- Access control for sensitive data
- Audit trail generation
- Data encryption requirements

#### Administrative Safeguards
- Security awareness training
- Incident response procedures
- Risk assessment
- Business associate agreements

### GDPR Compliance

#### Data Privacy
- Data subject rights
- Consent management
- Data minimization
- Right to be forgotten

#### Processing Requirements
- Lawful basis for processing
- Data protection impact assessments
- Cross-border data transfers
- Breach notification

### SOC 2 Compliance

#### Security Controls
- Access control
- Change management
- Risk assessment
- Incident response

#### Availability Controls
- System monitoring
- Backup and recovery
- Performance monitoring
- Capacity planning

## Monitoring & Analytics

### Real-time Monitoring

#### System Metrics
- CPU and memory usage
- Network bandwidth
- Disk I/O
- Application performance

#### Security Metrics
- Threat detection rate
- False positive rate
- Response time
- Alert volume

### Logging & Analytics

#### Structured Logging
- JSON-formatted logs
- Log levels and categories
- Centralized log management
- Log retention policies

#### Analytics Dashboard
- Real-time metrics
- Historical trends
- Performance analytics
- Security analytics

### Alerting & Notifications

#### Alert Channels
- Email notifications
- SMS alerts
- Webhook integrations
- Dashboard notifications

#### Escalation Procedures
- Alert severity levels
- Escalation rules
- On-call schedules
- Incident response

## Deployment

### Docker Deployment

#### Docker Compose Configuration
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:6.0
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: healthcare_secure_2024
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass healthcare_redis_2024
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build: ./backend
    environment:
      NODE_ENV: production
      MONGODB_URI: mongodb://admin:healthcare_secure_2024@mongodb:27017/healthcare-cybersecurity?authSource=admin
      REDIS_URL: redis://:healthcare_redis_2024@redis:6379
    ports:
      - "8000:8000"
    depends_on:
      - mongodb
      - redis

  frontend:
    build: ./frontend
    environment:
      REACT_APP_API_URL: http://localhost:8000
      REACT_APP_SOCKET_URL: http://localhost:8000
    ports:
      - "3000:3000"
    depends_on:
      - backend

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - frontend
      - backend

volumes:
  mongodb_data:
  redis_data:
```

### Production Deployment

#### Environment Setup
1. **Server Requirements**
   - Ubuntu 20.04+ or CentOS 8+
   - 4GB RAM minimum
   - 50GB storage
   - SSL certificate

2. **Security Configuration**
   - Firewall configuration
   - SSL/TLS setup
   - Security headers
   - Rate limiting

3. **Monitoring Setup**
   - Prometheus metrics
   - Grafana dashboards
   - Log aggregation
   - Health checks

## Troubleshooting

### Common Issues

#### CORS Errors
**Problem:** Cross-origin requests blocked
**Solution:** 
- Check CORS configuration in backend
- Verify frontend URL in environment variables
- Ensure proxy configuration is correct

#### WebSocket Connection Issues
**Problem:** Socket.IO connection failures
**Solution:**
- Check WebSocket proxy configuration
- Verify Socket.IO CORS settings
- Ensure backend is running on correct port

#### Authentication Issues
**Problem:** Login failures or token errors
**Solution:**
- Verify JWT secret configuration
- Check user credentials
- Ensure token expiration settings

#### Database Connection Issues
**Problem:** MongoDB connection failures
**Solution:**
- Verify MongoDB URI configuration
- Check network connectivity
- Ensure authentication credentials

### Debug Mode

#### Backend Debug
```bash
# Enable debug logging
export LOG_LEVEL=debug
npm run dev

# Check logs
tail -f backend/logs/combined.log
```

#### Frontend Debug
```bash
# Enable React debug mode
REACT_APP_DEBUG=true npm start

# Check browser console for errors
```

### Performance Issues

#### High Memory Usage
- Check for memory leaks in Node.js
- Monitor MongoDB query performance
- Optimize React component rendering

#### Slow Response Times
- Check database query optimization
- Monitor network latency
- Review API endpoint performance

## Development Guide

### Code Structure

```
healthcare-cybersecurity/
├── backend/
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # Data models
│   │   └── data/            # Static data
│   ├── logs/                # Application logs
│   └── models/              # AI models
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── contexts/        # React contexts
│   │   ├── types/           # TypeScript types
│   │   └── config/          # Configuration
│   └── public/              # Static assets
├── monitoring/              # Monitoring configuration
├── nginx/                   # Nginx configuration
└── docs/                    # Documentation
```

### Development Workflow

1. **Feature Development**
   ```bash
   # Create feature branch
   git checkout -b feature/new-feature
   
   # Make changes
   # Test locally
   # Create pull request
   ```

2. **Testing**
   ```bash
   # Run backend tests
   cd backend && npm test
   
   # Run frontend tests
   cd frontend && npm test
   
   # Run integration tests
   npm run test:integration
   ```

3. **Code Quality**
   ```bash
   # Lint backend code
   cd backend && npm run lint
   
   # Lint frontend code
   cd frontend && npm run lint
   
   # Type checking
   cd frontend && npm run type-check
   ```

### API Development

#### Adding New Endpoints
1. Create route file in `backend/src/routes/`
2. Add middleware for authentication if needed
3. Implement business logic in services
4. Add validation and error handling
5. Update API documentation

#### Example Route
```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

router.get('/example', authenticateToken, async (req, res) => {
  try {
    // Implementation
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### Frontend Development

#### Adding New Components
1. Create component file in `frontend/src/components/`
2. Add TypeScript interfaces
3. Implement component logic
4. Add to routing if needed
5. Update documentation

#### Example Component
```typescript
import React from 'react';
import { Box, Typography } from '@mui/material';

interface ExampleComponentProps {
  title: string;
  data: any[];
}

export const ExampleComponent: React.FC<ExampleComponentProps> = ({ title, data }) => {
  return (
    <Box>
      <Typography variant="h6">{title}</Typography>
      {/* Component implementation */}
    </Box>
  );
};
```

### Database Schema

#### User Model
```javascript
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ['admin', 'analyst', 'viewer'], default: 'viewer' },
  department: { type: String, required: true },
  permissions: [String],
  isActive: { type: Boolean, default: true },
  lastLogin: Date,
  sessionTokens: [{
    token: String,
    createdAt: Date,
    expiresAt: Date,
    deviceInfo: {
      userAgent: String,
      ipAddress: String,
      deviceType: String
    }
  }]
});
```

#### Alert Model
```javascript
const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
  status: { type: String, enum: ['new', 'acknowledged', 'resolved'], default: 'new' },
  category: { type: String, required: true },
  source: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: [{
    content: String,
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now }
  }]
});
```

### Security Best Practices

#### Code Security
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Secure authentication

#### Infrastructure Security
- Network segmentation
- Access control
- Encryption at rest and in transit
- Regular security updates
- Vulnerability scanning

#### Operational Security
- Log monitoring
- Incident response
- Backup and recovery
- Change management
- Security training

---

## Conclusion

This Healthcare AI Cybersecurity System provides a comprehensive security solution for healthcare environments, combining advanced AI/ML capabilities with robust security features and compliance monitoring. The system is designed to be scalable, secure, and maintainable, with a focus on protecting sensitive healthcare data and ensuring regulatory compliance.

For additional support or questions, please refer to the project repository or contact the development team. 