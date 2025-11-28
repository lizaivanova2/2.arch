import client from './client';

export const createOrder = (payload) => client.post('/api/orders', payload);
export const fetchOrders = (userId) => client.get('/api/orders', { params: userId ? { userId } : {} });
export const fetchOrder = (id) => client.get(`/api/orders/${id}`);
export const updateStatus = (id, status) => client.put(`/api/orders/${id}/status`, { status });

