import React, { useState } from 'react';
import api from '../services/api';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  InputAdornment,
  IconButton,
  CircularProgress,
  Link,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, LocalCafe } from '@mui/icons-material';

const Login = () => {
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '' 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    
    // Validation cơ bản
    if (!formData.email || !formData.password) {
      Swal.fire('Lỗi!', 'Vui lòng điền đầy đủ email và mật khẩu!', 'error');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/login', formData);
      const { user, token } = res.data;

      // Lưu vào localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Thông báo thành công
      await Swal.fire({
        title: 'Đăng nhập thành công!',
        text: `Chào mừng ${user.name || user.email} trở lại!`,
        icon: 'success',
        confirmButtonText: 'Tiếp tục'
      });

      // Chuyển hướng về trang chủ
      navigate('/');

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Đăng nhập thất bại!';
      Swal.fire({
        title: 'Lỗi đăng nhập',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'Thử lại'
      });
    } finally {
      setLoading(false);
    }
  };

  // Hiển thị/ẩn mật khẩu
  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Container 
      maxWidth="sm" 
      sx={{ 
        py: 8,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Paper 
        elevation={8} 
        sx={{ 
          p: 6, 
          borderRadius: 3,
          width: '100%',
          maxWidth: 400,
          background: 'white'
        }}
      >
        {/* Logo và tiêu đề */}
        <Box textAlign="center" mb={4}>
          <LocalCafe 
            sx={{ 
              fontSize: 60, 
              color: 'primary.main', 
              mb: 2,
              filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.1))'
            }} 
          />
          <Typography 
            variant="h4" 
            fontWeight="bold" 
            color="primary" 
            gutterBottom
            sx={{ 
              background: 'linear-gradient(45deg, #2E7D32, #4CAF50)',
              backgroundClip: 'text',
              textFillColor: 'transparent',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            HoLo Drinks
          </Typography>
          <Typography variant="h6" color="text.secondary" fontWeight="500">
            Đăng nhập tài khoản
          </Typography>
        </Box>

        {/* Form đăng nhập */}
        <Box 
          component="form" 
          onSubmit={handleSubmit} 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 3 
          }}
        >
          {/* Email field */}
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="Nhập email của bạn"
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email color="action" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />

          {/* Password field */}
          <TextField
            fullWidth
            label="Mật khẩu"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Nhập mật khẩu"
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton 
                    onClick={handleClickShowPassword} 
                    edge="end"
                    size="small"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />

          {/* Nút đăng nhập */}
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              py: 1.5,
              borderRadius: 2,
              backgroundColor: '#2E7D32',
              '&:hover': {
                backgroundColor: '#1B5E20',
                transform: 'translateY(-1px)',
                boxShadow: 4,
              },
              fontSize: '1rem',
              fontWeight: 'bold',
              textTransform: 'none',
              transition: 'all 0.3s ease',
              mt: 2
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Đăng nhập'
            )}
          </Button>
        </Box>

        {/* Liên kết đăng ký */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Chưa có tài khoản?{' '}
            <Link
              component="button"
              type="button"
              variant="body2"
              onClick={() => navigate('/register')}
              sx={{ 
                fontWeight: 'bold',
                color: 'primary.main',
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Đăng ký ngay
            </Link>
          </Typography>
        </Box>

        {/* Thông tin tài khoản demo (chỉ hiện trong development) */}
        {process.env.NODE_ENV === 'development' && (
          <Box 
            sx={{ 
              mt: 4, 
              p: 2, 
              backgroundColor: 'grey.50', 
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >

          </Box>
        )}

        {/* Footer */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            © 2024 HoLo Drinks. Mọi quyền được bảo lưu.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Login;