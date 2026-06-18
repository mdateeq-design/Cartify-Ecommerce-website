const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Define dirs
const frontendDir = path.join(__dirname, 'frontend');
const backendDir = path.join(__dirname, 'backend');

// Ensure dirs exist
if (!fs.existsSync(frontendDir)) fs.mkdirSync(frontendDir, { recursive: true });
if (!fs.existsSync(backendDir)) fs.mkdirSync(backendDir, { recursive: true });

// --- BACKEND RECREATION ---
const backendDirs = ['controllers', 'routes', 'middleware', 'config', 'seed', 'uploads'];
backendDirs.forEach(d => fs.mkdirSync(path.join(backendDir, d), { recursive: true }));

fs.writeFileSync(path.join(backendDir, 'package.json'), JSON.stringify({
  name: "cartify-server",
  version: "1.0.0",
  main: "server.js",
  scripts: { "start": "node server.js", "seed": "node seed/seed.js" },
  dependencies: {
    "bcrypt": "^5.1.1", "cors": "^2.8.5", "dotenv": "^16.3.1",
    "express": "^4.18.2", "jsonwebtoken": "^9.0.2", "mysql2": "^3.6.1", "multer": "^1.4.5-lts.1"
  }
}, null, 2));

fs.writeFileSync(path.join(backendDir, '.env'), 'PORT=5002\nDB_HOST=localhost\nDB_USER=root\nDB_PASSWORD=\nDB_NAME=cartify\nJWT_SECRET=supersecretcartifykey\n');
fs.writeFileSync(path.join(backendDir, 'config', 'db.js'), `
const mysql = require('mysql2');
const pool = mysql.createPool({ host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });
module.exports = pool.promise();`);

fs.writeFileSync(path.join(backendDir, 'server.js'), `
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/wishlist', require('./routes/wishlistRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.listen(process.env.PORT || 5002, () => console.log('Server running on 5002'));`);

fs.writeFileSync(path.join(backendDir, 'middleware', 'auth.js'), `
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
};`);

fs.writeFileSync(path.join(backendDir, 'routes', 'authRoutes.js'), `
const router = require('express').Router();
const { register, login, profile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
router.post('/register', register); router.post('/login', login); router.get('/profile', protect, profile);
module.exports = router;`);

fs.writeFileSync(path.join(backendDir, 'controllers', 'authController.js'), `
const db = require('../config/db'); const bcrypt = require('bcrypt'); const jwt = require('jsonwebtoken');
exports.register = async (req, res) => {
    const { name, email, password } = req.body;
    const [ext] = await db.query('SELECT id FROM Users WHERE email=?', [email]);
    if (ext.length) return res.status(400).json({message: 'Exists'});
    const hash = await bcrypt.hash(password, 10);
    const [r] = await db.query('INSERT INTO Users (name,email,password) VALUES (?,?,?)', [name,email,hash]);
    res.json({id: r.insertId});
};
exports.login = async (req, res) => {
    const { email, password } = req.body;
    const [u] = await db.query('SELECT * FROM Users WHERE email=?', [email]);
    if (!u.length || !(await bcrypt.compare(password, u[0].password))) return res.status(400).json({message: 'Invalid'});
    const token = jwt.sign({id: u[0].id, role: u[0].role}, process.env.JWT_SECRET);
    res.json({token, user: {id:u[0].id, name:u[0].name, email:u[0].email, role:u[0].role}});
};
exports.profile = async (req, res) => {
    const [u] = await db.query('SELECT id,name,email,role FROM Users WHERE id=?', [req.user.id]);
    res.json(u[0]);
};`);

fs.writeFileSync(path.join(backendDir, 'routes', 'productRoutes.js'), `
const router = require('express').Router(); const db = require('../config/db');
router.get('/', async (req, res) => { const [p] = await db.query('SELECT * FROM Products'); res.json(p); });
router.get('/:id', async (req, res) => { const [p] = await db.query('SELECT * FROM Products WHERE id=?', [req.params.id]); res.json(p[0]); });
router.put('/:id', async (req, res) => { res.json({message: 'ok'}); });
module.exports = router;`);

fs.writeFileSync(path.join(backendDir, 'routes', 'cartRoutes.js'), `
const router = require('express').Router(); const db = require('../config/db'); const {protect} = require('../middleware/auth');
router.use(protect);
router.get('/', async (req, res) => {
    const [c] = await db.query('SELECT c.id as cart_id, c.quantity, p.* FROM Cart c JOIN Products p ON c.product_id=p.id WHERE c.user_id=?', [req.user.id]);
    res.json(c);
});
router.post('/', async (req, res) => {
    const [e] = await db.query('SELECT * FROM Cart WHERE user_id=? AND product_id=?', [req.user.id, req.body.product_id]);
    if(e.length) await db.query('UPDATE Cart SET quantity=quantity+? WHERE id=?', [req.body.quantity, e[0].id]);
    else await db.query('INSERT INTO Cart (user_id,product_id,quantity) VALUES (?,?,?)', [req.user.id, req.body.product_id, req.body.quantity]);
    res.json({msg: 'Added'});
});
module.exports = router;`);

fs.writeFileSync(path.join(backendDir, 'routes', 'wishlistRoutes.js'), `
const router = require('express').Router(); const db = require('../config/db'); const {protect} = require('../middleware/auth');
router.use(protect);
router.get('/', async (req, res) => {
    const [w] = await db.query('SELECT w.id as wishlist_id, p.* FROM Wishlist w JOIN Products p ON w.product_id=p.id WHERE w.user_id=?', [req.user.id]);
    res.json(w);
});
router.post('/', async (req, res) => {
    await db.query('INSERT IGNORE INTO Wishlist (user_id,product_id) VALUES (?,?)', [req.user.id, req.body.product_id]);
    res.json({msg: 'Added'});
});
router.delete('/:id', async (req, res) => {
    await db.query('DELETE FROM Wishlist WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({msg: 'Removed'});
});
module.exports = router;`);

fs.writeFileSync(path.join(backendDir, 'routes', 'orderRoutes.js'), `
const router = require('express').Router(); const db = require('../config/db'); const {protect} = require('../middleware/auth');
router.use(protect);
router.get('/', async (req, res) => {
    let q = req.user.role === 'admin' ? 'SELECT o.*, u.name, u.email FROM Orders o JOIN Users u ON o.user_id=u.id ORDER BY o.created_at DESC' : 'SELECT * FROM Orders WHERE user_id=? ORDER BY created_at DESC';
    const [o] = await db.query(q, [req.user.id]);
    res.json(o);
});
router.post('/', async (req, res) => {
    const { total_amount, shipping_name, shipping_city, items } = req.body;
    const [r] = await db.query('INSERT INTO Orders (user_id,total_amount,shipping_name,shipping_city) VALUES (?,?,?,?)', [req.user.id, total_amount, shipping_name, shipping_city]);
    for (let i of items) await db.query('INSERT INTO OrderItems (order_id,product_id,quantity,price) VALUES (?,?,?,?)', [r.insertId, i.product_id, i.quantity, i.price]);
    await db.query('DELETE FROM Cart WHERE user_id=?', [req.user.id]);
    res.json({msg: 'Ordered'});
});
router.put('/:id', async (req, res) => {
    await db.query('UPDATE Orders SET status=? WHERE id=?', [req.body.status, req.params.id]);
    res.json({msg: 'Updated'});
});
module.exports = router;`);

console.log("Backend written");
