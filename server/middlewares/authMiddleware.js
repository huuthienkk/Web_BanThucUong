const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Không có token, truy cập bị từ chối!' });
    }

    // Sử dụng JWT_SECRET với fallback
    const JWT_SECRET = process.env.JWT_SECRET || 'fallback_jwt_secret_for_development_12345';
    
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ message: 'Token không hợp lệ!' });
  }
};


exports.verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Không có token, truy cập bị từ chối!' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({ message: 'Token không hợp lệ!' });
  }
};

exports.verifyAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User không tồn tại!' });
    }

    if (user.role !== 'admin' && user.role !== 'staff') {
      return res.status(403).json({ message: 'Truy cập bị từ chối! Yêu cầu quyền admin.' });
    }

    req.user.role = user.role;
    next();
  } catch (error) {
    console.error('Admin verification error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.verifyAdminOrOwner = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User không tồn tại!' });
    }

    // Cho phép admin/staff hoặc chính chủ sở hữu
    if (user.role !== 'admin' && user.role !== 'staff' && user._id.toString() !== req.params.userId) {
      return res.status(403).json({ message: 'Truy cập bị từ chối!' });
    }

    req.user.role = user.role;
    next();
  } catch (error) {
    console.error('Admin or owner verification error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};