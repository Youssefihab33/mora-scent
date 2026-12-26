import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/';
export const AUTH_TOKEN_KEY = 'token';

const axiosInstance = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		'Content-Type': 'application/json',
	},
});

export const setAuthToken = (token) => {
	if (token) {
		localStorage.setItem(AUTH_TOKEN_KEY, token);
		axiosInstance.defaults.headers.common.Authorization = `Token ${token}`;
	} else {
		localStorage.removeItem(AUTH_TOKEN_KEY);
		delete axiosInstance.defaults.headers.common.Authorization;
	}
};

axiosInstance.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem(AUTH_TOKEN_KEY);
		if (token) {
			config.headers.Authorization = `Token ${token}`;
		}
		// Let Axios/browser set multipart boundary when uploading FormData
		if (config.data instanceof FormData) {
			delete config.headers['Content-Type'];
		}
		return config;
	},
	(error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			localStorage.removeItem(AUTH_TOKEN_KEY);
			delete axiosInstance.defaults.headers.common.Authorization;
			window.dispatchEvent(new Event('auth:unauthorized'));
		}
		return Promise.reject(error);
	},
);

export default axiosInstance;
