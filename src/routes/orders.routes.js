const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');
const { verifyToken, isCustomer, isAdmin } = require('../middleware/auth.middleware');

// Customer Routes
router.post('/checkout', [verifyToken, isCustomer], ordersController.checkout);
router.get('/my-orders', [verifyToken, isCustomer], ordersController.getCustomerOrders);

// Admin Routes
router.post('/confirm/:orderId', [verifyToken, isAdmin], ordersController.confirmReplenishment);
router.get('/replenishments', [verifyToken, isAdmin], ordersController.getReplenishmentOrders);

module.exports = router;
