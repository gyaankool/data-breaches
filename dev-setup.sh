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
