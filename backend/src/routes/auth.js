const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, requireRole, logUserAction } = require('../middleware/auth');
const winston = require('winston');

const router = express.Router();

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

// Mock authentication for demo purposes
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Mock credentials for demo
    if (username === 'admin' && password === 'Admin@2024!') {
      const mockUser = {
        id: '1',
        username: 'admin',
        email: 'admin@healthcare.com',
        firstName: 'System',
        lastName: 'Administrator',
        role: 'admin',
        department: 'IT',
        permissions: ['read', 'write', 'admin']
      };

      // Generate mock JWT token
      const token = jwt.sign(
        { userId: mockUser.id, role: mockUser.role },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      logger.info('Mock login successful', {
        username: username,
        ipAddress: req.ip
      });

      res.json({
        message: 'Login successful',
        user: mockUser,
        token: token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      });
    } else {
      logger.warn('Mock login failed', {
        username: username,
        ipAddress: req.ip
      });

      res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
  } catch (error) {
    logger.error('Mock login error', { error: error.message });
    res.status(500).json({
      error: 'Authentication error',
      code: 'AUTH_ERROR'
    });
  }
});

// Mock token validation endpoint
router.get('/validate', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: 'Access token required',
        code: 'TOKEN_MISSING'
      });
    }

    // Verify mock token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    const mockUser = {
      id: '1',
      username: 'admin',
      email: 'admin@healthcare.com',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      department: 'IT',
      permissions: ['read', 'write', 'admin']
    };

    res.json({
      valid: true,
      user: mockUser
    });
  } catch (error) {
    res.status(401).json({
      error: 'Invalid token',
      code: 'INVALID_TOKEN'
    });
  }
});

// Validation middleware
const validateLogin = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
];

const validateRegister = [
  body('username').trim().isLength({ min: 3, max: 50 }).withMessage('Username must be between 3 and 50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Must be a valid email address'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().isLength({ min: 1, max: 50 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1, max: 50 }).withMessage('Last name is required'),
  body('department').isIn(['IT', 'Security', 'Compliance', 'Operations', 'Management']).withMessage('Invalid department'),
  body('role').optional().isIn(['admin', 'analyst', 'viewer']).withMessage('Invalid role')
];

const validatePasswordReset = [
  body('email').isEmail().normalizeEmail().withMessage('Must be a valid email address')
];

const validatePasswordChange = [
  body('currentPassword').isLength({ min: 8 }).withMessage('Current password must be at least 8 characters'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
];

// Helper function to generate JWT token
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '24h' }
  );
};

// Helper function to create session token
const createSessionToken = (user, deviceInfo = {}) => {
  const token = generateToken(user._id, user.role);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  const sessionToken = {
    token,
    createdAt: new Date(),
    expiresAt,
    deviceInfo: {
      userAgent: deviceInfo.userAgent || 'Unknown',
      ipAddress: deviceInfo.ipAddress || 'Unknown',
      deviceType: deviceInfo.deviceType || 'Unknown'
    }
  };

  return sessionToken;
};

// POST /api/auth/login
router.post('/login', validateLogin, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { username, password } = req.body;

    // Find user by username or email
    const user = await User.findOne({
      $or: [
        { username: username.toLowerCase() },
        { email: username.toLowerCase() }
      ]
    });

    if (!user) {
      logger.warn('Login attempt with invalid username', {
        username: username,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      logger.warn('Login attempt on locked account', {
        userId: user._id,
        username: user.username,
        ipAddress: req.ip
      });

      return res.status(401).json({
        error: 'Account is temporarily locked due to multiple failed login attempts',
        code: 'ACCOUNT_LOCKED',
        lockUntil: user.lockUntil
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      // Increment login attempts
      await user.incLoginAttempts();

      logger.warn('Failed login attempt', {
        userId: user._id,
        username: user.username,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      await user.resetLoginAttempts();
    }

    // Update last login
    user.lastLogin = new Date();

    // Create session token
    const sessionToken = createSessionToken(user, {
      userAgent: req.get('User-Agent'),
      ipAddress: req.ip,
      deviceType: req.get('User-Agent')?.includes('Mobile') ? 'mobile' : 'desktop'
    });

    // Add session token to user
    user.sessionTokens.push(sessionToken);

    // Keep only last 5 session tokens
    if (user.sessionTokens.length > 5) {
      user.sessionTokens = user.sessionTokens.slice(-5);
    }

    await user.save();

    // Log successful login
    logger.info('User logged in successfully', {
      userId: user._id,
      username: user.username,
      role: user.role,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Add audit log
    await user.addAuditLog('login', {
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      message: 'Login successful',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
        permissions: user.permissions,
        lastLogin: user.lastLogin
      },
      token: sessionToken.token,
      expiresAt: sessionToken.expiresAt
    });

  } catch (error) {
    logger.error('Login error', {
      error: error.message,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.status(500).json({
      error: 'Internal server error',
      code: 'LOGIN_ERROR'
    });
  }
});

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const token = req.token;

    // Remove the current session token
    user.sessionTokens = user.sessionTokens.filter(session => 
      session.token !== token
    );

    await user.save();

    // Add audit log
    await user.addAuditLog('logout', {
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    logger.info('User logged out', {
      userId: user._id,
      username: user.username,
      ipAddress: req.ip
    });

    res.json({
      message: 'Logout successful'
    });

  } catch (error) {
    logger.error('Logout error', {
      error: error.message,
      userId: req.user?._id
    });

    res.status(500).json({
      error: 'Internal server error',
      code: 'LOGOUT_ERROR'
    });
  }
});

// POST /api/auth/register (Admin only)
router.post('/register', 
  authenticateToken, 
  requireRole('admin'),
  validateRegister,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const {
        username,
        email,
        password,
        firstName,
        lastName,
        department,
        role = 'viewer'
      } = req.body;

      // Check if username or email already exists
      const existingUser = await User.findOne({
        $or: [
          { username: username.toLowerCase() },
          { email: email.toLowerCase() }
        ]
      });

      if (existingUser) {
        return res.status(400).json({
          error: 'Username or email already exists',
          code: 'USER_EXISTS'
        });
      }

      // Create new user
      const newUser = new User({
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        password,
        firstName,
        lastName,
        department,
        role,
        permissions: User.getDefaultPermissions(role)
      });

      await newUser.save();

      // Add audit log for the creating admin
      await req.user.addAuditLog('user_created', {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        data: {
          createdUserId: newUser._id,
          createdUsername: newUser.username,
          createdRole: newUser.role
        }
      });

      logger.info('New user registered', {
        createdBy: req.user._id,
        newUserId: newUser._id,
        newUsername: newUser.username,
        newRole: newUser.role,
        ipAddress: req.ip
      });

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: newUser._id,
          username: newUser.username,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          role: newUser.role,
          department: newUser.department
        }
      });

    } catch (error) {
      logger.error('User registration error', {
        error: error.message,
        createdBy: req.user?._id,
        ipAddress: req.ip
      });

      res.status(500).json({
        error: 'Internal server error',
        code: 'REGISTRATION_ERROR'
      });
    }
  }
);

// POST /api/auth/refresh
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const oldToken = req.token;

    // Remove old token
    user.sessionTokens = user.sessionTokens.filter(session => 
      session.token !== oldToken
    );

    // Create new session token
    const newSessionToken = createSessionToken(user, {
      userAgent: req.get('User-Agent'),
      ipAddress: req.ip
    });

    user.sessionTokens.push(newSessionToken);
    await user.save();

    // Add audit log
    await user.addAuditLog('token_refreshed', {
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    res.json({
      message: 'Token refreshed successfully',
      token: newSessionToken.token,
      expiresAt: newSessionToken.expiresAt
    });

  } catch (error) {
    logger.error('Token refresh error', {
      error: error.message,
      userId: req.user?._id
    });

    res.status(500).json({
      error: 'Internal server error',
      code: 'REFRESH_ERROR'
    });
  }
});

