import api from './api';

export const orderService = {
  // Tạo đơn hàng mới
  createOrder: async (orderData) => {
    try {
      console.log('🛒 Sending order data:', orderData);
      const response = await api.post('/orders', orderData);
      return response.data;
    } catch (error) {
      console.error('💥 Create order service error:', error);
      throw error;
    }
  },

  // Lấy danh sách đơn hàng của user
  getUserOrders: async () => {
    try {
      const response = await api.get('/orders/user');
      return response.data;
    } catch (error) {
      console.error('💥 Get user orders service error:', error);
      throw error;
    }
  },

  // Lấy chi tiết đơn hàng
  getOrderById: async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error('💥 Get order by ID service error:', error);
      throw error;
    }
  },

  // Test API connection
  testEndpoint: async () => {
    try {
      const response = await api.get('/orders/test/endpoint');
      return response.data;
    } catch (error) {
      console.error('💥 Test endpoint error:', error);
      throw error;
    }
  }
};