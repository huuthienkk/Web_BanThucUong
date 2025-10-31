import React, { useEffect, useState } from 'react';
import api from '../services/api';
import {
  Container,
  Grid,
  Typography,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  TextField,
  Box,
  InputAdornment,
  MenuItem,
  Chip,
  Rating,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocalDrinkIcon from '@mui/icons-material/LocalDrink';
import CoffeeIcon from '@mui/icons-material/Coffee';
import LiquorIcon from '@mui/icons-material/Liquor';
import IcecreamIcon from '@mui/icons-material/Icecream';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [loginDialog, setLoginDialog] = useState(false); // ✅ Thêm state cho dialog đăng nhập
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error('Lỗi khi tải sản phẩm:', err));
  }, []);

  // 🔍 Lọc sản phẩm theo từ khóa và danh mục
  const filteredProducts = products.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) &&
    (category === '' || p.category.toLowerCase() === category.toLowerCase())
  );

  const categories = [...new Set(products.map(p => p.category))];

  // 🎯 Danh mục đồ uống phổ biến
  const drinkCategories = [
    { name: 'Cà Phê', icon: <CoffeeIcon />, color: '#6F4E37' },
    { name: 'Trà Sữa', icon: <LocalDrinkIcon />, color: '#E75480' },
    { name: 'Nước Ép', icon: <LocalDrinkIcon />, color: '#FF6B35' },
    { name: 'Sinh Tố', icon: <IcecreamIcon />, color: '#4CAF50' },
    { name: 'Soda', icon: <LocalDrinkIcon />, color: '#2196F3' },
    { name: 'Rượu & Cocktail', icon: <LiquorIcon />, color: '#9C27B0' },
  ];

  // 🔐 Kiểm tra đăng nhập
  const checkLogin = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');
    return !!(user && token);
  };

  // 🛒 Thêm sản phẩm vào giỏ hàng - ĐÃ THÊM KIỂM TRA ĐĂNG NHẬP
  const addToCart = (product) => {
    // ✅ Kiểm tra đăng nhập trước
    if (!checkLogin()) {
      setLoginDialog(true); // Hiện dialog yêu cầu đăng nhập
      return;
    }

    try {
      // Lấy giỏ hàng hiện tại từ localStorage
      const currentCart = JSON.parse(localStorage.getItem('cart')) || [];
      
      // Kiểm tra xem sản phẩm đã có trong giỏ hàng chưa
      const existingItemIndex = currentCart.findIndex(item => item._id === product._id);
      
      if (existingItemIndex > -1) {
        // Nếu đã có, tăng số lượng lên 1
        currentCart[existingItemIndex].quantity += 1;
      } else {
        // Nếu chưa có, thêm sản phẩm mới với số lượng 1
        currentCart.push({
          ...product,
          quantity: 1
        });
      }
      
      // Lưu giỏ hàng mới vào localStorage
      localStorage.setItem('cart', JSON.stringify(currentCart));
      
      // Hiển thị thông báo thành công
      setSnackbar({
        open: true,
        message: `✅ Đã thêm "${product.title}" vào giỏ hàng!`,
        severity: 'success'
      });
      
      console.log('🛒 Giỏ hàng sau khi thêm:', currentCart);
      
    } catch (error) {
      console.error('❌ Lỗi khi thêm vào giỏ hàng:', error);
      setSnackbar({
        open: true,
        message: '❌ Có lỗi xảy ra khi thêm vào giỏ hàng!',
        severity: 'error'
      });
    }
  };

  // 🔐 Xử lý chuyển hướng đăng nhập
  const handleLoginRedirect = () => {
    setLoginDialog(false);
    navigate('/login');
  };

  // 🔐 Đóng dialog đăng nhập
  const handleCloseLoginDialog = () => {
    setLoginDialog(false);
  };

  // 🖼️ Hàm xử lý lỗi hình ảnh
  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/300x200/4CAF50/white?text=Ảnh+Lỗi';
  };

  // 🎯 Đóng snackbar
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <div>
      {/* 🌄 Banner đồ uống */}
      <Box
        sx={{
          height: '500px',
          backgroundImage: 'url(https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1600&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          mb: 6,
          boxShadow: 'inset 0 0 0 2000px rgba(0, 0, 0, 0.3)',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <Typography variant="h2" fontWeight="bold" gutterBottom>
            🍹 Thế Giới Đồ Uống Tuyệt Vời
          </Typography>
          <Typography variant="h5" mt={2}>
            Khám phá hương vị mới mỗi ngày với các loại đồ uống đa dạng
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            sx={{ 
              mt: 3, 
              backgroundColor: '#FF6B35',
              '&:hover': {
                backgroundColor: '#E55A2B',
              },
              fontSize: '1.1rem',
              px: 4,
              py: 1.5
            }}
            onClick={() => navigate('/products')}
          >
            🎉 Khám Phá Menu Ngay
          </Button>
        </motion.div>
      </Box>

      <Container sx={{ py: 5 }}>
        {/* 🏷 Tiêu đề chính */}
        <Typography
          variant="h3"
          align="center"
          fontWeight="bold"
          gutterBottom
          color="primary"
          sx={{ mb: 6 }}
        >
          ☕ Đồ Uống Nổi Bật
        </Typography>

        {/* 🎯 Danh mục nhanh */}
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom color="text.secondary">
            🎯 Danh Mục Phổ Biến
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap', mt: 3 }}>
            {drinkCategories.map((cat) => (
              <Chip
                key={cat.name}
                icon={cat.icon}
                label={cat.name}
                onClick={() => setCategory(cat.name)}
                sx={{
                  backgroundColor: cat.color,
                  color: 'white',
                  fontSize: '1rem',
                  padding: '20px 16px',
                  '&:hover': {
                    backgroundColor: cat.color,
                    opacity: 0.9,
                  },
                }}
              />
            ))}
          </Box>
        </Box>

        {/* 🔍 Thanh tìm kiếm & lọc */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'center',
            mb: 6,
            flexWrap: 'wrap',
          }}
        >
          <TextField
            placeholder="Tìm kiếm đồ uống..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ 
              width: 350, 
              backgroundColor: '#fff', 
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="primary" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            label="Danh mục đồ uống"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            sx={{ 
              width: 250, 
              backgroundColor: '#fff', 
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          >
            <MenuItem value="">Tất cả đồ uống</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {/* 🧱 Lưới sản phẩm đồ uống */}
        <Grid container spacing={4}>
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    sx={{
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      border: '1px solid rgba(0,0,0,0.05)',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 16px 48px rgba(0,0,0,0.15)',
                      },
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="220"
                      image={
                        product.image && product.image !== 'default.jpg' 
                          ? `http://localhost:5000/uploads/${product.image}`
                          : 'https://via.placeholder.com/300x220/4CAF50/white?text=Đồ+Uống'
                      }
                      alt={product.title}
                      sx={{ objectFit: 'cover' }}
                      onError={handleImageError}
                    />
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight="bold" noWrap gutterBottom>
                        {product.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ 
                          mb: 2,
                          height: '40px',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical'
                        }}
                      >
                        {product.description}
                      </Typography>
                      
                      {/* ⭐ Đánh giá */}
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Rating value={product.rating || 4.5} precision={0.5} size="small" readOnly />
                        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                          ({product.reviewCount || 24})
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography color="primary" fontWeight="bold" variant="h6">
                          🎉 {product.price?.toLocaleString()} ₫
                        </Typography>
                        <Chip 
                          label={product.category} 
                          size="small" 
                          color="secondary" 
                          variant="outlined" 
                        />
                      </Box>
                    </CardContent>
                    <CardActions sx={{ justifyContent: 'space-between', p: 3, pt: 0 }}>
                      <Button
                        variant="outlined"
                        size="medium"
                        onClick={() => navigate(`/productdetail/${product._id}`)}
                      >
                        👀 Xem chi tiết
                      </Button>
                      <Button
                        variant="contained"
                        color="primary"
                        size="medium"
                        startIcon={<ShoppingCartIcon />}
                        onClick={() => addToCart(product)}
                        sx={{
                          backgroundColor: '#FF6B35',
                          '&:hover': {
                            backgroundColor: '#E55A2B',
                          }
                        }}
                      >
                        🛒 Mua ngay
                      </Button>
                    </CardActions>
                  </Card>
                </motion.div>
              </Grid>
            ))
          ) : (
            <Box sx={{ textAlign: 'center', width: '100%', mt: 5 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                🍸 Không tìm thấy đồ uống phù hợp
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Hãy thử tìm kiếm với từ khóa khác hoặc danh mục khác nhé!
              </Typography>
            </Box>
          )}
        </Grid>
      </Container>

      {/* 🌟 Section đặc biệt */}
      <Box sx={{ backgroundColor: '#FFF8E1', py: 8, mt: 8 }}>
        <Container>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h4" fontWeight="bold" gutterBottom color="#E65100">
                🎁 Combo Đặc Biệt Mỗi Tuần
              </Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Khám phá các combo đồ uống với ưu đãi lên đến 30%
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Từ các set cà phê sáng đến các combo party cuối tuần, chúng tôi mang đến trải nghiệm hương vị hoàn hảo.
              </Typography>
              <Button 
                variant="contained" 
                size="large" 
                color="warning"
                onClick={() => setSnackbar({
                  open: true,
                  message: 'Tính năng đang được phát triển!',
                  severity: 'info'
                })}
              >
                🏃‍♂️ Xem Combo Ngay
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <img 
                src="https://images.unsplash.com/photo-1544148103-0413b8400d72?auto=format&fit=crop&w=600&q=80" 
                alt="Combo đồ uống" 
                style={{ 
                  width: '100%', 
                  borderRadius: '16px',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.15)'
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 🍹 Footer */}
      <Box
        sx={{
          mt: 8,
          py: 6,
          backgroundColor: '#2E7D32',
          color: 'white',
          textAlign: 'center',
        }}
      >
        <Container>
          <Typography variant="h5" gutterBottom fontWeight="bold">
            🍸 Thế Giới Đồ Uống
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Mang đến những trải nghiệm hương vị tuyệt vời nhất
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, flexWrap: 'wrap', mb: 3 }}>
            <Typography variant="body2">
              📞 Hotline: 1900 6868
            </Typography>
            <Typography variant="body2">
              ✉️ Email: order@thegioidouong.vn
            </Typography>
            <Typography variant="body2">
              🕒 Giờ mở cửa: 7:00 - 22:00
            </Typography>
          </Box>
          <Typography variant="caption" display="block">
            © 2025 Thế Giới Đồ Uống. All rights reserved.
          </Typography>
        </Container>
      </Box>

      {/* 🎪 Snackbar thông báo */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* 🔐 Dialog yêu cầu đăng nhập */}
      <Dialog
        open={loginDialog}
        onClose={handleCloseLoginDialog}
        aria-labelledby="login-dialog-title"
        aria-describedby="login-dialog-description"
      >
        <DialogTitle id="login-dialog-title" sx={{ textAlign: 'center' }}>
          🔐 Đăng Nhập Để Tiếp Tục
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="login-dialog-description" sx={{ textAlign: 'center' }}>
            Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.
            <br />
            Hãy đăng nhập để trải nghiệm mua sắm tốt hơn!
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 2, pb: 3 }}>
          <Button 
            onClick={handleCloseLoginDialog} 
            variant="outlined"
            color="inherit"
          >
            Để sau
          </Button>
          <Button 
            onClick={handleLoginRedirect} 
            variant="contained"
            color="primary"
            autoFocus
          >
            Đăng nhập ngay
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Home;