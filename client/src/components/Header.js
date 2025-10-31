import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  ListItemIcon,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PersonIcon from '@mui/icons-material/Person';
import LocalDrinkIcon from '@mui/icons-material/LocalDrink';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ProfileIcon from '@mui/icons-material/Person';
import OrderIcon from '@mui/icons-material/Receipt';
import AdminIcon from '@mui/icons-material/Settings';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);

  // 🎯 Load user và cart count từ localStorage khi component mount hoặc route thay đổi
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setUser(userData);
    
    // Giả lập số lượng giỏ hàng
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
  }, [location]); // Re-render khi route thay đổi

  // 🎯 Kiểm tra quyền admin/staff
  const isAdmin = () => {
    if (!user) return false;
    
    const authorizedEmails = [
      'admin@douong.com',
      'staff@douong.com', 
      'manager@douong.com',
      'nhanvien@douong.com'
    ];
    
    const authorizedRoles = ['admin', 'staff'];
    
    return authorizedEmails.includes(user.email) || authorizedRoles.includes(user.role);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    setUser(null);
    setAnchorEl(null);
    navigate('/');
    window.location.reload(); // 🔄 Force reload để đảm bảo state được cập nhật
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // 🎯 Hàm xử lý chuyển đến trang profile
  const handleProfileClick = () => {
    handleMenuClose(); // Đóng menu
    navigate('/profile'); // Chuyển đến trang profile
  };

  // 🎯 Hàm xử lý chuyển đến trang orders
  const handleOrdersClick = () => {
    handleMenuClose(); // Đóng menu
    navigate('/orders'); // Chuyển đến trang orders
  };

  // 🎯 Hàm xử lý chuyển đến trang admin
  const handleAdminClick = () => {
    handleMenuClose(); // Đóng menu
    navigate('/admin'); // Chuyển đến trang admin
  };

  return (
    <AppBar position="sticky" sx={{ backgroundColor: '#2E7D32' }}>
      <Toolbar>
        {/* 🏷 Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <LocalDrinkIcon sx={{ mr: 1, fontSize: 30 }} />
          <Typography
            variant="h5"
            component={Link}
            to="/"
            sx={{
              textDecoration: 'none',
              color: 'white',
              fontWeight: 'bold',
              fontFamily: 'cursive',
            }}
          >
            HoLo Drinks 🍹
          </Typography>
        </Box>

        {/* 🧭 Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            color="inherit"
            component={Link}
            to="/"
            sx={{ fontWeight: 'bold' }}
          >
            🏠 Trang Chủ
          </Button>

          {/* 📦 Menu cho Admin/Staff */}
          {user && isAdmin() && (
            <>
              <Button
                color="inherit"
                component={Link}
                to="/add"
                startIcon={<AdminPanelSettingsIcon />}
                sx={{ fontWeight: 'bold' }}
              >
                ➕ Thêm Đồ Uống
              </Button>
              <Button
                color="inherit"
                component={Link}
                to="/my-products"
                sx={{ fontWeight: 'bold' }}
              >
                📦 Sản Phẩm Của Tôi
              </Button>
            </>
          )}

          {/* 🛒 Giỏ hàng (cho tất cả user đã đăng nhập) */}
          {user && (
            <IconButton
              color="inherit"
              component={Link}
              to="/cart"
              sx={{ position: 'relative' }}
            >
              <Badge badgeContent={cartCount} color="error">
                <ShoppingCartIcon />
              </Badge>
            </IconButton>
          )}

          {/* 👤 User Menu */}
          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Avatar với ảnh đại diện */}
              <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                <Avatar 
                  src={user.avatar} 
                  sx={{ 
                    width: 40, 
                    height: 40, 
                    border: '2px solid white',
                    cursor: 'pointer'
                  }}
                >
                  <PersonIcon />
                </Avatar>
              </IconButton>
              
              {/* Tên user */}
              <Chip
                icon={<PersonIcon />}
                label={user.name || user.email}
                variant="outlined"
                onClick={handleMenuOpen}
                sx={{ 
                  color: 'white', 
                  borderColor: 'white',
                  cursor: 'pointer',
                  maxWidth: 200,
                  '& .MuiChip-label': {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }
                }}
              />
              
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{
                  sx: {
                    mt: 1.5,
                    minWidth: 200,
                    '& .MuiMenuItem-root': {
                      px: 2,
                      py: 1.5,
                    },
                  },
                }}
              >
                {/* 🎯 MENU ITEM PROFILE - ĐÃ SỬA */}
                <MenuItem onClick={handleProfileClick}>
                  <ListItemIcon>
                    <ProfileIcon fontSize="small" />
                  </ListItemIcon>
                  👤 Hồ sơ cá nhân
                </MenuItem>

                <MenuItem onClick={handleOrdersClick}>
                  <ListItemIcon>
                    <OrderIcon fontSize="small" />
                  </ListItemIcon>
                  📋 Đơn hàng của tôi
                </MenuItem>

                {isAdmin() && (
                  <MenuItem onClick={handleAdminClick}>
                    <ListItemIcon>
                      <AdminIcon fontSize="small" />
                    </ListItemIcon>
                    ⚙️ Quản trị
                  </MenuItem>
                )}

                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  Đăng xuất
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            // 🚀 Chưa đăng nhập
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                color="inherit"
                variant="outlined"
                component={Link}
                to="/login"
                sx={{ borderColor: 'white', color: 'white' }}
              >
                Đăng nhập
              </Button>
              <Button
                color="secondary"
                variant="contained"
                component={Link}
                to="/register"
                sx={{ backgroundColor: '#FF6B35' }}
              >
                Đăng ký
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;