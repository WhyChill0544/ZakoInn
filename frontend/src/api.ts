const API_PREFIX = import.meta.env.BASE_URL + 'api'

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

export interface StaffUser {
  emp_id: number | string
  emp_name?: string
  emp_age?: number | string | null
  emp_sex?: string | null
  emp_post?: string
  emp_salary?: number | string | null
  emp_address?: string | null
  emp_phone?: string | null
  emp_account?: string
  emp_status?: string
  entry_time?: string | null
  leave_time?: string | null
}

export interface OperationLog {
  log_id: number | string
  emp_id?: number | string | null
  emp_name?: string | null
  emp_account?: string | null
  operate_type?: string | null
  operate_content?: string | null
  operate_time?: string | null
  ip_addr?: string | null
}

export interface UserFormData {
  name: string
  username: string
  password: string
  role: string
  phone?: string
  age?: string
  sex?: string
  salary?: string
  address?: string
}

export interface UserUpdateData {
  name?: string
  password?: string
  status?: string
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

export interface RepairRecord {
  repair_id: number | string
  room_no?: string
  cust_name?: string | null
  fault_title?: string | null
  fault_desc?: string | null
  repair_emp_id?: number | string | null
  status_code?: string | null
  status_name?: string | null
  submit_time?: string | null
  accept_time?: string | null
  finish_time?: string | null
}

export interface RepairFormData {
  roomNo: string
  categoryCode: string
  priority?: string
  faultTitle: string
  faultDesc: string
  contactPhone?: string
}

export interface CleanRecord {
  clean_id: number | string
  room_no?: string
  emp_id?: number | string | null
  emp_name?: string | null
  clean_time?: string | null
  clean_status?: string | null
  remark?: string | null
  room_status?: string | null
}

export interface CleanFormData {
  roomNo: string
  status?: string
  remark?: string
}

export interface RevenueRecord {
  income_date?: string
  stat_date?: string
  date?: string
  amount?: number | string
  revenue?: number | string
  total_income?: number | string
}

export interface Room {
  room_no: string
  room_type?: string
  room_status?: string
  floor?: number | string | null
  room_area?: number | string | null
  room_price?: number | string
  room_facility?: string | null
  wifi?: string | null
  fault_desc?: string | null
}

export interface Customer {
  cust_id: number | string
  cust_name?: string
  cust_age?: number | string | null
  cust_phone?: string
  cust_idcard?: string
  cust_sex?: string | null
  cust_remark?: string | null
  vip_level?: string | null
  vip_name?: string | null
  create_time?: string
}

export interface Order {
  order_id: number | string
  cust_id?: number | string
  cust_name?: string | null
  cust_phone?: string | null
  room_no?: string | null
  room_type?: string | null
  order_status?: string | null
  status_code?: string | null
  status?: string | null
  status_name?: string | null
  order_price?: number | string | null
  room_rate?: number | string | null
  deposit?: number | string | null
  order_create_time?: string | null
  order_re_checkin?: string | null
  expected_checkout_time?: string | null
  order_act_checkin?: string | null
  order_act_checkout?: string | null
  incomes?: IncomeRecord[]
  consumes?: ConsumeRecord[]
}

export interface OrderUpdateData {
  roomNo?: string
  expectedCheckoutTime?: string
  orderPrice?: string
  deposit?: string
  status?: string
}

export interface ConsumeRecord {
  consume_id: number | string
  order_id?: number | string
  room_no?: string | null
  goods_id?: number | string
  goods_name?: string | null
  consume_num?: number | string
  quantity?: number | string
  unit_price?: number | string
  consume_money?: number | string
  amount?: number | string
  consume_time?: string | null
}

export interface IncomeRecord {
  income_id?: number | string
  order_id?: number | string
  amount?: number | string
  income_amount?: number | string
  income_time?: string | null
  remark?: string | null
}

export interface Complaint {
  comp_id: number | string
  cust_id?: number | string | null
  cust_name?: string | null
  status_code?: string | null
  complaint_status?: string | null
  status?: string | null
  status_name?: string | null
  comp_desc?: string
  emp_id?: number | string | null
  res_desc?: string | null
  submit_time?: string | null
  handle_time?: string | null
}

export interface RoomFormData {
  roomNo: string
  roomType: string
  floor?: string
  price: string
  status?: string
  area?: string
  facility?: string
  wifi?: string
}

export interface CustomerFormData {
  name: string
  phone: string
  idNo: string
  sex?: string
  age?: string
  vipLevel?: string
  remark?: string
}

export interface CheckInFormData {
  cust_name?: string
  cust_phone?: string
  cust_idcard: string
  cust_sex?: string
  cust_age?: string
  room_no: string
  checkout_time: string
  depositAmount?: string
}

export interface FeeFormData {
  orderId: string
  roomNo: string
  goodsId: string
  quantity: string
}

export interface ComplaintFormData {
  customerId?: string
  customerName?: string
  title?: string
  content: string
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
  query?: Record<string, string | number | null | undefined>
}

function buildQuery(query?: RequestOptions['query']) {
  if (!query) return ''

  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  })

  const queryString = params.toString()
  return queryString ? `?${queryString}` : ''
}

