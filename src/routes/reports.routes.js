const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reports.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.use(isAdmin);

router.get('/sales/last-month', reportsController.getSalesLastMonth);
router.get('/sales/daily', reportsController.getDailySales);
router.get('/top-customers', reportsController.getTopCustomers);
router.get('/top-books', reportsController.getTopBooks);
router.get('/replenishments', reportsController.getReplenishmentStats);

module.exports = router;
