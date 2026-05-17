import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { RefreshResponse } from '../types/auth';

const axiosInstance = axios.create({
    baseURL: 'http://127.0.0.1:8000',
    timeout: 10000,
});

const refreshAxios = axios.create({
    baseURL: 'http://127.0.0.1:8000',
    timeout: 10000,
});

interface RetryConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const clearAuthAndRedirect = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth_user');

    window.location.href = '/login';
};

axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

axiosInstance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as RetryConfig | undefined;

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem('refresh_token');

            if (!refreshToken) {
                clearAuthAndRedirect();
                return Promise.reject(error);
            }

            try {
                const response = await refreshAxios.post<RefreshResponse>('/auth/refresh', {
                    refreshToken,
                });

                const newAccessToken = response.data.access_token;

                localStorage.setItem('auth_token', newAccessToken);

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

                return axiosInstance(originalRequest);
            } catch (refreshError) {
                clearAuthAndRedirect();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;