const API_PREFIX = '/api'

export interface LoginUser {
  id: number
  username: string
  name: string
  role: string
  phone?: string | null
}

export interface LoginResponse {
  token: string
  user: LoginUser
}

export interface DashboardOverview {
  todayCheckins?: number
  todayCheckouts?: number
  availableRooms?: number
  totalRooms?: number
  pendingComplaints?: number
  todayRevenue?: number | string
  occupancyRate?: number
}

export interface RoomStatus {
  room_status?: string
  status?: string
  count?: number | string
}

export interface Room {
  room_no: string
  room_type?: string
  room_status?: string
  floor?: number | string | null
  room_price?: number | string
  wifi?: string | null
}

export interface Order {
  order_id: number | string
  cust_name?: string | null
  room_no?: string | null
  order_status?: string | null
  order_price?: number | string | null
}

interface ApiEnvelope<T> {
  code?: number
  message?: string
  data?: T
}

interface RequestOptions {
  method?: string
  body?: unknown
  token?: string | null
}

// 统一封装请求：后端地址、JSON 解析、错误处理、token 传递都集中在这里。
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  // 后端中间件会读取 Authorization: Bearer token 来判断是否已登录。
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_PREFIX}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  let payload: ApiEnvelope<T>

  try {
    payload = (await response.json()) as ApiEnvelope<T>
  } catch {
    throw new Error('后端没有返回正确的 JSON 数据')
  }

  if (!response.ok || (payload.code !== undefined && payload.code >= 400)) {
    throw new Error(payload.message || `请求失败：${response.status}`)
  }

  return payload.data as T
}

export function login(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { username, password },
  })
}

export function getDashboard(token: string): Promise<DashboardOverview> {
  return request<DashboardOverview>('/dashboard', { token })
}

export function getRoomStatus(token: string): Promise<RoomStatus[]> {
  return request<RoomStatus[]>('/dashboard/room-status', { token })
}

export function getRooms(token: string): Promise<Room[]> {
  return request<Room[]>('/rooms', { token })
}

export function getOrders(token: string): Promise<Order[]> {
  return request<Order[]>('/orders', { token })
}

