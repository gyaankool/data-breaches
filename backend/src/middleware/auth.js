const jwt = require('jsonwebtoken');
const User = require('../models/User');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/auth.log' }),
    new winston.transports.Console()
  ]
});

// Simplified mock authentication middleware for demo
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Access token required',
        code: 'TOKEN_MISSING'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Mock user for demo
    const mockUser = {
      _id: '1',
      id: '1',
      username: 'admin',
      email: 'admin@healthcare.com',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      department: 'IT',
      permissions: ['read', 'write', 'admin'],
      isActive: true,
      isLocked: false,
      hasPermission: (permission) => true, // Admin has all permissions
      sessionTokens: [{ token, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) }]
    };

    // Add user to request object
    req.user = mockUser;
    req.token = token;

    // Log authentication success
    logger.info('Mock authentication successful', {
      userId: mockUser._id,
      username: mockUser.username,
      role: mockUser.role,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    next();
  } catch (error) {
    logger.error('Mock authentication failed', {
      error: error.message,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token',
        code: 'INVALID_TOKEN'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }

    return res.status(500).json({
      error: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
};

// Middleware to check specific permissions
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!req.user.hasPermission(permission)) {
      logger.warn('Permission denied', {
        userId: req.user._id,
        username: req.user.username,
        requiredPermission: permission,
        userPermissions: req.user.permissions,
        ipAddress: req.ip,
        path: req.path,
        method: req.method
      });

      return res.status(403).json({
        error: 'Insufficient permissions',
        code: 'PERMISSION_DENIED',
        requiredPermission: permission
      });
    }

    next();
  };
};

// Middleware to check role
const requireRole = (roles) => {
  const roleArray = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!roleArray.includes(req.user.role)) {
      logger.warn('Role access denied', {
        userId: req.user._id,
        username: req.user.username,
        userRole: req.user.role,
        requiredRoles: roleArray,
        ipAddress: req.ip,
        path: req.path,
        method: req.method
      });

      return res.status(403).json({
        error: 'Insufficient role privileges',
        code: 'ROLE_DENIED',
        requiredRoles: roleArray,
        userRole: req.user.role
      });
    }

    next();
  };
};

// Middleware to rate limit by user
const rateLimitByUser = (windowMs = 15 * 60 * 1000, max = 100) => {
  const userRequests = new Map();

  return (req, res, next) => {
    if (!req.user) {
      return next();
    }

    const userId = req.user._id.toString();
    const now = Date.now();
    const userData = userRequests.get(userId) || { count: 0, resetTime: now + windowMs };

    if (now > userData.resetTime) {
      userData.count = 1;
      userData.resetTime = now + windowMs;
    } else {
      userData.count++;
    }

    userRequests.set(userId, userData);

    if (userData.count > max) {
      logger.warn('Rate limit exceeded by user', {
        userId: req.user._id,
        username: req.user.username,
        requestCount: userData.count,
        limit: max,
        ipAddress: req.ip
      });

      return res.status(429).json({
        error: 'Rate limit exceeded',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((userData.resetTime - now) / 1000)
      });
    }

    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': max,
      'X-RateLimit-Remaining': max - userData.count,
      'X-RateLimit-Reset': userData.resetTime
    });

    next();
  };
};

// Middleware to log user actions
const logUserAction = (action) => {
  return async (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log the action after response is sent
      if (req.user) {
        req.user.addAuditLog(action, {
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          data: {
            path: req.path,
            method: req.method,
            statusCode: res.statusCode,
            responseSize: data ? data.length : 0
          }
        }).catch(err => {
          logger.error('Failed to log user action', {
            error: err.message,
            userId: req.user._id,
            action: action
          });
        });
      }
      
      originalSend.call(this, data);
    };

    next();
  };
};

// Middleware to validate session
const validateSession = async (req, res, next) => {
  try {
    if (!req.user || !req.token) {
      return next();
    }

    // Check if session is still valid
    const sessionToken = req.user.sessionTokens.find(session => 
      session.token === req.token && session.expiresAt > new Date()
    );

    if (!sessionToken) {
      // Remove expired token from user's session tokens
      req.user.sessionTokens = req.user.sessionTokens.filter(session => 
        session.token !== req.token
      );
      await req.user.save();

      return res.status(401).json({
        error: 'Session expired',
        code: 'SESSION_EXPIRED'
      });
    }

    // Update session last activity
    sessionToken.lastActivity = new Date();
    await req.user.save();

    next();
  } catch (error) {
    logger.error('Session validation error', {
      error: error.message,
      userId: req.user?._id
    });
    next();
  }
};

// Middleware to check if user can access specific department data
const requireDepartmentAccess = (departmentField = 'department') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    // Admins can access all departments
    if (req.user.role === 'admin') {
      return next();
    }

    const requestedDepartment = req.params[departmentField] || req.body[departmentField];
    
    if (requestedDepartment && req.user.department !== requestedDepartment) {
      logger.warn('Department access denied', {
        userId: req.user._id,
        username: req.user.username,
        userDepartment: req.user.department,
        requestedDepartment: requestedDepartment,
        ipAddress: req.ip
      });

      return res.status(403).json({
        error: 'Access denied to this department',
        code: 'DEPARTMENT_ACCESS_DENIED'
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  requirePermission,
  requireRole,
  rateLimitByUser,
  logUserAction,
  validateSession,
  requireDepartmentAccess
}; 