import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' }
});

export const resumeAPI = {
  upload: (formData) => API.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  list: () => API.get('/resumes/'),
  get: (id) => API.get(`/resumes/${id}`),
  delete: (id) => API.delete(`/resumes/${id}`)
};

export const jobAPI = {
  create: (data) => API.post('/jobs/', data),
  list: () => API.get('/jobs/'),
  get: (id) => API.get(`/jobs/${id}`),
  delete: (id) => API.delete(`/jobs/${id}`)
};

export const matchAPI = {
  single: (data) => API.post('/match/resume-job', data),
  bulk: (data) => API.post('/match/bulk', data),
  rankings: (jobId) => API.get(`/match/rankings/${jobId}`),
  gapAnalysis: (matchId) => API.get(`/match/gap-analysis/${matchId}`),
  dashboardStats: () => API.get('/match/dashboard/stats')
};

export default API;
