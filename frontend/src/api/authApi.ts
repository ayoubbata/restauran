import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8082/api/auth';

export const register = async (data: { nom: string; email: string; password: string; adresse: string }) => {
  const res = await axios.post(`${API_URL}/register`, data);
  return res.data;
};

export const login = async (data: { email: string; password: string }) => {
  const res = await axios.post(`${API_URL}/login`, data);
  return res.data;
}; 