// 统一封装请求，页面组件只关心业务数据，不重复处理 token、JSON 和错误。
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, query } = options
  const headers: Record<string, string> = { Accept: 'application/json' }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${API_PREFIX}${path}${buildQuery(query)}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('无法连接后端，请先在项目根目录运行 npm start')
  }

  let payload: ApiEnvelope<T>
  try {
    payload = (await response.json()) as ApiEnvelope<T>
  } catch {
    throw new Error('后端没有返回正确的 JSON 数据')
  }

  if (!response.ok || (payload.code !== undefined && payload.code >= 400)) {
    throw new Error(payload.message || `请求失败，状态码 ${response.status}`)
  }

  return payload.data as T
}

export function login(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { username, password },
  })
}

export function getUsers(token: string, keyword?: string): Promise<StaffUser[]> {
  return request<StaffUser[]>('/user', { token, query: { keyword } })
}

export function createUser(token: string, data: UserFormData): Promise<StaffUser> {
  return request<StaffUser>('/user', { token, method: 'POST', body: data })
}

export function updateUser(token: string, id: string | number, data: UserUpdateData): Promise<StaffUser> {
  return request<StaffUser>(`/user/${id}`, { token, method: 'PATCH', body: data })
}

export function getOperationLogs(token: string, query?: RequestOptions['query']): Promise<OperationLog[]> {
  return request<OperationLog[]>('/logs', { token, query })
}

export function getRepairs(token: string, query?: RequestOptions['query']): Promise<RepairRecord[]> {
  return request<RepairRecord[]>('/repairs', { token, query })
}

export function createRepair(token: string, data: RepairFormData): Promise<RepairRecord> {
  return request<RepairRecord>('/repairs', { token, method: 'POST', body: data })
}

export function handleRepair(token: string, id: string | number, status: string, resultDesc?: string): Promise<RepairRecord> {
  return request<RepairRecord>(`/repairs/${id}/handle`, {
    token,
    method: 'PATCH',
    body: { status, resultDesc },
  })
}

export function updateRepairRemark(token: string, id: string | number, remark: string): Promise<RepairRecord> {
  return request<RepairRecord>(`/repairs/${id}/remark`, {
    token,
    method: 'PATCH',
    body: { remark },
  })
}

export function getCleanRecords(token: string, query?: RequestOptions['query']): Promise<CleanRecord[]> {
  return request<CleanRecord[]>('/cleaning', { token, query })
}

export function createCleanRecord(token: string, data: CleanFormData): Promise<CleanRecord> {
  return request<CleanRecord>('/cleaning', { token, method: 'POST', body: data })
}

export function resolveCleanRecord(token: string, id: string | number, remark?: string): Promise<CleanRecord> {
  return request<CleanRecord>(`/cleaning/${id}/resolve`, {
    token,
    method: 'PATCH',
    body: { remark },
  })
}

export function updateCleanRemark(token: string, id: string | number, remark: string): Promise<CleanRecord> {
  return request<CleanRecord>(`/cleaning/${id}/remark`, {
    token,
    method: 'PATCH',
    body: { remark },
  })
}

export function getDashboard(token: string): Promise<DashboardOverview> {
  return request<DashboardOverview>('/dashboard', { token })
}

