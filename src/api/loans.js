import client from './client';

export const loansApi = {
  apply: (payload) => client.post('/api/v1/loans/apply', payload),
  getMine: (page = 0, size = 20) => client.get('/api/v1/loans/my', { params: { page, size } }),
  getByRef: (ref) => client.get(`/api/v1/loans/${ref}`),
  getPending: (page = 0, size = 20) => client.get('/api/v1/loans/pending', { params: { page, size } }),
  approve: (ref) => client.patch(`/api/v1/loans/${ref}/approve`),
  reject: (ref, payload) => client.patch(`/api/v1/loans/${ref}/reject`, payload),
  disburse: (ref) => client.post(`/api/v1/loans/${ref}/disburse`),
};
