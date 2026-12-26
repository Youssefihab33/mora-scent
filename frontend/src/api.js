import axiosInstance, { setAuthToken } from './axiosInstance';

const toFormData = (payload) => {
	const formData = new FormData();
	Object.entries(payload).forEach(([key, value]) => {
		if (value === undefined || value === null) return;
		if (value instanceof File || value instanceof Blob) {
			formData.append(key, value);
		} else if (typeof value === 'boolean') {
			formData.append(key, value ? 'true' : 'false');
		} else {
			formData.append(key, String(value));
		}
	});
	return formData;
};

const extractErrorMessage = (error, fallback = 'Request failed') => {
	const data = error?.response?.data;
	if (!data) return error?.message || fallback;
	if (typeof data === 'string') return data;
	if (data.error) return data.error;
	if (data.detail) return data.detail;
	const firstKey = Object.keys(data)[0];
	if (firstKey) {
		const val = data[firstKey];
		return Array.isArray(val) ? val[0] : String(val);
	}
	return fallback;
};

const unwrapSettings = (data) => {
	if (Array.isArray(data)) return data[0] || null;
	if (Array.isArray(data?.results)) return data.results[0] || null;
	return data || null;
};

export const api = {
	// Auth (users app routers: /api/login/, /api/register/, /api/accounts/current/)
	login: async (email, password) => {
		try {
			const response = await axiosInstance.post('/auth/login/', { email, password });
			const { token, user } = response.data;
			if (token) setAuthToken(token);
			return { token, user };
		} catch (error) {
			const err = new Error(extractErrorMessage(error, 'Login failed'));
			err.response = error?.response;
			throw err;
		}
	},

	register: async (userData) => {
		try {
			const response = await axiosInstance.post('/auth/register/', userData);
			const { token, user } = response.data;
			if (token) setAuthToken(token);
			return { token, user };
		} catch (error) {
			const err = new Error(extractErrorMessage(error, 'Registration failed'));
			err.response = error?.response;
			throw err;
		}
	},

	logout: async () => {
		try {
			await axiosInstance.post('/auth/logout/');
		} catch {
			// Ignore network/token errors and still clear local state
		} finally {
			setAuthToken(null);
		}
	},

	getCurrentUser: async () => {
		const response = await axiosInstance.get('/auth/user/');
		return response.data;
	},

	updateCurrentUser: async (profileData) => {
		const body = profileData instanceof FormData || profileData.profile_picture instanceof File ? toFormData(profileData) : profileData;
		const response = await axiosInstance.patch('/auth/user/', body);
		return response.data;
	},

	// Catalog
	getProducts: async (params = {}) => {
		const cleanParams = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));
		const response = await axiosInstance.get('/products/', { params: cleanParams });
		return response.data;
	},

	getSimilarProducts: async (productId) => {
		const response = await axiosInstance.get(`/products/${productId}/similar/`);
		return response.data;
	},

	createProduct: async (productData) => {
		const body = productData instanceof FormData || productData.image instanceof File ? toFormData(productData) : productData;
		const response = await axiosInstance.post('/products/', body);
		return response.data;
	},

	updateProduct: async (id, productData) => {
		const body = productData instanceof FormData || productData.image instanceof File ? toFormData(productData) : productData;
		const response = await axiosInstance.patch(`/products/${id}/`, body);
		return response.data;
	},

	deleteProduct: async (id) => {
		await axiosInstance.delete(`/products/${id}/`);
	},

	getCategories: async () => {
		const response = await axiosInstance.get('/categories/');
		return response.data;
	},

	createCategory: async (categoryData) => {
		const response = await axiosInstance.post('/categories/', categoryData);
		return response.data;
	},

	deleteCategory: async (id) => {
		await axiosInstance.delete(`/categories/${id}/`);
	},

	// Orders
	createOrder: async (orderData) => {
		try {
			const hasReceipt = orderData instanceof FormData || orderData?.receipt instanceof File;
			const body = hasReceipt && !(orderData instanceof FormData) ? toFormData(orderData) : orderData;
			const response = await axiosInstance.post('/orders/', body);
			return response.data;
		} catch (error) {
			const err = new Error(extractErrorMessage(error, 'Order creation failed'));
			err.response = error?.response;
			throw err;
		}
	},

	getOrders: async () => {
		const response = await axiosInstance.get('/orders/');
		return response.data;
	},

	updateOrderStatus: async (orderId, status) => {
		const response = await axiosInstance.patch(`/orders/${orderId}/`, { status });
		return response.data;
	},

	// Reviews
	getReviews: async (productId) => {
		const params = productId ? { product: productId } : undefined;
		const response = await axiosInstance.get('/reviews/', { params });
		return response.data;
	},

	createReview: async (reviewData) => {
		try {
			const response = await axiosInstance.post('/reviews/', reviewData);
			return response.data;
		} catch (error) {
			const err = new Error(extractErrorMessage(error, 'Could not submit review'));
			err.response = error?.response;
			throw err;
		}
	},

	addReview: async (reviewData) => api.createReview(reviewData),

	// Store Settings
	getSettings: async () => {
		const response = await axiosInstance.get('/settings/');
		return response.data;
	},

	getStoreSettings: async () => {
		const data = await api.getSettings();
		return unwrapSettings(data);
	},

	updateSettings: async (id, settingsData) => {
		const response = await axiosInstance.patch(`/settings/${id}/`, settingsData);
		return response.data;
	},

	updateStoreSettings: async (settingsPayload) => {
		const id = settingsPayload?.id ?? 1;
		const response = await axiosInstance.patch(`/settings/${id}/`, settingsPayload);
		return response.data;
	},

	// Customers (Admin)
	getCustomers: async () => {
		const response = await axiosInstance.get('/customers/');
		return response.data;
	},

	updateCustomer: async (id, customerData) => {
		const response = await axiosInstance.patch(`/customers/${id}/`, customerData);
		return response.data;
	},

	// Coupons
	validateCoupon: async (code, subtotal) => {
		try {
			const response = await axiosInstance.post('/coupons/validate/', { code, subtotal });
			return response.data;
		} catch (error) {
			const err = new Error(extractErrorMessage(error, 'Invalid coupon code'));
			err.response = error?.response;
			throw err;
		}
	},

	getCoupons: async () => {
		const response = await axiosInstance.get('/coupons/');
		return response.data;
	},

	addCoupon: async (couponData) => {
		const response = await axiosInstance.post('/coupons/', couponData);
		return response.data;
	},

	deleteCoupon: async (id) => {
		await axiosInstance.delete(`/coupons/${id}/`);
	},

	// Shipping
	getShippingCompanies: async () => {
		const response = await axiosInstance.get('/shipping-companies/');
		return response.data;
	},

	createShippingCompany: async (data) => {
		const response = await axiosInstance.post('/shipping-companies/', data);
		return response.data;
	},

	updateShippingCompany: async (id, data) => {
		const response = await axiosInstance.patch(`/shipping-companies/${id}/`, data);
		return response.data;
	},

	getShippingZones: async () => {
		const response = await axiosInstance.get('/shipping-zones/');
		return response.data;
	},

	updateShippingZone: async (id, data) => {
		const response = await axiosInstance.patch(`/shipping-zones/${id}/`, data);
		return response.data;
	},

	// AI Chat
	chat: async (messages, lang) => {
		const response = await axiosInstance.post('/chat/', { messages, lang });
		return response.data;
	},
};
