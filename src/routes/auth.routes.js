const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/admin/login', authController.adminLogin);
router.post('/customer/login', authController.customerLogin);
router.post('/customer/signup', authController.customerSignup);
router.put('/admin/profile', authController.updateAdminProfile);
router.put('/customer/profile', authController.updateCustomerProfile);

module.exports = router;
