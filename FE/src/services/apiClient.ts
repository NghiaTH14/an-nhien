import axios from 'axios';
import { message } from 'antd';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for centralized error reporting
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status;
    const errorMessage = error?.response?.data?.message || error.message || 'Đã có lỗi xảy ra';

    if (status === 401) {
      message.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      // Handle logout or redirect if needed
    } else if (status === 403) {
      message.error('Bạn không có quyền thực hiện hành động này.');
    } else if (status >= 500) {
      message.error(`Lỗi máy chủ: ${errorMessage}`);
    } else {
      message.error(errorMessage);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
