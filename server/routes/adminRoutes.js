const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const verifyToken = require('../middleware/auth');
const requireAdmin = require('../middleware/admin');

router.use(verifyToken, requireAdmin);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);
router.get('/books', adminController.getAllBooks);
router.put('/books/:id', adminController.updateAnyBook);
router.delete('/books/:id', adminController.deleteAnyBook);

module.exports = router;