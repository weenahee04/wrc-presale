const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'wrc-super-secret-key-change-in-prod';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.error("Token verification failed:", err.message);
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    // Add user info to request
    req.user = user;
    next();
  });
};

module.exports = { authenticateToken, JWT_SECRET };