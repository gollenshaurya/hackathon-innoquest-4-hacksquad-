/**
 * API Service
 * Centralized HTTP client for all API calls
 * Extensible for: request/response interceptors, caching, offline sync
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication endpoints
export const authAPI = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getCurrentUser: () => api.get('/auth/me'),
};

// Notes endpoints
export const notesAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/notes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Quiz endpoints
export const quizzesAPI = {
  generate: (title, description, notes, numQuestions = 5) =>
    api.post('/quizzes/generate', {
      title,
      description,
      notes,
      numQuestions,
    }),
  getQuiz: (quizId) => api.get(`/quizzes/${quizId}`),
  submitQuiz: (quizId, answers, timeTaken) =>
    api.post(`/quizzes/${quizId}/submit`, { answers, timeTaken }),
  getQuizzes: (createdBy = null) => {
    const params = createdBy ? { createdBy } : {};
    return api.get('/quizzes', { params });
  },
};

// Flashcards (Kuku) endpoints
export const flashcardsAPI = {
  generate: (notes, maxCards = 10) =>
    api.post('/flashcards/generate', { notes, maxCards }),
};

// Mindmap (Kuku) endpoints
export const mindmapAPI = {
  generate: (notes, maxBranches = 6) =>
    api.post('/mindmap/generate', { notes, maxBranches }),
};

// Leaderboard endpoints
export const leaderboardAPI = {
  getLeaderboard: (limit = 50, page = 1) =>
    api.get('/leaderboard', { params: { limit, page } }),
  getUserRank: (userId) => api.get(`/leaderboard/user-rank/${userId}`),
  getMyStats: () => api.get('/leaderboard/my-stats'),
};

export default api;
