import axios from 'axios'
import { mockApi } from './mockApi'

const API_BASE_URL = 'http://localhost:8000/api'
const USE_MOCK = true // Переключатель для тестирования

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Реальный API
const realApi = {
    startInterview: (candidateData: any) =>
        api.post('/interviews/start/', candidateData),

    submitSolution: (interviewId: string, code: string) =>
        api.post(`/interviews/${interviewId}/submit/`, { code }),

    getInterviewStatus: (interviewId: string) =>
        api.get(`/interviews/${interviewId}/status/`),
}

// Выбираем какой API использовать
export const interviewApi = USE_MOCK ? mockApi : realApi

console.log(`Using ${USE_MOCK ? 'MOCK' : 'REAL'} API`)