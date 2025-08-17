const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Temporary fix: Set default JWT_SECRET if not in environment
const JWT_SECRET = process.env.JWT_SECRET || 'temporary-jwt-secret-for-development-only';

const protect = async (req, res, next) => {
  let token;

  console.log('🔐 Auth middleware - Request headers:', req.headers);
  console.log('🔐 Auth middleware - Authorization header:', req.headers.authorization);

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];
      console.log('🔐 Auth middleware - Token extracted:', token ? `${token.substring(0, 20)}...` : 'null');

      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET);
      console.log('🔐 Auth middleware - Token decoded:', decoded);

      // Check if token has required fields
      if (!decoded.id || !decoded.role) {
        console.log('❌ Auth middleware - Token missing required fields:', decoded);
        return res.status(401).json({
          success: false,
          error: 'Invalid token format'
        });
      }

      // Get user from the token (we already have role from token)
      const [rows] = await pool.execute(
        'SELECT id, name, email, role FROM users WHERE id = ?',
        [decoded.id]
      );

      if (rows.length === 0) {
        console.log('❌ Auth middleware - User not found in database for ID:', decoded.id);
        return res.status(401).json({
          success: false,
          error: 'Not authorized to access this route'
        });
      }

      // Use role from token for consistency
      req.user = {
        ...rows[0],
        role: decoded.role
      };
      console.log('✅ Auth middleware - User authenticated:', req.user);
      next();
    } catch (error) {
      console.error('❌ Auth middleware - Token verification error:', error);
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this route'
      });
    }
  } else {
    console.log('❌ Auth middleware - No authorization header or invalid format');
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route'
    });
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };




