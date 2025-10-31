import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// ✅ THÊM INTERCEPTOR ĐỂ TỰ ĐỘNG THÊM TOKEN
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('🚀 API Request:', config.method?.toUpperCase(), config.url);
    console.log('🔐 Token included:', !!token);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ THÊM RESPONSE INTERCEPTOR ĐỂ XỬ LÝ LỖI
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('💥 API Error:', error.response?.status, error.response?.data);
    
    if (error.response?.status === 401) {
      console.log('🔐 Token hết hạn, xóa token và chuyển đến login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;