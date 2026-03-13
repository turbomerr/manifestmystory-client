import axios from 'axios'
import { supabase } from './supabase'

export type Language = 'tr' | 'en' | 'de'
export type PlanType = 'free' | 'one_time' | 'subscription'

export interface Interview {
  id: string
  user_id: string
  messages: { role: 'user' | 'assistant'; content: string }[]
  status: 'in_progress' | 'completed'
  language: Language
  created_at: string
}

export interface Story {
  id: string
  user_id: string
  interview_id: string
  content: string
  audio_url: string | null
  voice_id: string | null
  language: Language
  created_at: string
}

export interface Profile {
  id: string
  username: string | null
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: PlanType
  voice_credits: number
  created_at: string
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
})

api.interceptors.request.use(async config => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

export const authAPI = {
  getProfile: () => api.get<Profile>('/api/auth/profile'),
}

export const interviewAPI = {
  start: (language: Language) =>
    api.post<{ interviewId: string; message: string; questionNumber: number; totalQuestions: number; language: Language }>(
      '/api/interview/start',
      { language }
    ),
  sendMessage: (interviewId: string, content: string) =>
    api.post<{ message: string; completed: boolean; questionNumber: number; totalQuestions: number }>(
      '/api/interview/message',
      { interviewId, content }
    ),
  get: (id: string) => api.get<Interview>(`/api/interview/${id}`),
}

export const storyAPI = {
  generate: (interviewId: string) =>
    api.post<Story>('/api/story/generate', { interviewId }),
  list: () => api.get<Story[]>('/api/story'),
  get: (id: string) => api.get<Story>(`/api/story/${id}`),
}

export const voiceAPI = {
  clone: (audioBlob: Blob, storyId?: string) => {
    const formData = new FormData()
    formData.append('audio', audioBlob, 'voice-sample.webm')
    if (storyId) formData.append('storyId', storyId)
    return api.post<{ voiceId: string }>('/api/voice/clone', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  generate: (storyId: string, voiceId: string) =>
    api.post<{ audioUrl: string }>('/api/voice/generate', { storyId, voiceId }),
}

export const stripeAPI = {
  checkout: (planType: 'one_time' | 'subscription', storyId?: string) =>
    api.post<{ url: string }>('/api/stripe/checkout', { planType, storyId }),
}

export default api
