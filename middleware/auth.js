const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Please provide a valid authentication token.'
      });
    }

    const encryptedToken = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify and decrypt token
    const decoded = verifyToken(encryptedToken);
    
    // Get user from database
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token is invalid.'
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Authentication failed. Invalid or expired token.'
    });
  }
};

// Authorization middleware - Admin only
const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  next();
};

// Authorization middleware - Member only
const authorizeMember = (req, res, next) => {
  if (req.user.role !== 'Member') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Member privileges required.'
    });
  }
  next();
};

module.exports = {
  authenticate,
  authorizeAdmin,
  authorizeMember
};

