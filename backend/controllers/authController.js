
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
};