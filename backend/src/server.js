const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const http = require('http');
const socketIo = require('socket.io');
const winston = require('winston');
require('dotenv').config();

// Import routes and middleware
const authRoutes = require('./routes/auth');
const networkRoutes = require('./routes/network');
const threatRoutes = require('./routes/threats');
const alertRoutes = require('./routes/alerts');
const analyticsRoutes = require('./routes/analytics');
const complianceRoutes = require('./routes/compliance');
const deviceRoutes = require('./routes/devices');
const incidentRoutes = require('./routes/incidents');
const scenarioRoutes = require('./routes/scenarios');

// Import middleware
const { authenticateToken } = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/logger');

// Import services
const NetworkMonitorService = require('./services/networkMonitor');
const ThreatDetectionService = require('./services/threatDetection');
const AlertService = require('./services/alertService');

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:8000', process.env.FRONTEND_URL].filter(Boolean),
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Redis disabled for local development - using memory sessions
console.log('Using memory-based sessions for local development');

// Configure logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'healthcare-cybersecurity' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// Rate limiting (excluding auth routes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all API routes except auth
app.use('/api/network', limiter);
app.use('/api/threats', limiter);
app.use('/api/alerts', limiter);
app.use('/api/analytics', limiter);
app.use('/api/compliance', limiter);
app.use('/api/devices', limiter);
app.use('/api/incidents', limiter);
app.use('/api/scenarios', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:8000', process.env.FRONTEND_URL].filter(Boolean),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Origin', 'Accept']
}));

// Session configuration (using memory store for local development)
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Request logging middleware
app.use(requestLogger);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/network', networkRoutes);
app.use('/api/threats', authenticateToken, threatRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/compliance', authenticateToken, complianceRoutes);
app.use('/api/devices', authenticateToken, deviceRoutes);
app.use('/api/incidents', authenticateToken, incidentRoutes);
app.use('/api/scenarios', scenarioRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('join-dashboard', (data) => {
    socket.join('dashboard');
    logger.info(`Client ${socket.id} joined dashboard`);
  });

  socket.on('join-alerts', (data) => {
    socket.join('alerts');
    logger.info(`Client ${socket.id} joined alerts room`);
  });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

// Database connection (disabled for local development)
console.log('MongoDB connection disabled for local development - using mock data');
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthcare-cybersecurity', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// })
// .then(() => {
//   logger.info('Connected to MongoDB');
// })
// .catch((err) => {
//   logger.error('MongoDB connection error:', err);
// });

// Initialize services
const networkMonitor = new NetworkMonitorService(io);
const threatDetection = new ThreatDetectionService(io);
const alertService = new AlertService(io);

// Start services
networkMonitor.start();
threatDetection.start();
alertService.start();

// Make services available to routes
app.set('networkMonitor', networkMonitor);
app.set('threatDetection', threatDetection);
app.set('alertService', alertService);
app.set('io', io);

// Start server
const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
  logger.info(`Healthcare Cybersecurity Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

module.exports = { app, server, io }; 