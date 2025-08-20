#!/bin/bash

# Healthcare Cybersecurity System Setup Script
# This script sets up the complete system with all necessary configurations

set -e

echo "🏥 Healthcare Cybersecurity System Setup"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}$1${NC}"
}

# Check if Docker is installed
check_docker() {
    print_status "Checking Docker installation..."
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_status "Docker and Docker Compose are installed."
}

# Check if Node.js is installed (for development)
check_nodejs() {
    print_status "Checking Node.js installation..."
    if ! command -v node &> /dev/null; then
        print_warning "Node.js is not installed. This is only needed for development."
    else
        print_status "Node.js is installed."
    fi
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    mkdir -p backend/logs
    mkdir -p backend/models
    mkdir -p frontend/logs
    mkdir -p nginx/ssl
    mkdir -p monitoring/grafana/dashboards
    mkdir -p monitoring/grafana/datasources
    mkdir -p docs
    
    print_status "Directories created successfully."
}

# Create environment files
create_env_files() {
    print_status "Creating environment configuration files..."
    
    # Backend .env
    cat > backend/.env << EOF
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

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Monitoring Configuration
PROMETHEUS_PORT=9090
GRAFANA_PORT=3001
EOF

    # Frontend .env
    cat > frontend/.env << EOF
REACT_APP_API_URL=http://localhost:8000
REACT_APP_SOCKET_URL=http://localhost:8000
REACT_APP_ENVIRONMENT=development
REACT_APP_VERSION=1.0.0
EOF

    print_status "Environment files created successfully."
}

# Create initial admin user script
create_admin_script() {
    print_status "Creating admin user initialization script..."
    
    cat > backend/scripts/init-admin.js << 'EOF'
const mongoose = require('mongoose');
const User = require('../src/models/User');
require('dotenv').config();

async function createAdminUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare-cybersecurity');
        
        // Check if admin user already exists
        const existingAdmin = await User.findOne({ username: 'admin' });
        if (existingAdmin) {
            console.log('Admin user already exists.');
            return;
        }
        
        // Create admin user
        const adminUser = new User({
            username: 'admin',
            email: 'admin@healthcare-cybersecurity.com',
            password: 'Admin@2024!', // Change this in production
            firstName: 'System',
            lastName: 'Administrator',
            role: 'admin',
            department: 'IT',
            permissions: User.getDefaultPermissions('admin'),
            isActive: true
        });
        
        await adminUser.save();
        console.log('Admin user created successfully.');
        console.log('Username: admin');
        console.log('Password: Admin@2024!');
        console.log('⚠️  IMPORTANT: Change the password after first login!');
        
    } catch (error) {
        console.error('Error creating admin user:', error);
    } finally {
        await mongoose.disconnect();
    }
}

createAdminUser();
EOF

    print_status "Admin user script created successfully."
}

# Create monitoring configuration
create_monitoring_config() {
    print_status "Creating monitoring configuration..."
    
    # Prometheus configuration
    cat > monitoring/prometheus.yml << EOF
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  # - "first_rules.yml"
  # - "second_rules.yml"

scrape_configs:
  - job_name: 'healthcare-cybersecurity-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'healthcare-cybersecurity-frontend'
    static_configs:
      - targets: ['frontend:3000']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'mongodb'
    static_configs:
      - targets: ['mongodb:27017']
    scrape_interval: 30s

  - job_name: 'redis'
    static_configs:
      - targets: ['redis:6379']
    scrape_interval: 30s
EOF

    # Grafana datasource configuration
    cat > monitoring/grafana/datasources/prometheus.yml << EOF
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
EOF

    print_status "Monitoring configuration created successfully."
}

# Create nginx configuration
create_nginx_config() {
    print_status "Creating nginx configuration..."
    
    cat > nginx/nginx.conf << EOF
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:8000;
    }
    
    upstream frontend {
        server frontend:3000;
    }
    
    # Rate limiting
    limit_req_zone \$binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone \$binary_remote_addr zone=login:10m rate=5r/m;
    
    server {
        listen 80;
        server_name localhost;
        
        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;
        add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
        
        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
        }
        
        # Backend API
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
        }
        
        # Login rate limiting
        location /api/auth/login {
            limit_req zone=login burst=5 nodelay;
            proxy_pass http://backend;
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
        }
        
        # Health check
        location /health {
            proxy_pass http://backend;
            access_log off;
        }
    }
}
EOF

    print_status "Nginx configuration created successfully."
}

# Create development setup script
create_dev_setup() {
    print_status "Creating development setup script..."
    
    cat > dev-setup.sh << 'EOF'
#!/bin/bash

echo "🔧 Setting up development environment..."

# Install backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

# Install frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Start development services
echo "Starting development services..."
    docker compose up -d mongodb redis

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 10

# Create admin user
echo "Creating admin user..."
cd backend
node scripts/init-admin.js
cd ..

echo "✅ Development environment setup complete!"
echo "📝 Default admin credentials:"
echo "   Username: admin"
echo "   Password: Admin@2024!"
echo ""
echo "🚀 Start the development servers:"
echo "   Backend: cd backend && npm run dev"
echo "   Frontend: cd frontend && npm start"
EOF

    chmod +x dev-setup.sh
    print_status "Development setup script created successfully."
}

# Create production deployment script
create_production_script() {
    print_status "Creating production deployment script..."
    
    cat > deploy.sh << 'EOF'
#!/bin/bash

echo "🚀 Deploying Healthcare Cybersecurity System to Production..."

# Build and start all services
docker compose -f docker-compose.yml up -d --build

# Wait for services to be ready
echo "Waiting for services to be ready..."
sleep 30

# Create admin user
echo "Creating admin user..."
docker compose exec backend node scripts/init-admin.js

echo "✅ Production deployment complete!"
echo ""
echo "📊 Access URLs:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:8000"
echo "   Grafana: http://localhost:3001"
echo "   Kibana: http://localhost:5601"
echo ""
echo "🔐 Default admin credentials:"
echo "   Username: admin"
echo "   Password: Admin@2024!"
echo ""
echo "⚠️  IMPORTANT: Change default passwords in production!"
EOF

    chmod +x deploy.sh
    print_status "Production deployment script created successfully."
}

# Create documentation
create_documentation() {
    print_status "Creating documentation..."
    
    cat > docs/QUICK_START.md << 'EOF'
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
EOF

    print_status "Documentation created successfully."
}

# Main setup function
main() {
    print_header "Starting Healthcare Cybersecurity System Setup"
    
    check_docker
    check_nodejs
    create_directories
    create_env_files
    create_admin_script
    create_monitoring_config
    create_nginx_config
    create_dev_setup
    create_production_script
    create_documentation
    
    print_header "Setup Complete!"
    echo ""
    print_status "Next steps:"
    echo "1. Review and customize the configuration files"
    echo "2. Run './deploy.sh' to start the production system"
    echo "3. Or run './dev-setup.sh' for development setup"
    echo ""
    print_warning "Remember to change default passwords in production!"
    echo ""
    print_status "For more information, see docs/QUICK_START.md"
}

# Run main function
main "$@" 