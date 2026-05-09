import axios from 'axios'

const API = axios.create({ baseURL: '/api' })

// Tasks
export const getTasks = (date) => API.get(`/tasks?date=${date}`)
export const createTask = (task) => API.post('/tasks', task)
export const updateTask = (id, data) => API.patch(`/tasks/${id}`, data)
export const deleteTask = (id) => API.delete(`/tasks/${id}`)

// Sessions
export const getSessions = () => API.get('/sessions')
export const startSession = () => API.post('/sessions')
export const endSession = (id) => API.patch(`/sessions/${id}/end`)

// Breaks
export const getBreaks = () => API.get('/breaks')
export const logBreak = (type, durationMins) => API.post('/breaks', { type, durationMins })

// Stats
export const getTodayStats = () => API.get('/stats/today')
export const getWeeklyStats = () => API.get('/stats/weekly')
export const updateStats = (data) => API.patch('/stats/today', data)
