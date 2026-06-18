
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
module.exports = router;