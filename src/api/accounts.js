import client from './client';

export const accountsApi = {
  create: (payload) => client.post('/api/v1/accounts', payload),
  getMine: () => client.get('/api/v1/accounts/my'),
  getById: (id) => client.get(`/api/v1/accounts/${id}`),
  getAll: (page = 0, size = 20) => client.get('/api/v1/accounts/all', { params: { page, size } }),
  updateStatus: (id, payload) => client.patch(`/api/v1/accounts/${id}/status`, payload),
};
