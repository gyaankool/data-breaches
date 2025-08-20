# Healthcare Cybersecurity System - Quick Start Guide

## Prerequisites
- Docker and Docker Compose installed
- At least 4GB RAM available
- Ports 80, 3000, 8000, 3001, 5601 available

## Quick Start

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
   - Frontend Dashboard: http://localhost
   - Default Admin: admin / Admin@2024!

## Development Setup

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

## System Architecture

- **Frontend**: React with Material-UI
- **Backend**: Node.js with Express
- **AI Engine**: Python with TensorFlow/Scikit-learn
- **Database**: MongoDB
- **Cache**: Redis
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

## Security Features

- JWT Authentication
- Role-based Access Control
- Rate Limiting
- Input Validation
- SQL Injection Protection
- XSS Protection
- CORS Configuration
- Security Headers

## Compliance Features

- HIPAA Compliance Monitoring
- GDPR Compliance Tracking
- Audit Logging
- Data Encryption
- Access Control
- Incident Response

## AI/ML Features

- Anomaly Detection
- Ransomware Detection
- Network Traffic Analysis
- Behavioral Analytics
- Predictive Modeling
- Real-time Threat Detection
