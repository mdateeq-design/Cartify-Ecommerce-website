
const jwt = require('jsonwebtoken');
exports.protect = (req, res, next) => {
    let token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Not authorized' });
    try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); } 
    catch (err) { res.status(401).json({ message: 'Token failed' }); }
};
exports.admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') next();
    else res.status(403).json({ message: 'Admin only' });
};