// POST /api/auth/change-password
router.post('/change-password',
  authenticateToken,
  validatePasswordChange,
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const { currentPassword, newPassword } = req.body;
      const user = req.user;

      // Verify current password
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);

      if (!isCurrentPasswordValid) {
        return res.status(400).json({
          error: 'Current password is incorrect',
          code: 'INVALID_CURRENT_PASSWORD'
        });
      }

      // Update password
      user.password = newPassword;
      user.passwordChangedAt = new Date();

      // Clear all session tokens to force re-login
      user.sessionTokens = [];

      await user.save();

      // Add audit log
      await user.addAuditLog('password_changed', {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      logger.info('Password changed', {
        userId: user._id,
        username: user.username,
        ipAddress: req.ip
      });

      res.json({
        message: 'Password changed successfully. Please log in again.'
      });

    } catch (error) {
      logger.error('Password change error', {
        error: error.message,
        userId: req.user?._id
      });

      res.status(500).json({
        error: 'Internal server error',
        code: 'PASSWORD_CHANGE_ERROR'
      });
    }
  }
);

// POST /api/auth/forgot-password
router.post('/forgot-password', validatePasswordReset, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({
        message: 'If an account with this email exists, a password reset link has been sent.'
      });
    }

    // Generate password reset token
    const resetToken = require('crypto').randomBytes(32).toString('hex');
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.save();

    // TODO: Send email with reset link
    // For now, just log the token
    logger.info('Password reset requested', {
      userId: user._id,
      email: user.email,
      resetToken: resetToken,
      ipAddress: req.ip
    });

    res.json({
      message: 'If an account with this email exists, a password reset link has been sent.'
    });

  } catch (error) {
    logger.error('Forgot password error', {
      error: error.message,
      email: req.body.email,
      ipAddress: req.ip
    });

    res.status(500).json({
      error: 'Internal server error',
      code: 'FORGOT_PASSWORD_ERROR'
    });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
        permissions: user.permissions,
        lastLogin: user.lastLogin,
        isActive: user.isActive,
        twoFactorEnabled: user.twoFactorEnabled
      }
    });

  } catch (error) {
    logger.error('Profile retrieval error', {
      error: error.message,
      userId: req.user?._id
    });

    res.status(500).json({
      error: 'Internal server error',
      code: 'PROFILE_ERROR'
    });
  }
});

// PUT /api/auth/profile
router.put('/profile',
  authenticateToken,
  [
    body('firstName').optional().trim().isLength({ min: 1, max: 50 }),
    body('lastName').optional().trim().isLength({ min: 1, max: 50 }),
    body('email').optional().isEmail().normalizeEmail()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const user = req.user;
      const { firstName, lastName, email } = req.body;

      // Check if email is being changed and if it's already taken
      if (email && email !== user.email) {
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
          return res.status(400).json({
            error: 'Email already exists',
            code: 'EMAIL_EXISTS'
          });
        }
        user.email = email.toLowerCase();
      }

      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;

      await user.save();

      // Add audit log
      await user.addAuditLog('profile_updated', {
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        data: { updatedFields: Object.keys(req.body) }
      });

      res.json({
        message: 'Profile updated successfully',
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          department: user.department
        }
      });

    } catch (error) {
      logger.error('Profile update error', {
        error: error.message,
        userId: req.user?._id
      });

      res.status(500).json({
        error: 'Internal server error',
        code: 'PROFILE_UPDATE_ERROR'
      });
    }
  }
);

module.exports = router; 