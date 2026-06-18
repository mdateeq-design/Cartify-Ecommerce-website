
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
module.exports = router;