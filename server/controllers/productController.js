const Product = require('../models/Product');
const path = require('path');
const fs = require('fs');

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm!' });
    }
    res.json(product);
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Get my products error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.addProduct = async (req, res) => {
  try {
    const { title, description, price, category, ingredients, calories, size, isHot, tags } = req.body;
    
    let image = 'default.jpg';
    if (req.file) {
      image = req.file.filename;
    }

    const newProduct = new Product({
      title,
      description,
      price: parseInt(price),
      category,
      image,
      ingredients: ingredients ? ingredients.split(',') : [],
      calories: calories ? parseInt(calories) : 0,
      size: Array.isArray(size) ? size : [size],
      isHot: isHot === 'true',
      tags: Array.isArray(tags) ? tags : [tags],
      createdBy: req.user.id,
      rating: 4.5,
      reviewCount: 0
    });

    await newProduct.save();
    res.status(201).json({ message: 'Thêm sản phẩm thành công!', product: newProduct });
  } catch (error) {
    console.error('Add product error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm!' });
    }

    // Kiểm tra quyền sở hữu
    if (product.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền chỉnh sửa sản phẩm này!' });
    }

    const updates = { ...req.body };
    
    // Xử lý file ảnh nếu có
    if (req.file) {
      // Xóa ảnh cũ nếu không phải ảnh mặc định
      if (product.image && product.image !== 'default.jpg') {
        const oldImagePath = path.join(__dirname, '../uploads', product.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      updates.image = req.file.filename;
    }

    // Xử lý các trường đặc biệt
    if (updates.price) updates.price = parseInt(updates.price);
    if (updates.calories) updates.calories = parseInt(updates.calories);
    if (updates.isHot) updates.isHot = updates.isHot === 'true';
    if (updates.size && !Array.isArray(updates.size)) {
      updates.size = [updates.size];
    }
    if (updates.tags && !Array.isArray(updates.tags)) {
      updates.tags = [updates.tags];
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({ message: 'Cập nhật sản phẩm thành công!', product: updatedProduct });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm!' });
    }

    // Kiểm tra quyền sở hữu
    if (product.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Không có quyền xóa sản phẩm này!' });
    }

    // Xóa ảnh nếu không phải ảnh mặc định
    if (product.image && product.image !== 'default.jpg') {
      const imagePath = path.join(__dirname, '../uploads', product.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Xóa sản phẩm thành công!' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};