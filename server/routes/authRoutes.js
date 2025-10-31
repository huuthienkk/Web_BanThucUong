const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');

// Đảm bảo thư mục uploads tồn tại
const uploadsDir = 'uploads';
const avatarsDir = 'uploads/avatars';

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
if (!fs.existsSync(avatarsDir)) {
  fs.mkdirSync(avatarsDir);
}

// Cấu hình multer cho upload ảnh
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, avatarsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ chấp nhận file ảnh!'), false);
    }
  }
});

// POST /api/auth/register - Đăng ký với ảnh đại diện
router.post('/register', upload.single('avatar'), async (req, res) => {
  try {
    console.log('📥 Register request received');
    
    const { name, email, password, phone, address } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Vui lòng điền đầy đủ thông tin bắt buộc'
      });
    }

    // Kiểm tra email tồn tại
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'Email đã được sử dụng!' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Xác định role
    let role = 'user';
    const adminEmails = ['admin@douong.com', 'staff@douong.com', 'manager@douong.com', 'nhanvien@douong.com'];
    if (adminEmails.includes(email)) {
      role = email === 'admin@douong.com' ? 'admin' : 'staff';
    }

    // Tạo đường dẫn avatar
    let avatarPath = null;
    if (req.file) {
      avatarPath = `avatars/${req.file.filename}`;
    }

    // Tạo user
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone || '',
      address: address || '',
      avatar: avatarPath,
      role: role
    });

    await newUser.save();

    // Tạo token
    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    // User response
    const userResponse = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      address: newUser.address,
      avatar: newUser.avatar ? `http://localhost:5000/uploads/${newUser.avatar}` : null
    };

    console.log('✅ Đăng ký thành công:', userResponse.email);

    res.status(201).json({
      message: 'Đăng ký thành công!',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('💥 Lỗi đăng ký:', error);
    res.status(500).json({
      message: 'Lỗi server khi đăng ký',
      error: error.message
    });
  }
});

// POST /api/auth/login - Đăng nhập
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt:', email);

    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Vui lòng nhập email và mật khẩu' 
      });
    }

    // Tìm user
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng!' });
    }

    console.log('✅ User found:', user.email, 'Role:', user.role);

    // Kiểm tra mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('❌ Password mismatch for:', email);
      return res.status(400).json({ message: 'Email hoặc mật khẩu không đúng!' });
    }

    console.log('✅ Password correct for:', email);

    // Tạo token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    // User response
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      address: user.address || '',
      avatar: user.avatar ? `http://localhost:5000/uploads/${user.avatar}` : null,
      createdAt: user.createdAt
    };

    console.log('🎉 Login successful:', userResponse.email);

    res.json({ 
      message: 'Đăng nhập thành công!', 
      token, 
      user: userResponse 
    });

  } catch (error) {
    console.error('💥 Login error:', error);
    res.status(500).json({ 
      message: 'Lỗi server', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// GET /api/auth/profile - Lấy thông tin user
router.get('/profile', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Không có token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User không tồn tại' });
    }

    // Thêm full URL cho avatar
    const userWithAvatar = {
      ...user.toObject(),
      avatar: user.avatar ? `http://localhost:5000/uploads/${user.avatar}` : null
    };

    res.json({ user: userWithAvatar });
  } catch (error) {
    console.error('❌ Lỗi lấy profile:', error);
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
});

// GET /api/auth/check-admin - Kiểm tra quyền admin
router.get('/check-admin', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Không có token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User không tồn tại!' });
    }

    const isAdmin = user.role === 'admin' || user.role === 'staff';
    
    res.json({ 
      isAdmin,
      role: user.role,
      email: user.email
    });
  } catch (error) {
    console.error('Check admin error:', error);
    res.status(500).json({ 
      message: 'Lỗi server', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;