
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
module.exports = router;