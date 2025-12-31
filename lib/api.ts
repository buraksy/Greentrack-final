import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface Company {
  id: number
  name: string
  sector: string
  created_at: string
}

export interface EmissionRecord {
  id: number
  company_id: number
  date: string
  scope_1_co2e: number
  scope_2_co2e: number
  scope_3_co2e: number
  total_emissions: number
  energy_kwh: number
  target_reduction_percent: number
  actual_reduction_percent: number
  created_at: string
}

export interface DashboardStats {
  total_companies: number
  total_emissions: number
  total_energy_kwh: number
  average_reduction: number
  companies_by_sector: Record<string, number>
  top_companies: Array<{
    name: string
    sector: string
    total_emissions: number
  }>
  recent_activity: Array<{
    company: string
    date: string
    emissions: number
    reduction: number
  }>
  trends: {
    labels: string[]
    data: number[]
  }
}

export interface TrendData {
  labels: string[]
  emissions: number[]
  energy: number[]
  reduction: number[]
}

export interface DistributionData {
  labels: string[]
  data: number[]
  counts?: number[]
}

// Dashboard API
export const getDashboardStats = async (
  sector?: string,
  startDate?: string,
  endDate?: string
): Promise<DashboardStats> => {
  const params = new URLSearchParams()
  if (sector) params.append('sector', sector)
  if (startDate) params.append('start_date', startDate)
  if (endDate) params.append('end_date', endDate)
  
  const response = await api.get(`/api/dashboard/stats?${params.toString()}`)
  return response.data
}

// Companies API
export const getCompanies = async (
  skip = 0,
  limit = 100,
  sector?: string,
  search?: string
): Promise<Company[]> => {
  const params = new URLSearchParams()
  params.append('skip', skip.toString())
  params.append('limit', limit.toString())
  if (sector) params.append('sector', sector)
  if (search) params.append('search', search)
  
  const response = await api.get(`/api/companies?${params.toString()}`)
  return response.data
}

export const getCompany = async (id: number): Promise<Company> => {
  const response = await api.get(`/api/companies/${id}`)
  return response.data
}

export const createCompany = async (data: {
  name: string
  sector: string
}): Promise<Company> => {
  const response = await api.post('/api/companies', data)
  return response.data
}

// Emissions API
export const getEmissions = async (
  skip = 0,
  limit = 100,
  companyId?: number,
  startDate?: string,
  endDate?: string
): Promise<EmissionRecord[]> => {
  const params = new URLSearchParams()
  params.append('skip', skip.toString())
  params.append('limit', limit.toString())
  if (companyId) params.append('company_id', companyId.toString())
  if (startDate) params.append('start_date', startDate)
  if (endDate) params.append('end_date', endDate)
  
  const response = await api.get(`/api/emissions?${params.toString()}`)
  return response.data
}

export const createEmissionRecord = async (data: any): Promise<EmissionRecord> => {
  const response = await api.post('/api/emissions', data)
  return response.data
}

// Analytics API
export const getTrends = async (period: 'day' | 'week' | 'month' | 'year' = 'month'): Promise<TrendData> => {
  const response = await api.get(`/api/analytics/trends?period=${period}`)
  return response.data
}

export const getDistribution = async (by: 'sector' | 'company' = 'sector'): Promise<DistributionData> => {
  const response = await api.get(`/api/analytics/distribution?by=${by}`)
  return response.data
}

// AI API
export const queryAI = async (query: string): Promise<string> => {
  try {
    // Check for API key in localStorage
    const apiKey = localStorage.getItem('gemini_api_key')
    const response = await api.post('/api/ai/query', { 
      query,
      api_key: apiKey || undefined 
    })
    if (response.data && response.data.response) {
      return response.data.response
    }
    throw new Error('Geçersiz yanıt formatı')
  } catch (error: any) {
    console.error('AI API hatası:', error)
    if (error.response) {
      throw new Error(error.response.data?.detail || 'AI servisi hatası')
    }
    throw new Error('Bağlantı hatası. Backend çalışıyor mu?')
  }
}

export const getAIResponse = async (prompt: string): Promise<string> => {
  return queryAI(prompt)
}

