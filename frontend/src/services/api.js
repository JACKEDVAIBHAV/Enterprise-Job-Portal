import axios from 'axios';

const api = axios.create({
    baseURL: '',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authAPI = {
    login: (data) => api.post('/api/auth/login', data),
    register: (data) => api.post('/api/auth/register', data),
};

// Jobs API
export const jobsAPI = {
    getAll: (params) => api.get('/api/jobs', { params }),
    getById: (id) => api.get(`/api/jobs/${id}`),
    search: (query, params) => api.get('/api/jobs/search', { params: { q: query, ...params } }),
    create: (data) => api.post('/api/jobs', data),
    update: (id, data) => api.put(`/api/jobs/${id}`, data),
    delete: (id) => api.delete(`/api/jobs/${id}`),
    getMyJobs: () => api.get('/api/jobs/my-jobs'),
    updateStatus: (id, status) => api.patch(`/api/jobs/${id}/status`, null, { params: { status } }),
};

// Applications API
export const applicationsAPI = {
    apply: (data) => api.post('/api/applications', data),
    getMyApplications: (params) => api.get('/api/applications', { params }),
    getForJob: (jobId, params) => api.get(`/api/applications/job/${jobId}`, { params }),
    getById: (id) => api.get(`/api/applications/${id}`),
    updateStatus: (id, status) => api.patch(`/api/applications/${id}/status`, null, { params: { status } }),
    withdraw: (id) => api.delete(`/api/applications/${id}`),
};

// Users API
export const usersAPI = {
    getProfile: () => api.get('/api/users/profile'),
    updateProfile: (data) => api.put('/api/users/profile', data),
    addSkills: (skillIds) => api.post('/api/users/skills', skillIds),
    removeSkill: (skillId) => api.delete(`/api/users/skills/${skillId}`),
};

// Skills API
export const skillsAPI = {
    getAll: () => api.get('/api/skills'),
    getById: (id) => api.get(`/api/skills/${id}`),
    getByCategory: (category) => api.get(`/api/skills/category/${category}`),
    search: (query) => api.get('/api/skills/search', { params: { q: query } }),
    getCategories: () => api.get('/api/skills/categories'),
};

// Recommendations API
export const recommendationsAPI = {
    getJobs: (limit = 10) => api.get('/api/recommend/jobs', { params: { limit } }),
    getCandidates: (jobId, limit = 10) => api.get(`/api/recommend/candidates/${jobId}`, { params: { limit } }),
};
