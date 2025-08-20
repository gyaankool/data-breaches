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
