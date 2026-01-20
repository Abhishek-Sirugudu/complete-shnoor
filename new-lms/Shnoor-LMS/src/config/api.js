export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const ENDPOINTS = {
    SYNC_USER: `${API_BASE_URL}/api/sync-user`,
    CHATS: `${API_BASE_URL}/api/chats`,
    MESSAGES: `${API_BASE_URL}/api/messages`,
    MARK_READ: `${API_BASE_URL}/api/messages/mark-read`
};

export const SOCKET_URL = API_BASE_URL;