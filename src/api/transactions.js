import client from './client';

// crypto.randomUUID() is supported in all modern browsers (Chrome 92+,
// Firefox 95+, Safari 15.4+) — no uuid package dependency needed. This is
// the idempotency key Transaction Service's README describes: generated
// ONCE per logical transfer attempt, BEFORE the request fires, and reused
// verbatim if the request needs to be retried (e.g. after a network
// timeout) so the backend can recognize "this is the same transfer, not a
// new one" and avoid double-processing.
export function generateIdempotencyKey() {
  return crypto.randomUUID();
}

export const transactionsApi = {
  transfer: (payload, idempotencyKey) =>
    client.post('/api/v1/transactions/transfer', payload, {
      headers: { 'X-Idempotency-Key': idempotencyKey },
    }),

  deposit: (payload) => client.post('/api/v1/transactions/deposit', payload),

  getMine: (page = 0, size = 20) =>
    client.get('/api/v1/transactions/my', { params: { page, size } }),

  getByRef: (ref) => client.get(`/api/v1/transactions/${ref}`),
};
