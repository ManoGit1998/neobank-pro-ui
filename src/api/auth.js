import client from './client';

export const authApi = {
  register: (payload) => client.post('/api/v1/auth/register', payload),
  login: (payload) => client.post('/api/v1/auth/login', payload),
  logout: () => client.post('/api/v1/auth/logout'),
  changePassword: (payload) => client.post('/api/v1/auth/change-password', payload),
};
