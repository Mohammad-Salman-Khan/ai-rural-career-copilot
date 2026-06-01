import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  changePassword: (data) => api.post('/auth/change-password', data),
}

export const resumesAPI = {
  list: () => api.get('/resumes/'),
  create: (data) => api.post('/resumes/', data),
  get: (id) => api.get(`/resumes/${id}`),
  update: (id, data) => api.put(`/resumes/${id}`, data),
  delete: (id) => api.delete(`/resumes/${id}`),
  checkATS: (id) => api.post(`/resumes/${id}/ats-check`),
}

export const roadmapsAPI = {
  list: () => api.get('/roadmaps/'),
  generate: (data) => api.post('/roadmaps/generate', data),
  get: (id) => api.get(`/roadmaps/${id}`),
  delete: (id) => api.delete(`/roadmaps/${id}`),
}

export const internshipsAPI = {
  list: (search) => api.get('/internships/', { params: { search } }),
  create: (data) => api.post('/internships/', data),
  delete: (id) => api.delete(`/internships/${id}`),
  getApplications: (status) => api.get('/internships/applications', { params: { status } }),
  createApplication: (data) => api.post('/internships/applications', data),
  updateApplication: (id, data) => api.put(`/internships/applications/${id}`, data),
}

export const interviewsAPI = {
  list: () => api.get('/interviews/'),
  createSession: (data) => api.post('/interviews/sessions', data),
  getSession: (id) => api.get(`/interviews/sessions/${id}`),
  getQuestions: (id) => api.get(`/interviews/sessions/${id}/questions`),
  submitAnswer: (sessionId, data) => api.post(`/interviews/sessions/${sessionId}/answer`, data),
  getResults: (id) => api.get(`/interviews/sessions/${id}/results`),
}

export const communicationAPI = {
  getChallenges: () => api.get('/communication/challenges'),
  generateChallenge: (type) => api.post(`/communication/challenges/generate?challenge_type=${type}`),
  submitChallenge: (data) => api.post('/communication/challenges/submit', data),
  getVocabulary: () => api.get('/communication/vocabulary'),
  addVocabulary: (data) => api.post('/communication/vocabulary', data),
  markWordLearned: (id) => api.put(`/communication/vocabulary/${id}/learned`),
  getAnalytics: () => api.get('/communication/analytics'),
}

export const scholarshipsAPI = {
  list: (params) => api.get('/scholarships/', { params }),
  get: (id) => api.get(`/scholarships/${id}`),
  checkEligibility: (data) => api.post('/scholarships/check-eligibility', data),
}

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  listUsers: (skip, limit) => api.get('/admin/users', { params: { skip, limit } }),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  createScholarship: (data) => api.post('/admin/scholarships', data),
}
