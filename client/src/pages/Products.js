import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardMedia, 
  CardContent, 
  CardActions, 
  Button,
  Chip,
  Rating,
  Container
} from '@mui/material';
import LocalDrinkIcon from '@mui/icons-material/LocalDrink';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  // 🧭 Lấy lại token và user mỗi khi component mount
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  // 🎯 Dữ liệu sản phẩm đồ uống mẫu
  const sampleDrinks = [
    {
      _id: '1',
      title: 'Trà Sữa Trân Châu Đường Đen',
      description: 'Trà sữa thơm ngon kết hợp với trân châu đường đen dai mềm, hương vị tuyệt hảo.',
      price: 45000,
      category: 'Trà Sữa',
      image: '/img/tra-sua-tran-chau.jpg',
      rating: 4.8,
      reviewCount: 128,
      size: ['S', 'M', 'L'],
      isHot: false,
      tags: ['Bán chạy', 'Mới']
    },
    {
      _id: '2',
      title: 'Cà Phê Espresso Italian',
      description: 'Cà phê espresso nguyên chất với hương thơm nồng nàn, phong cách Ý đích thực.',
      price: 35000,
      category: 'Cà Phê',
      image: '/img/espresso-italian.jpg',
      rating: 4.6,
      reviewCount: 89,
      size: ['M', 'L'],
      isHot: true,
      tags: ['Đặc biệt']
    },
    {
      _id: '3',
      title: 'Sinh Tố Xoài Dừa Nhiệt Đới',
      description: 'Sinh tố xoài chín ngọt kết hợp với cốt dừa béo ngậy, hương vị nhiệt đới tươi mát.',
      price: 55000,
      category: 'Sinh Tố',
      image: '/img/sinh-to-xoai-dua.jpg',
      rating: 4.9,
      reviewCount: 156,
      size: ['M', 'L'],
      isHot: false,
      tags: ['Mới', 'Tươi mát']
    }
  ];

  // 🔁 Hàm load danh sách sản phẩm theo người dùng hiện tại
  const loadMyProducts = async () => {
    if (!token) {
      setProducts(sampleDrinks);
      return;
    }

    try {
      const res = await api.get('/products/mine', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(res.data);
    } catch (err) {
      setProducts(sampleDrinks);
      console.error('Lỗi khi tải sản phẩm:', err);
    }
  };

  // 🚀 Gọi API mỗi khi user hoặc token thay đổi
  useEffect(() => {
    loadMyProducts();
  }, [token, user?._id]);

  // ❌ Xóa sản phẩm
  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Xác nhận xóa?',
      text: 'Bạn có chắc muốn xóa đồ uống này?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      confirmButtonColor: '#d32f2f',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/products/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          Swal.fire('Đã xóa!', 'Đồ uống đã được xóa thành công.', 'success');
          loadMyProducts();
        } catch (error) {
          Swal.fire('Lỗi!', 'Không thể xóa đồ uống.', 'error');
        }
      }
    });
  };

  // ✏️ Chỉnh sửa sản phẩm
  const handleEdit = (id) => {
    navigate(`/edit-product/${id}`);
  };

  // 🖼️ Hàm lấy đường dẫn hình ảnh - ĐÃ SỬA LẠI
  const getImageUrl = (imagePath) => {
    console.log('Image path received:', imagePath); // Debug
    
    if (!imagePath || imagePath === 'default.jpg') {
      return 'https://via.placeholder.com/300x220/4CAF50/white?text=Đồ+Uống';
    }
    
    // Nếu là đường dẫn từ API backend (uploads)
    if (imagePath.includes('uploads/')) {
      return `http://localhost:5000/${imagePath}`;
    }
    
    // Nếu là đường dẫn bắt đầu bằng /img/ (local images)
    if (imagePath.startsWith('/img/')) {
      // Trả về đường dẫn tuyệt đối từ public folder
      return imagePath;
    }
    
    // Nếu chỉ là tên file (không có đường dẫn)
    if (!imagePath.includes('/') && !imagePath.includes('http')) {
      // Giả sử file nằm trong thư mục uploads của backend
      return `http://localhost:5000/uploads/${imagePath}`;
    }
    
    // Nếu đã là URL đầy đủ
    if (imagePath.includes('http')) {
      return imagePath;
    }
    
    // Fallback
    return `https://via.placeholder.com/300x220/4CAF50/white?text=${encodeURIComponent('Đồ Uống')}`;
  };

  return (
    <Container sx={{ py: 4 }}>
      {/* 🏷 Tiêu đề trang */}
      <Box textAlign="center" mb={6}>
        <Typography variant="h3" fontWeight="bold" color="primary" gutterBottom>
          🍹 Quản Lý Đồ Uống Của Tôi
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Quản lý và chỉnh sửa các loại đồ uống bạn đang kinh doanh
        </Typography>
      </Box>

      {/* 🔍 Debug info - có thể xóa sau khi test */}
      <Box sx={{ mb: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Đang hiển thị {products.length} sản phẩm
        </Typography>
      </Box>

      {products.length === 0 ? (
        <Box textAlign="center" mt={8}>
          <LocalDrinkIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Bạn chưa có đồ uống nào
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Hiện tại không có đồ uống nào để hiển thị.
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={4}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={4} key={product._id}>
              <Card 
                sx={{ 
                  borderRadius: 3,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 48px rgba(0,0,0,0.15)',
                  },
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                {/* 🖼️ Hình ảnh sản phẩm */}
                <CardMedia
                  component="img"
                  height="220"
                  image={getImageUrl(product.image)}
                  alt={product.title}
                  sx={{ 
                    objectFit: 'cover',
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12
                  }}
                  onError={(e) => {
                    console.log('Image failed to load:', product.image);
                    e.target.src = 'https://via.placeholder.com/300x220/4CAF50/white?text=Ảnh+Lỗi';
                  }}
                />

                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  {/* 🏷 Tags sản phẩm */}
                  <Box sx={{ mb: 2 }}>
                    {product.tags?.map((tag, index) => (
                      <Chip
                        key={index}
                        label={tag}
                        size="small"
                        color={tag === 'Bán chạy' ? 'error' : 'primary'}
                        variant="outlined"
                        sx={{ mr: 1, mb: 1, fontSize: '0.7rem' }}
                      />
                    ))}
                  </Box>

                  {/* 📝 Thông tin sản phẩm */}
                  <Typography variant="h6" fontWeight="bold" gutterBottom noWrap>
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
                    <Rating value={product.rating || 4.5} precision={0.1} size="small" readOnly />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      ({product.reviewCount || 0} đánh giá)
                    </Typography>
                  </Box>

                  {/* 🏷 Danh mục & Size */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Chip 
                      label={product.category} 
                      size="small" 
                      color="secondary" 
                      variant="filled"
                    />
                    <Typography variant="body2" color="text.secondary">
                      {product.isHot ? '☕ Nóng' : '🧊 Lạnh'}
                    </Typography>
                  </Box>

                  {/* 💰 Giá */}
                  <Typography variant="h5" color="primary" fontWeight="bold" textAlign="center">
                    {product.price.toLocaleString()} ₫
                  </Typography>
                </CardContent>

                <CardActions sx={{ justifyContent: 'space-between', p: 3, pt: 0 }}>
                  <Button
                    variant="outlined"
                    startIcon={<EditIcon />}
                    onClick={() => handleEdit(product._id)}
                    sx={{ borderRadius: 2 }}
                  >
                    Sửa
                  </Button>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={() => handleDelete(product._id)}
                    sx={{ borderRadius: 2 }}
                  >
                    Xóa
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default MyProducts;