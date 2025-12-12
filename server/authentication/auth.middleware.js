const jwt = require('jsonwebtoken');
const { verifyToken } = require('./authentication-helper');

function getTokenFromHeader(req) {
  const auth = req.headers['authorization'] || req.headers['Authorization'];
  if (!auth) return null;
  // Expect "Bearer <token>"
  const parts = auth.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') return parts[1];
  return null;
}

// Processes JWT and checks if it is valid and extracts 
// relevant information from it which it attaches to the request.
async function requireAuth(req, res, next) {
  try {
    let token = getTokenFromHeader(req);

    if (!token && req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) return res.status(401).json({ message: 'Authorization token missing' });
    const decoded = verifyToken(token);
    // decoded should have { id, isAdmin }
    req.user = { id: decoded.id, isAdmin: !!decoded.isAdmin };
    next();
  } catch (err) {
    // Clear cookie if token is invalid or expired
    if (req.cookies && req.cookies.token) {
        res.clearCookie('token');
    }
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// middleware that requires admin
function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  if (!req.user.isAdmin) return res.status(403).json({ message: 'Admin access required' });
  next();
}

module.exports = { requireAuth, requireAdmin };
