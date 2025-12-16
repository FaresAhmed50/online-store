const express = require('express');
const router = express.Router();
const booksController = require('../controllers/books.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

// Public Search
router.get('/search', booksController.searchBooks);

// Admin Routes
router.post('/add', [verifyToken, isAdmin], booksController.addBook);
router.put('/update/:isbn', [verifyToken, isAdmin], booksController.updateBook);

module.exports = router;
