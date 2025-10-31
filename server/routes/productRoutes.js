const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, verifyAdmin } = require('../middlewares/authMiddleware'); // Sửa thành middlewares

// 🎯 Public routes - ai cũng xem được
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// 🎯 Protected routes - cần đăng nhập
router.get('/user/mine', verifyToken, productController.getMyProducts);

// 🎯 Admin only routes - cần quyền admin
router.post('/add', verifyToken, verifyAdmin, productController.addProduct);
router.put('/:id', verifyToken, verifyAdmin, productController.updateProduct);
router.delete('/:id', verifyToken, verifyAdmin, productController.deleteProduct);

module.exports = router;