import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  IconButton,
  TextField,
  Divider,
  Paper,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import LocalDrinkIcon from '@mui/icons-material/LocalDrink';
import Swal from 'sweetalert2';

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [voucher, setVoucher] = useState('');

  // 🎯 Load giỏ hàng từ localStorage
  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartItems(cart);
  }, []);

  // 🔄 Cập nhật giỏ hàng trong localStorage
  const updateCart = (newCart) => {
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  // ➕ Tăng số lượng
  const increaseQuantity = (productId) => {
    const newCart = cartItems.map(item =>
      item._id === productId ? { ...item, quantity: item.quantity + 1 } : item
    );
    updateCart(newCart);
  };

  // ➖ Giảm số lượng
  const decreaseQuantity = (productId) => {
    const newCart = cartItems.map(item =>
      item._id === productId && item.quantity > 1 
        ? { ...item, quantity: item.quantity - 1 } 
        : item
    );
    updateCart(newCart);
  };

  // ❌ Xóa sản phẩm
  const removeItem = (productId) => {
    Swal.fire({
      title: 'Xác nhận xóa?',
      text: 'Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Giữ lại'
    }).then((result) => {
      if (result.isConfirmed) {
        const newCart = cartItems.filter(item => item._id !== productId);
        updateCart(newCart);
        Swal.fire('Đã xóa!', 'Sản phẩm đã được xóa khỏi giỏ hàng.', 'success');
      }
    });
  };

  // 💰 Tính tổng tiền
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // 🎫 Áp dụng voucher (giả lập)
  const applyVoucher = () => {
    const vouchers = {
      'HOLO10': 0.1,    // Giảm 10%
      'HOLO20': 0.2,    // Giảm 20%
      'WELCOME': 0.15,  // Giảm 15%
    };

    if (vouchers[voucher]) {
      const discount = vouchers[voucher];
      Swal.fire('Thành công!', `Áp dụng voucher thành công! Giảm ${discount * 100}%`, 'success');
      return discount;
    } else if (voucher) {
      Swal.fire('Lỗi!', 'Mã voucher không hợp lệ!', 'error');
    }
    return 0;
  };

  const discount = applyVoucher();
  const subtotal = calculateTotal();
  const discountAmount = subtotal * discount;
  const total = subtotal - discountAmount;

  // 🚀 Thanh toán
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Swal.fire('Giỏ hàng trống!', 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.', 'warning');
      return;
    }

    // Lưu thông tin đơn hàng để chuyển sang trang thanh toán
    const orderInfo = {
      items: cartItems,
      subtotal,
      discount: discountAmount,
      total,
      voucher: voucher || null
    };

    localStorage.setItem('pendingOrder', JSON.stringify(orderInfo));
    navigate('/checkout');
  };

  // 🛒 Giỏ hàng trống
  if (cartItems.length === 0) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <LocalDrinkIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h4" color="text.secondary" gutterBottom>
          Giỏ hàng trống
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Hãy thêm những đồ uống ngon lành vào giỏ hàng của bạn!
        </Typography>
        <Button 
          variant="contained" 
          size="large"
          onClick={() => navigate('/')}
          sx={{ backgroundColor: '#FF6B35' }}
        >
          🍹 Mua sắm ngay
        </Button>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h3" fontWeight="bold" gutterBottom textAlign="center">
        🛒 Giỏ Hàng Của Bạn
      </Typography>

      <Grid container spacing={4}>
        {/* 📦 Danh sách sản phẩm */}
        <Grid item xs={12} md={8}>
          {cartItems.map((item) => (
            <Card key={item._id} sx={{ mb: 2, borderRadius: 3 }}>
              <CardContent>
                <Grid container alignItems="center" spacing={2}>
                  {/* 🖼️ Hình ảnh */}
                  <Grid item xs={3}>
                    <Box
                      component="img"
                      src={item.image?.startsWith('/img/') ? item.image : `http://localhost:5000/uploads/${item.image}`}
                      alt={item.title}
                      sx={{
                        width: '100%',
                        height: 100,
                        objectFit: 'cover',
                        borderRadius: 2
                      }}
                    />
                  </Grid>

                  {/* 📝 Thông tin sản phẩm */}
                  <Grid item xs={5}>
                    <Typography variant="h6" fontWeight="bold">
                      {item.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.category}
                    </Typography>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      {item.price.toLocaleString()} ₫
                    </Typography>
                  </Grid>

                  {/* 🔢 Điều chỉnh số lượng */}
                  <Grid item xs={2}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconButton 
                        size="small" 
                        onClick={() => decreaseQuantity(item._id)}
                        disabled={item.quantity <= 1}
                      >
                        <RemoveIcon />
                      </IconButton>
                      
                      <Typography variant="body1" fontWeight="bold">
                        {item.quantity}
                      </Typography>
                      
                      <IconButton 
                        size="small" 
                        onClick={() => increaseQuantity(item._id)}
                      >
                        <AddIcon />
                      </IconButton>
                    </Box>
                  </Grid>

                  {/* ❌ Xóa & Tổng */}
                  <Grid item xs={2}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" color="primary" fontWeight="bold">
                        {(item.price * item.quantity).toLocaleString()} ₫
                      </Typography>
                      <IconButton 
                        color="error" 
                        onClick={() => removeItem(item._id)}
                        sx={{ mt: 1 }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Grid>

        {/* 💰 Tổng thanh toán */}
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3, position: 'sticky', top: 100 }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Tổng thanh toán
            </Typography>

            {/* 🎫 Voucher */}
            <Box sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label="Mã giảm giá"
                value={voucher}
                onChange={(e) => setVoucher(e.target.value)}
                size="small"
                placeholder="Nhập mã voucher"
              />
              {voucher && (
                <Chip 
                  label={`Đã áp dụng: ${voucher}`} 
                  color="success" 
                  size="small" 
                  sx={{ mt: 1 }}
                />
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* 💵 Chi tiết hóa đơn */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Tạm tính:</Typography>
                <Typography>{subtotal.toLocaleString()} ₫</Typography>
              </Box>
              
              {discount > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', color: 'success.main' }}>
                  <Typography>Giảm giá:</Typography>
                  <Typography>-{discountAmount.toLocaleString()} ₫</Typography>
                </Box>
              )}

              <Divider sx={{ my: 1 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" fontWeight="bold">Tổng cộng:</Typography>
                <Typography variant="h6" fontWeight="bold" color="primary">
                  {total.toLocaleString()} ₫
                </Typography>
              </Box>
            </Box>

            {/* 🚀 Nút thanh toán */}
            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<ShoppingCartCheckoutIcon />}
              onClick={handleCheckout}
              sx={{ 
                mt: 3, 
                py: 1.5,
                backgroundColor: '#FF6B35',
                '&:hover': {
                  backgroundColor: '#E55A2B',
                }
              }}
            >
              Thanh Toán
            </Button>

            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 1 }}
              onClick={() => navigate('/')}
            >
              Tiếp tục mua sắm
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Cart;