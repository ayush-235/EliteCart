import jwt from 'jsonwebtoken';

const JWT_SECRET = 'elitecart_jwt_secret_2024';

export function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export function sellerAuth(req, res, next) {
  auth(req, res, () => {
    if (req.user.role !== 'seller') {
      return res.status(403).json({ message: 'Access denied. Seller account required.' });
    }
    next();
  });
}

export { JWT_SECRET };
