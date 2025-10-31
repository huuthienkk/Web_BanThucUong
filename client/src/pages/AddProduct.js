import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
  InputLabel,
  MenuItem,
  Select,
  FormControl,
  Grid,
  Card,
  CardMedia,
  Chip,
  FormHelperText,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import LocalDrinkIcon from '@mui/icons-material/LocalDrink';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';

const AddProduct = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    ingredients: '',
    calories: '',
    size: ['M'],
    isHot: false,
    tags: [],
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // 🎯 Danh mục đồ uống
  const drinkCategories = [
    'Cà Phê',
    'Trà Sữa', 
    'Trà',
    'Nước Ép',
    'Sinh Tố',
    'Soda',
    'Smoothie',
    'Mocktail',
    'Sữa Chua',
    'Khác'
  ];

  // 🏷 Tags phổ biến
  const popularTags = [
    'Bán chạy',
    'Mới',
    'Đặc biệt',
    'Tươi mát',
    'Tốt cho sức khỏe',
    'Giảm giá',
    'Phổ biến',
    'Độc đáo'
  ];

  // 🔐 Kiểm tra quyền admin/staff
  useEffect(() => {
    const checkAuthorization = () => {
      const user = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');

      if (!user || !token) {
        Swal.fire('Thông báo', 'Bạn cần đăng nhập để truy cập trang này!', 'warning');
        navigate('/login');
        return;
      }

      // 🎯 Danh sách email/tài khoản được phép thêm sản phẩm
      const authorizedEmails = [
        'admin@douong.com',
        'staff@douong.com', 
        'manager@douong.com',
        'nhanvien@douong.com'
      ];

      // 🎯 Hoặc kiểm tra role từ backend
      const authorizedRoles = ['admin', 'staff', 'manager'];

      const isAuthorizedUser = authorizedEmails.includes(user.email) || 
                              authorizedRoles.includes(user.role);

      if (!isAuthorizedUser) {
        Swal.fire({
          title: 'Truy cập bị từ chối',
          text: 'Bạn không có quyền thêm sản phẩm mới!',
          icon: 'error',
          confirmButtonText: 'Quay lại'
        }).then(() => {
          navigate('/');
        });
        return;
      }

      setIsAuthorized(true);
      setLoading(false);
    };

    checkAuthorization();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSelectChange = (name) => (event) => {
    const value = event.target.value;
    setFormData({ ...formData, [name]: value });
  };

  const handleTagToggle = (tag) => {
    const currentTags = formData.tags;
    const updatedTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    
    setFormData({ ...formData, tags: updatedTags });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      
      // Tạo preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!user || !token) {
      Swal.fire('Thông báo', 'Phiên đăng nhập đã hết hạn!', 'warning');
      return;
    }

    // Validation
    if (!image) {
      Swal.fire('Lỗi!', 'Vui lòng chọn hình ảnh sản phẩm!', 'error');
      return;
    }

    if (formData.price < 1000) {
      Swal.fire('Lỗi!', 'Giá sản phẩm phải từ 1,000 VNĐ trở lên!', 'error');
      return;
    }

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(item => data.append(key, item));
      } else {
        data.append(key, value);
      }
    });
    data.append('image', image);
    data.append('rating', '4.5');
    data.append('reviewCount', '0');

    try {
      setLoading(true);
      await api.post('/products/add', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      
      Swal.fire({
        title: '🎉 Thành công!',
        text: 'Đồ uống mới đã được thêm thành công!',
        icon: 'success',
        confirmButtonText: 'OK'
      }).then(() => {
        // Reset form
        setFormData({
          title: '',
          description: '',
          price: '',
          category: '',
          ingredients: '',
          calories: '',
          size: ['M'],
          isHot: false,
          tags: [],
        });
        setImage(null);
        setImagePreview(null);
        navigate('/my-products');
      });
    } catch (error) {
      Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể thêm sản phẩm!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Swal.fire({
      title: 'Hủy bỏ?',
      text: 'Bạn có chắc muốn hủy thêm sản phẩm mới?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Có, hủy bỏ',
      cancelButtonText: 'Tiếp tục chỉnh sửa'
    }).then((result) => {
      if (result.isConfirmed) {
        navigate('/my-products');
      }
    });
  };

  // Hiển thị loading hoặc unauthorized
  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography variant="h6">Đang kiểm tra quyền truy cập...</Typography>
      </Container>
    );
  }

  if (!isAuthorized) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography variant="h6" color="error">Bạn không có quyền truy cập trang này!</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* 🏷 Tiêu đề trang */}
      <Box textAlign="center" mb={4}>
        <Typography variant="h3" fontWeight="bold" color="primary" gutterBottom>
          🍹 Thêm Đồ Uống Mới
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Thêm đồ uống mới vào menu của cửa hàng
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* 📝 Form thêm sản phẩm */}
        <Grid item xs={12} md={8}>
          <Paper elevation={4} sx={{ p: 4, borderRadius: 3 }}>
            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              
              {/* Tên sản phẩm */}
              <TextField 
                label="Tên đồ uống" 
                name="title" 
                value={formData.title} 
                onChange={handleChange} 
                required 
                fullWidth
                placeholder="Ví dụ: Trà Sữa Trân Châu Đường Đen"
              />
              
              {/* Mô tả */}
              <TextField 
                label="Mô tả sản phẩm" 
                name="description" 
                multiline 
                rows={3} 
                value={formData.description} 
                onChange={handleChange} 
                required 
                fullWidth
                placeholder="Mô tả chi tiết về hương vị, thành phần, đặc điểm của đồ uống..."
              />
              
              <Grid container spacing={2}>
                {/* Giá */}
                <Grid item xs={12} sm={6}>
                  <TextField 
                    label="Giá (VNĐ)" 
                    type="number" 
                    name="price" 
                    value={formData.price} 
                    onChange={handleChange} 
                    required 
                    fullWidth
                    InputProps={{ inputProps: { min: 1000 } }}
                  />
                </Grid>
                
                {/* Calories */}
                <Grid item xs={12} sm={6}>
                  <TextField 
                    label="Calories" 
                    type="number" 
                    name="calories" 
                    value={formData.calories} 
                    onChange={handleChange} 
                    fullWidth
                    placeholder="Tùy chọn"
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                {/* Danh mục */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Danh mục</InputLabel>
                    <Select
                      name="category"
                      value={formData.category}
                      onChange={handleSelectChange('category')}
                      label="Danh mục"
                    >
                      {drinkCategories.map((category) => (
                        <MenuItem key={category} value={category}>
                          {category}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Nhiệt độ */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Nhiệt độ</InputLabel>
                    <Select
                      name="isHot"
                      value={formData.isHot}
                      onChange={handleSelectChange('isHot')}
                      label="Nhiệt độ"
                    >
                      <MenuItem value={false}>🧊 Lạnh</MenuItem>
                      <MenuItem value={true}>☕ Nóng</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Thành phần */}
              <TextField 
                label="Thành phần" 
                name="ingredients" 
                multiline 
                rows={2} 
                value={formData.ingredients} 
                onChange={handleChange} 
                fullWidth
                placeholder="Ví dụ: Trà đen, sữa tươi, trân châu, đường nâu..."
              />

              {/* Tags */}
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Tags (chọn các tag phù hợp)
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {popularTags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      clickable
                      color={formData.tags.includes(tag) ? 'primary' : 'default'}
                      variant={formData.tags.includes(tag) ? 'filled' : 'outlined'}
                      onClick={() => handleTagToggle(tag)}
                    />
                  ))}
                </Box>
              </Box>

              {/* Hình ảnh */}
              <Box>
                <InputLabel required>Hình ảnh đồ uống</InputLabel>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<CloudUploadIcon />}
                  fullWidth
                  sx={{ py: 2, mb: 1 }}
                >
                  Tải ảnh lên
                  <input 
                    type="file" 
                    hidden 
                    onChange={handleImageChange} 
                    accept="image/*"
                    required 
                  />
                </Button>
                <FormHelperText>Chọn hình ảnh đẹp để thu hút khách hàng</FormHelperText>
                {image && (
                  <Typography variant="body2" color="success.main" mt={1}>
                    ✅ Đã chọn: {image.name}
                  </Typography>
                )}
              </Box>

              {/* Nút hành động */}
              <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={6}>
                  <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={<CancelIcon />}
                    onClick={handleCancel}
                    fullWidth
                    size="large"
                  >
                    Hủy bỏ
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    type="submit"
                    fullWidth
                    size="large"
                    disabled={loading}
                  >
                    {loading ? 'Đang xử lý...' : 'Thêm Đồ Uống'}
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        {/* 🖼️ Preview */}
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, borderRadius: 3, position: 'sticky', top: 100 }}>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              👀 Xem trước
            </Typography>
            
            {imagePreview ? (
              <Card sx={{ mb: 2 }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={imagePreview}
                  alt="Preview"
                  sx={{ borderRadius: 2 }}
                />
              </Card>
            ) : (
              <Box 
                sx={{ 
                  height: 200, 
                  bgcolor: 'grey.100', 
                  borderRadius: 2, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mb: 2
                }}
              >
                <LocalDrinkIcon sx={{ fontSize: 60, color: 'grey.400' }} />
              </Box>
            )}

            <Box sx={{ mt: 2 }}>
              <Typography variant="body1" fontWeight="bold" gutterBottom>
                {formData.title || 'Tên đồ uống'}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {formData.description || 'Mô tả sẽ hiển thị ở đây...'}
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                <Typography variant="h6" color="primary" fontWeight="bold">
                  {formData.price ? `${parseInt(formData.price).toLocaleString()} ₫` : '0 ₫'}
                </Typography>
                <Chip 
                  label={formData.category || 'Danh mục'} 
                  size="small" 
                  color="secondary" 
                />
              </Box>

              {formData.tags.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tags:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {formData.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" variant="outlined" />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AddProduct;