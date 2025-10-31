import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
  Paper,
  Alert,
} from '@mui/material';
import PaymentIcon from '@mui/icons-material/Payment';
import Swal from 'sweetalert2';

const Checkout = () => {
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🎯 Thông tin giao hàng
  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    district: '',
    ward: '',
    note: ''
  });

  // 🎯 Phương thức thanh toán
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [deliveryMethod, setDeliveryMethod] = useState('standard');

  // 🚀 Load thông tin đơn hàng và user
  useEffect(() => {
    const pendingOrder = JSON.parse(localStorage.getItem('pendingOrder'));
    const userData = JSON.parse(localStorage.getItem('user'));
    
    if (!pendingOrder) {
      Swal.fire('Lỗi!', 'Không tìm thấy thông tin đơn hàng!', 'error');
      navigate('/cart');
      return;
    }

    if (!userData) {
      Swal.fire('Lỗi!', 'Vui lòng đăng nhập để thanh toán!', 'error');
      navigate('/login');
      return;
    }

    setOrder(pendingOrder);
    
    // Pre-fill thông tin user
    setShippingInfo(prev => ({
      ...prev,
      fullName: userData.name || '',
      phone: userData.phone || '',
      email: userData.email || '',
      address: userData.address || ''
    }));
  }, [navigate]);

  // 🔄 Xử lý thay đổi thông tin giao hàng
  const handleShippingChange = (e) => {
    setShippingInfo({
      ...shippingInfo,
      [e.target.name]: e.target.value
    });
  };

  // 💰 Tính phí giao hàng
  const getShippingFee = () => {
    const fees = {
      standard: 15000,
      express: 30000,
      pickup: 0
    };
    return fees[deliveryMethod] || 0;
  };

  const shippingFee = getShippingFee();
  const finalTotal = order ? order.total + shippingFee : 0;

  // ✅ Xác nhận đơn hàng - CHỈ HIỆN THÔNG BÁO THÀNH CÔNG
  const handlePlaceOrder = async () => {
    // Validation
    if (!shippingInfo.fullName || !shippingInfo.phone || !shippingInfo.address) {
      Swal.fire('Lỗi!', 'Vui lòng điền đầy đủ thông tin giao hàng!', 'error');
      return;
    }

    setLoading(true);

    try {
      // Tạo số đơn hàng ngẫu nhiên
      const orderNumber = 'DH' + Date.now().toString().slice(-6);
      
      // 🎉 Hiển thị thông báo thành công
      await Swal.fire({
        title: '🎉 Thanh toán thành công!',
        html: `
          <div style="text-align: center;">
            <div style="font-size: 48px; margin-bottom: 20px;">✅</div>
            <p style="font-size: 18px; margin-bottom: 10px;"><strong>Đơn hàng #${orderNumber}</strong></p>
            <p style="margin-bottom: 5px;">Cảm ơn bạn đã mua hàng!</p>
            <p style="margin-bottom: 15px;">Tổng tiền: <strong style="color: #FF6B35;">${finalTotal.toLocaleString()} ₫</strong></p>
            <p style="margin-bottom: 5px;">Phương thức: ${getPaymentMethodText(paymentMethod)}</p>
            <p>Giao hàng: ${getDeliveryMethodText(deliveryMethod)}</p>
          </div>
        `,
        icon: 'success',
        confirmButtonText: 'Xem đơn hàng',
        confirmButtonColor: '#FF6B35',
        showCancelButton: true,
        cancelButtonText: 'Tiếp tục mua sắm',
        customClass: {
          popup: 'custom-swal-popup'
        }
      }).then((result) => {
        if (result.isConfirmed) {
          // Chuyển đến trang đơn hàng
          navigate('/orders');
        } else {
          // Tiếp tục mua sắm
          navigate('/products');
        }
      });

      // Xóa giỏ hàng và pending order
      localStorage.removeItem('cart');
      localStorage.removeItem('pendingOrder');

    } catch (error) {
      console.error('Lỗi thanh toán:', error);
      Swal.fire({
        title: 'Lỗi!',
        text: 'Có lỗi xảy ra khi xử lý thanh toán!',
        icon: 'error',
        confirmButtonText: 'Thử lại'
      });
    } finally {
      setLoading(false);
    }
  };

  // 🎯 Hàm hiển thị text phương thức thanh toán
  const getPaymentMethodText = (method) => {
    const methods = {
      cod: 'Thanh toán khi nhận hàng (COD)',
      banking: 'Chuyển khoản ngân hàng',
      momo: 'Ví MoMo'
    };
    return methods[method] || method;
  };

  // 🎯 Hàm hiển thị text phương thức giao hàng
  const getDeliveryMethodText = (method) => {
    const methods = {
      standard: 'Giao hàng tiêu chuẩn (2-3 ngày)',
      express: 'Giao hàng nhanh (24h)',
      pickup: 'Nhận tại cửa hàng'
    };
    return methods[method] || method;
  };

  if (!order) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4">Đang tải thông tin đơn hàng...</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h3" fontWeight="bold" gutterBottom textAlign="center">
        💳 Thanh Toán
      </Typography>

      {/* 🔍 Debug Info - Đã xóa API call nên không cần debug nữa */}
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Chế độ demo:</strong> Thanh toán sẽ hiển thị thông báo thành công ngay lập tức
        </Typography>
      </Alert>

      <Grid container spacing={4}>
        {/* 📦 Thông tin giao hàng */}
        <Grid item xs={12} md={8}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom fontWeight="bold">
                🚚 Thông tin giao hàng
              </Typography>

              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Họ và tên *"
                    name="fullName"
                    value={shippingInfo.fullName}
                    onChange={handleShippingChange}
                    required
                    error={!shippingInfo.fullName}
                    helperText={!shippingInfo.fullName ? 'Vui lòng nhập họ tên' : ''}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Số điện thoại *"
                    name="phone"
                    value={shippingInfo.phone}
                    onChange={handleShippingChange}
                    required
                    error={!shippingInfo.phone}
                    helperText={!shippingInfo.phone ? 'Vui lòng nhập số điện thoại' : ''}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={shippingInfo.email}
                    onChange={handleShippingChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Địa chỉ *"
                    name="address"
                    value={shippingInfo.address}
                    onChange={handleShippingChange}
                    required
                    multiline
                    rows={2}
                    error={!shippingInfo.address}
                    helperText={!shippingInfo.address ? 'Vui lòng nhập địa chỉ' : ''}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Thành phố"
                    name="city"
                    value={shippingInfo.city}
                    onChange={handleShippingChange}
                    placeholder="Hồ Chí Minh"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Quận/Huyện"
                    name="district"
                    value={shippingInfo.district}
                    onChange={handleShippingChange}
                    placeholder="Quận 1"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Phường/Xã"
                    name="ward"
                    value={shippingInfo.ward}
                    onChange={handleShippingChange}
                    placeholder="Phường Bến Nghé"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Ghi chú"
                    name="note"
                    value={shippingInfo.note}
                    onChange={handleShippingChange}
                    multiline
                    rows={2}
                    placeholder="Ghi chú cho người giao hàng..."
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* 🚛 Phương thức giao hàng */}
          <Card sx={{ mt: 3, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom fontWeight="bold">
                🚛 Phương thức giao hàng
              </Typography>
              
              <RadioGroup
                value={deliveryMethod}
                onChange={(e) => setDeliveryMethod(e.target.value)}
              >
                <FormControlLabel 
                  value="standard" 
                  control={<Radio />} 
                  label={
                    <Box>
                      <Typography fontWeight="bold">Giao hàng tiêu chuẩn</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Giao trong 2-3 ngày - 15,000 ₫
                      </Typography>
                    </Box>
                  } 
                />
                <FormControlLabel 
                  value="express" 
                  control={<Radio />} 
                  label={
                    <Box>
                      <Typography fontWeight="bold">Giao hàng nhanh</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Giao trong 24h - 30,000 ₫
                      </Typography>
                    </Box>
                  } 
                />
                <FormControlLabel 
                  value="pickup" 
                  control={<Radio />} 
                  label={
                    <Box>
                      <Typography fontWeight="bold">Nhận tại cửa hàng</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Tự đến lấy - Miễn phí
                      </Typography>
                    </Box>
                  } 
                />
              </RadioGroup>

              <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Đang chọn:</strong> {getDeliveryMethodText(deliveryMethod)} - {shippingFee.toLocaleString()} ₫
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* 💳 Phương thức thanh toán */}
          <Card sx={{ mt: 3, borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom fontWeight="bold">
                💳 Phương thức thanh toán
              </Typography>
              
              <RadioGroup
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <FormControlLabel 
                  value="cod" 
                  control={<Radio />} 
                  label={
                    <Box>
                      <Typography fontWeight="bold">Thanh toán khi nhận hàng (COD)</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Trả tiền mặt khi nhận được hàng
                      </Typography>
                    </Box>
                  } 
                />
                <FormControlLabel 
                  value="banking" 
                  control={<Radio />} 
                  label={
                    <Box>
                      <Typography fontWeight="bold">Chuyển khoản ngân hàng</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Chuyển khoản qua Internet Banking
                      </Typography>
                    </Box>
                  } 
                />
                <FormControlLabel 
                  value="momo" 
                  control={<Radio />} 
                  label={
                    <Box>
                      <Typography fontWeight="bold">Ví MoMo</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Thanh toán qua ứng dụng MoMo
                      </Typography>
                    </Box>
                  } 
                />
              </RadioGroup>

              <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Đang chọn:</strong> {getPaymentMethodText(paymentMethod)}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 📋 Tóm tắt đơn hàng */}
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3, position: 'sticky', top: 100 }}>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              📋 Tóm tắt đơn hàng
            </Typography>

            {/* 🛒 Sản phẩm */}
            <Box sx={{ maxHeight: 200, overflow: 'auto', mb: 2 }}>
              {order.items.map((item) => (
                <Box key={item._id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    {item.title} × {item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    {(item.price * item.quantity).toLocaleString()} ₫
                  </Typography>
                </Box>
              ))}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* 💰 Chi tiết thanh toán */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Tạm tính:</Typography>
                <Typography>{order.subtotal.toLocaleString()} ₫</Typography>
              </Box>
              
              {order.discount > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between', color: 'success.main' }}>
                  <Typography>Giảm giá:</Typography>
                  <Typography>-{order.discount.toLocaleString()} ₫</Typography>
                </Box>
              )}

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>Phí giao hàng:</Typography>
                <Typography>{shippingFee.toLocaleString()} ₫</Typography>
              </Box>

              <Divider sx={{ my: 1 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" fontWeight="bold">Tổng cộng:</Typography>
                <Typography variant="h6" fontWeight="bold" color="primary">
                  {finalTotal.toLocaleString()} ₫
                </Typography>
              </Box>
            </Box>

            {/* 🚀 Nút đặt hàng */}
            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<PaymentIcon />}
              onClick={handlePlaceOrder}
              disabled={loading}
              sx={{ 
                mt: 3, 
                py: 1.5,
                backgroundColor: '#FF6B35',
                '&:hover': {
                  backgroundColor: '#E55A2B',
                }
              }}
            >
              {loading ? 'Đang xử lý...' : `Thanh Toán - ${finalTotal.toLocaleString()} ₫`}
            </Button>

            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 1 }}
              onClick={() => navigate('/cart')}
            >
              Quay lại giỏ hàng
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Checkout;