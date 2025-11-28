import client from './client';

export const fetchProducts = (params = {}) => client.get('/api/products', { params });
export const fetchProduct = (id) => client.get(`/api/products/${id}`);
export const createProduct = (payload) => client.post('/api/products', payload);
export const updateProduct = (id, payload) => client.put(`/api/products/${id}`, payload);
export const deleteProduct = (id) => client.delete(`/api/products/${id}`);

