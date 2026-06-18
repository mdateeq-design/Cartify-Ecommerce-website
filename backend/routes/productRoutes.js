
const router = require('express').Router(); const db = require('../config/db');
router.get('/', async (req, res) => { const [p] = await db.query('SELECT * FROM Products'); res.json(p); });
router.get('/:id', async (req, res) => { const [p] = await db.query('SELECT * FROM Products WHERE id=?', [req.params.id]); res.json(p[0]); });
router.put('/:id', async (req, res) => { res.json({message: 'ok'}); });
module.exports = router;