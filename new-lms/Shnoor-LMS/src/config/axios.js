import axios from 'axios';
import { auth } from '../auth/firebase';
import { API_BASE_URL } from './api';

// ✅ FIX: Append '/api' to the base URL so we don't have to type it every time
const api = axios.create({
    baseURL: `${API_BASE_URL}/api`, 
});

// Request Interceptor: Adds the Token to every request
api.interceptors.request.use(
    async (config) => {
        const user = auth.currentUser;
        if (user) {
            const token = await user.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;