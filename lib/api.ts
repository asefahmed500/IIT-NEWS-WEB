import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (add auth token if needed)
api.interceptors.request.use(
  (config) => {
    // Add user ID from localStorage if needed
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('currentUser');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          if (user && user._id) {
            config.headers['X-User-Id'] = user._id;
          }
        } catch (e) {
          console.error('Error parsing user from localStorage', e);
        }
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
