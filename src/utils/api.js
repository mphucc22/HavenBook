import axios from 'axios';
const BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const api = axios.create({ baseURL: BASE });

export const authAPI = {
  login: async (email, password) => {
    const r = await api.get(`/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
    if (!r.data.length) throw new Error('Email hoặc mật khẩu không đúng');
    return r.data[0];
  },
  register: async (data) => {
    const exists = await api.get(`/users?email=${encodeURIComponent(data.email)}`);
    if (exists.data.length) throw new Error('Email đã được sử dụng');
    const r = await api.post('/users', { ...data, role: 'user', createdAt: new Date().toISOString() });
    return r.data;
  }
};

export const booksAPI = {
  getAll: (q='') => api.get(`/books${q}`),
  getById: id => api.get(`/books/${id}`),
  create: d => api.post('/books', { ...d, createdAt: new Date().toISOString() }),
  update: (id,d) => api.put(`/books/${id}`, d),
  delete: id => api.delete(`/books/${id}`)
};

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getById: id => api.get(`/categories/${id}`),
  create: d => api.post('/categories', { ...d, createdAt: new Date().toISOString() }),
  update: (id,d) => api.put(`/categories/${id}`, d),
  delete: id => api.delete(`/categories/${id}`)
};

export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: id => api.get(`/users/${id}`),
  create: d => api.post('/users', { ...d, createdAt: new Date().toISOString() }),
  update: (id,d) => api.put(`/users/${id}`, d),
  delete: id => api.delete(`/users/${id}`)
};

export const ordersAPI = {
  getAll: () => api.get('/orders'),
  getByUser: uid => api.get(`/orders?userId=${uid}`),
  getById: id => api.get(`/orders/${id}`),
  create: d => api.post('/orders', { ...d, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }),
  update: (id,d) => api.put(`/orders/${id}`, { ...d, updatedAt: new Date().toISOString() }),
  delete: id => api.delete(`/orders/${id}`)
};

export const cartAPI = {
  getByUser: uid => api.get(`/carts?userId=${uid}`),
  create: d => api.post('/carts', d),
  update: (id,d) => api.put(`/carts/${id}`, d)
};

export const loyaltyAPI = {
  getByPhone: phone => api.get(`/loyalty?phone=${encodeURIComponent(phone)}`),
  create: d => api.post('/loyalty', d),
  update: (id, d) => api.put(`/loyalty/${id}`, d)
};

export const couponsAPI = {
  getAll: () => api.get('/coupons'),
  getByCode: code => api.get(`/coupons?code=${encodeURIComponent(code)}`),
  getActive: () => api.get('/coupons?active=true'),
  create: d => api.post('/coupons', { ...d, usedCount: 0, createdAt: new Date().toISOString() }),
  update: (id, d) => api.put(`/coupons/${id}`, d),
  delete: id => api.delete(`/coupons/${id}`)
};