export function getRoomStatus(token: string): Promise<RoomStatus[]> {
  return request<RoomStatus[]>('/dashboard/room-status', { token })
}

export function getRevenue(token: string): Promise<RevenueRecord[]> {
  return request<RevenueRecord[]>('/dashboard/revenue', { token })
}

export function getRooms(token: string, query?: RequestOptions['query']): Promise<Room[]> {
  return request<Room[]>('/rooms', { token, query })
}

export function createRoom(token: string, data: RoomFormData): Promise<Room> {
  return request<Room>('/rooms', { token, method: 'POST', body: data })
}

export function updateRoom(token: string, roomNo: string, data: RoomFormData): Promise<Room> {
  return request<Room>(`/rooms/${encodeURIComponent(roomNo)}`, {
    token,
    method: 'PATCH',
    body: data,
  })
}

export function updateRoomStatus(token: string, roomNo: string, status: string, remark?: string) {
  return request<Room>(`/rooms/${encodeURIComponent(roomNo)}/status`, {
    token,
    method: 'PATCH',
    body: { status, remark },
  })
}

export function deleteRoom(token: string, roomNo: string) {
  return request<{ room_no: string }>(`/rooms/${encodeURIComponent(roomNo)}`, {
    token,
    method: 'DELETE',
  })
}

export function getCustomers(token: string, keyword?: string): Promise<Customer[]> {
  return request<Customer[]>('/customers', { token, query: { keyword } })
}

export function createCustomer(token: string, data: CustomerFormData): Promise<Customer> {
  return request<Customer>('/customers', { token, method: 'POST', body: data })
}

export function updateCustomer(token: string, id: string | number, data: CustomerFormData): Promise<Customer> {
  return request<Customer>(`/customers/${id}`, { token, method: 'PATCH', body: data })
}

export function getOrders(token: string, query?: RequestOptions['query']): Promise<Order[]> {
  return request<Order[]>('/orders', { token, query })
}

export function getOrderDetail(token: string, orderId: string | number): Promise<Order> {
  return request<Order>(`/orders/${orderId}`, { token })
}

export function updateOrder(token: string, orderId: string | number, data: OrderUpdateData): Promise<Order> {
  return request<Order>(`/orders/${orderId}`, { token, method: 'PATCH', body: data })
}

export function cancelOrder(token: string, orderId: string | number): Promise<Order> {
  return request<Order>(`/orders/${orderId}/cancel`, { token, method: 'POST', body: {} })
}

export function getCheckIns(token: string, query?: RequestOptions['query']): Promise<Order[]> {
  return request<Order[]>('/checkins', { token, query })
}

export function createCheckIn(token: string, data: CheckInFormData): Promise<Order> {
  return request<Order>('/checkins', { token, method: 'POST', body: data })
}

export function checkoutOrder(token: string, orderId: string | number): Promise<Order> {
  return request<Order>(`/checkins/${orderId}/checkout`, {
    token,
    method: 'POST',
    body: {},
  })
}

export function getFees(token: string, orderId?: string): Promise<ConsumeRecord[]> {
  return request<ConsumeRecord[]>('/fees', { token, query: { orderId } })
}

export function createFee(token: string, data: FeeFormData): Promise<ConsumeRecord> {
  return request<ConsumeRecord>('/fees', { token, method: 'POST', body: data })
}

export function updateFee(token: string, consumeId: string | number, data: { quantity?: string; amount?: string }) {
  return request<ConsumeRecord>(`/fees/${consumeId}`, { token, method: 'PATCH', body: data })
}

export function deleteFee(token: string, consumeId: string | number) {
  return request<{ consume_id: string | number }>(`/fees/${consumeId}`, { token, method: 'DELETE' })
}

export function getComplaints(token: string): Promise<Complaint[]> {
  return request<Complaint[]>('/complaints', { token })
}

export function createComplaint(token: string, data: ComplaintFormData): Promise<Complaint> {
  return request<Complaint>('/complaints', { token, method: 'POST', body: data })
}

export function handleComplaint(token: string, complaintId: string | number, handleResult: string) {
  return request<Complaint>(`/complaints/${complaintId}/handle`, {
    token,
    method: 'POST',
    body: { handleResult },
  })
}
