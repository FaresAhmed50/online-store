const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { verifyToken, isCustomer } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.use(isCustomer);

router.post('/add', cartController.addToCart);
router.get('/', cartController.getCart);
router.delete('/remove/:isbn', cartController.removeFromCart);

module.exports = router;
