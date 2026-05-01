import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' }
});

export const getArticles = () => api.get('/articles');
export const createArticle = (data) => api.post('/articles', data);
export const updateArticle = (id, data) => api.put(`/articles/${id}`, data);
export const deleteArticle = (id) => api.delete(`/articles/${id}`);

export const getPrix = () => api.get('/prix');
export const createPrix = (data) => api.post('/prix', data);
export const updatePrix = (id, data) => api.put(`/prix/${id}`, data);
export const deletePrix = (id) => api.delete(`/prix/${id}`);

export const getStats = () => api.get('/prix/stats');
export const getHistorique = () => api.get('/chat/historique');

export default api;