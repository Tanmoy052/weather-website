import apiClient from './apiClient';

export const authService = {
  async register(data) {
    const response = await apiClient.post('/auth/register', data);
    if (response.data.data) {
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data.data;
  },

  async login(data) {
    const response = await apiClient.post('/auth/login', data);
    if (response.data.data) {
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data.data;
  },

  async logout() {
    await apiClient.post('/auth/logout');
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
  },

  async logoutAll() {
    await apiClient.post('/auth/logout-all');
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
  },

  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    if (response.data.data) {
      localStorage.setItem('user', JSON.stringify(response.data.data));
    }
    return response.data.data;
  },

  async changePassword(data) {
    return await apiClient.post('/auth/change-password', data);
  },

  getStoredUser() {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  }
};
