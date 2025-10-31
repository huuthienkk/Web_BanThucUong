import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Avatar,
  Button,
  Grid,
  Card,
  CardContent,
  Divider,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Person,
  Email,
  Phone,
  LocationOn,
  Edit,
  ShoppingBag,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError('');
        
        // 🔍 DEBUG: Kiểm tra token
        const token = localStorage.getItem('token');
        console.log('🔐 Token từ localStorage:', token);
        
        if (!token) {
          setError('❌ Không tìm thấy token trong localStorage');
          setTimeout(() => navigate('/login'), 3000);
          return;
        }

        console.log('🚀 Gọi API /auth/profile...');
        
        // 🔍 DEBUG: Gọi API và log response
        const response = await api.get('/auth/profile');
        console.log('✅ API Response:', response);
        console.log('📦 Profile data:', response.data);
        
        if (response.data && response.data.user) {
          setUser(response.data.user);
          localStorage.setItem('user', JSON.stringify(response.data.user));
          console.log('🎉 Đã lấy profile thành công');
        } else {
          throw new Error('Không có dữ liệu user trong response');
        }
        
      } catch (error) {
        console.error('💥 Lỗi chi tiết:', error);
        console.log('📡 Error response:', error.response);
        console.log('🔧 Error config:', error.config);
        
        if (error.response) {
          // Server trả về lỗi
          console.log('📊 Status:', error.response.status);
          console.log('📝 Data:', error.response.data);
          
          if (error.response.status === 401) {
            setError('🔐 Lỗi 401: Token không hợp lệ hoặc đã hết hạn');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setTimeout(() => navigate('/login'), 3000);
          } else if (error.response.status === 404) {
            setError('🔍 Lỗi 404: API /auth/profile không tồn tại');
          } else {
            setError(`Lỗi server: ${error.response.status} - ${error.response.data.message || 'Unknown error'}`);
          }
        } else if (error.request) {
          // Không nhận được response
          setError('🌐 Không thể kết nối đến server. Kiểm tra kết nối mạng!');
        } else {
          // Lỗi khác
          setError(`Lỗi: ${error.message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    navigate('/login');
  };

  const handleEditProfile = () => {
    console.log('Chỉnh sửa profile');
  };

  // 🔍 DEBUG: Hiển thị thông tin debug
  const debugInfo = (
    <Alert severity="info" sx={{ mb: 2 }}>
      <Typography variant="body2">
        <strong>Debug Info:</strong><br />
        Token: {localStorage.getItem('token') ? '✅ Có' : '❌ Không'}<br />
        User: {localStorage.getItem('user') ? '✅ Có' : '❌ Không'}<br />
        API URL: {process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}
      </Typography>
    </Alert>
  );

  if (loading) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        {debugInfo}
        <CircularProgress size={60} sx={{ mb: 2 }} />
        <Typography variant="h5">Đang tải thông tin profile...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        {debugInfo}
        <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
          <Typography variant="h6" gutterBottom>
            ❌ Lỗi khi tải profile
          </Typography>
          <Typography variant="body2">
            {error}
          </Typography>
        </Alert>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button variant="contained" onClick={() => navigate('/login')}>
            Đăng nhập lại
          </Button>
          <Button variant="outlined" onClick={() => window.location.reload()}>
            Tải lại trang
          </Button>
        </Box>
      </Container>
    );
  }

  if (!user) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        {debugInfo}
        <Typography variant="h5" color="error">
          Không tìm thấy thông tin user
        </Typography>
        <Button variant="contained" onClick={() => navigate('/login')} sx={{ mt: 2 }}>
          Đăng nhập lại
        </Button>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4, minHeight: '100vh' }}>
      {debugInfo}
      
      <Typography variant="h3" fontWeight="bold" textAlign="center" gutterBottom color="primary">
        👤 Hồ Sơ Cá Nhân
      </Typography>

      <Grid container spacing={4} sx={{ mt: 2 }}>
        {/* Thông tin cá nhân */}
        <Grid item xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
              <Typography variant="h4" fontWeight="bold">
                Thông Tin Cá Nhân
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={handleEditProfile}
                sx={{ borderRadius: 2 }}
              >
                Chỉnh sửa
              </Button>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Person color="primary" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Họ và tên
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {user.name}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Email color="primary" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {user.email}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Phone color="primary" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Số điện thoại
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {user.phone || 'Chưa cập nhật'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocationOn color="primary" sx={{ mr: 2 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Địa chỉ
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {user.address || 'Chưa cập nhật'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Vai trò
                </Typography>
                <Chip 
                  label={user.role === 'admin' ? 'Quản trị viên' : 
                         user.role === 'staff' ? 'Nhân viên' : 'Khách hàng'} 
                  color={user.role === 'admin' ? 'error' : 
                         user.role === 'staff' ? 'warning' : 'primary'}
                  variant="outlined"
                />
              </Box>
              
              <Button
                variant="contained"
                color="secondary"
                onClick={handleLogout}
                sx={{ borderRadius: 2 }}
              >
                Đăng xuất
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Avatar và thông tin phụ */}
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 150,
                height: 150,
                margin: '0 auto 20px',
                border: '4px solid',
                borderColor: 'primary.main',
                backgroundColor: 'grey.100',
              }}
              src={user.avatar}
            >
              <Person sx={{ fontSize: 60, color: 'grey.400' }} />
            </Avatar>

            <Typography variant="h5" fontWeight="bold" gutterBottom>
              {user.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {user.email}
            </Typography>

            <Chip 
              label={user.role === 'admin' ? '👑 Quản trị viên' : 
                     user.role === 'staff' ? '💼 Nhân viên' : '😊 Khách hàng'} 
              color={user.role === 'admin' ? 'error' : 
                     user.role === 'staff' ? 'warning' : 'primary'}
              sx={{ mt: 1, mb: 3 }}
            />

            <Button
              variant="outlined"
              fullWidth
              startIcon={<ShoppingBag />}
              onClick={() => navigate('/orders')}
              sx={{ mb: 2 }}
            >
              Đơn hàng của tôi
            </Button>
          </Paper>

          {/* Thống kê nhanh */}
          <Card sx={{ mt: 3, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Thống kê
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Đơn hàng:</Typography>
                <Typography variant="body2" fontWeight="bold">0</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Thành viên từ:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Profile;