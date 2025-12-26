import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8082/api/menu';

export const fetchMenu = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

// Items (plats) – lecture simple des éléments du menu
export const fetchMenuItems = async () => {
  const res = await axios.get(`${API_URL}/items`);
  return res.data;
};

// Catégories
export const createCategory = async (data: { nom: string }, token?: string) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await axios.post(`${API_URL}/categories`, data, { headers });
  return res.data;
};
export const updateCategory = async (id: number, data: { nom: string }, token?: string) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await axios.put(`${API_URL}/categories/${id}`, data, { headers });
  return res.data;
};
export const deleteCategory = async (id: number, token?: string) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  await axios.delete(`${API_URL}/categories/${id}`, { headers });
};

// Articles
export const createMenuItem = async (data: any, token?: string) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await axios.post(`${API_URL}/items`, data, { headers });
  return res.data;
};
export const updateMenuItem = async (id: number, data: any, token?: string) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await axios.put(`${API_URL}/items/${id}`, data, { headers });
  return res.data;
};
export const deleteMenuItem = async (id: number, token?: string) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  await axios.delete(`${API_URL}/items/${id}`, { headers });
};

export const fetchCategories = async () => {
  const res = await axios.get(`${API_URL}/categories`);
  return res.data;
}; 