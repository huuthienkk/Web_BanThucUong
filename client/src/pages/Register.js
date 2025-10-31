import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Avatar,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  OutlinedInput,
  FormHelperText,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  CameraAlt,
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  // 🖼️ Xử lý chọn ảnh đại diện
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Kiểm tra kích thước file (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          avatar: 'Kích thước ảnh không được vượt quá 2MB'
        }));
        return;
      }

      // Kiểm tra định dạng file
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({
          ...prev,
          avatar: 'Vui lòng chọn file ảnh hợp lệ'
        }));
        return;
      }

      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
      
      // Clear error
      if (errors.avatar) {
        setErrors(prev => ({
          ...prev,
          avatar: ''
        }));
      }
    }
  };

  // ✅ Validation form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Vui lòng nhập họ tên';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Họ tên phải có ít nhất 2 ký tự';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email không hợp lệ';
    }

    if (!formData.password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    if (formData.phone && !/^\d{10,11}$/.test(formData.phone)) {
      newErrors.phone = 'Số điện thoại không hợp lệ';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 🚀 Xử lý đăng ký
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Tạo FormData để gửi file ảnh
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('email', formData.email);
      submitData.append('password', formData.password);
      submitData.append('phone', formData.phone);
      submitData.append('address', formData.address);
      
      if (avatar) {
        submitData.append('avatar', avatar);
      }

      const response = await api.post('/auth/register', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Đăng ký thành công:', response.data);

      await Swal.fire({
        title: '🎉 Đăng ký thành công!',
        text: 'Tài khoản của bạn đã được tạo. Vui lòng đăng nhập!',
        icon: 'success',
        confirmButtonText: 'Đăng nhập ngay',
        confirmButtonColor: '#FF6B35',
      });

      navigate('/login');

    } catch (error) {
      console.error('❌ Lỗi đăng ký:', error);
      
      let errorMessage = 'Không thể đăng ký. Vui lòng thử lại!';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        // Hiển thị lỗi validation từ server
        const serverErrors = error.response.data.errors;
        if (serverErrors.email) {
          errorMessage = 'Email đã được sử dụng!';
        }
      }

      Swal.fire({
        title: 'Lỗi đăng ký!',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'Thử lại',
        confirmButtonColor: '#FF6B35',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container 
      component="main" 
      maxWidth="sm" 
      sx={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4
      }}
    >
      <Paper
        elevation={8}
        sx={{
          padding: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          borderRadius: 3,
          backgroundColor: 'white',
          width: '100%',
          maxWidth: 500,
        }}
      >
        {/* 🎯 Logo & Title */}
        <Box sx={{ textAlign: 'center', mb: 4, width: '100%' }}>
          <Typography 
            component="h1" 
            variant="h3" 
            fontWeight="bold" 
            color="primary"
            gutterBottom
          >
            🍹 Đăng Ký
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Tạo tài khoản để khám phá thế giới đồ uống
          </Typography>
        </Box>

        {/* 📸 Avatar Upload */}
        <Box sx={{ position: 'relative', mb: 4 }}>
          <Avatar
            sx={{
              width: 120,
              height: 120,
              border: '4px solid',
              borderColor: 'primary.main',
              backgroundColor: 'grey.100',
            }}
            src={avatarPreview}
          >
            <Person sx={{ fontSize: 60, color: 'grey.400' }} />
          </Avatar>
          
          {/* Camera Icon Button */}
          <IconButton
            component="label"
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              backgroundColor: 'primary.main',
              color: 'white',
              '&:hover': {
                backgroundColor: 'primary.dark',
              },
            }}
          >
            <CameraAlt />
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </IconButton>
        </Box>

        {errors.avatar && (
          <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
            {errors.avatar}
          </Alert>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Nhấn vào biểu tượng camera để thêm ảnh đại diện (tùy chọn)
        </Typography>

        {/* 📝 Register Form */}
        <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
          <TextField
            fullWidth
            label="Họ và tên"
            name="name"
            value={formData.name}
            onChange={handleChange}
            margin="normal"
            required
            error={!!errors.name}
            helperText={errors.name}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            margin="normal"
            required
            error={!!errors.email}
            helperText={errors.email}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Số điện thoại"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            margin="normal"
            error={!!errors.phone}
            helperText={errors.phone || 'Tùy chọn'}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  📞
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Địa chỉ"
            name="address"
            value={formData.address}
            onChange={handleChange}
            margin="normal"
            multiline
            rows={2}
            helperText="Tùy chọn"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  🏠
                </InputAdornment>
              ),
            }}
          />

          <FormControl fullWidth margin="normal" variant="outlined" error={!!errors.password}>
            <InputLabel htmlFor="password">Mật khẩu</InputLabel>
            <OutlinedInput
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              required
              startAdornment={
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              }
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
              label="Mật khẩu"
            />
            <FormHelperText>{errors.password}</FormHelperText>
          </FormControl>

          <FormControl fullWidth margin="normal" variant="outlined" error={!!errors.confirmPassword}>
            <InputLabel htmlFor="confirmPassword">Xác nhận mật khẩu</InputLabel>
            <OutlinedInput
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              startAdornment={
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              }
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
              label="Xác nhận mật khẩu"
            />
            <FormHelperText>{errors.confirmPassword}</FormHelperText>
          </FormControl>

          {/* 🚀 Register Button */}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              mt: 4,
              mb: 3,
              py: 1.5,
              backgroundColor: '#FF6B35',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#E55A2B',
              },
              '&:disabled': {
                backgroundColor: 'grey.400',
              },
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              '🎉 Đăng Ký Ngay'
            )}
          </Button>

          {/* 🔗 Login Link */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Đã có tài khoản?{' '}
              <Link 
                to="/login" 
                style={{ 
                  color: '#FF6B35', 
                  textDecoration: 'none',
                  fontWeight: 'bold'
                }}
              >
                Đăng nhập ngay
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;