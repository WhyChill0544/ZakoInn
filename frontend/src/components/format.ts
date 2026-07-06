import type { ConsumeRecord, Order, Room } from '../api'

export function formatMoney(value: number | string | null | undefined) {
  const number = Number(value || 0)
  return `¥${number.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 16)
}

export function roomPrice(room: Room) {
  return room.room_price ?? 0
}

export function orderAmount(order: Order) {
  return order.order_price ?? order.room_rate ?? 0
}

export function consumeAmount(record: ConsumeRecord) {
  if (record.consume_money !== undefined) return record.consume_money
  if (record.amount !== undefined) return record.amount
  return Number(record.unit_price || 0) * Number(record.consume_num || record.quantity || 0)
}

const statusTextMap: Record<string, string> = {
  available: '空闲',
  occupied: '已入住',
  cleaning: '打扫中',
  maintenance: '维修中',
  disabled: '停用',
  pending: '待入住',
  living: '已入住',
  checked_out: '已退房',
  cancelled: '取消',
  processing: '处理中',
  resolved: '已解决',
  closed: '已关闭',
}

const roomStatusCodeMap: Record<string, string> = {
  available: 'available',
  空闲: 'available',
  occupied: 'occupied',
  已入住: 'occupied',
  cleaning: 'cleaning',
  打扫中: 'cleaning',
  maintenance: 'maintenance',
  维修中: 'maintenance',
  维修: 'maintenance',
  disabled: 'disabled',
  停用: 'disabled',
}

export function displayStatus(status: string | null | undefined) {
  if (!status) return '未记录'
  return statusTextMap[status] || status
}

export function normalizeRoomStatus(status: string | null | undefined) {
  if (!status) return 'available'
  return roomStatusCodeMap[status] || status
}

export const roomStatusOptions = [
  { value: '', label: '全部状态' },
  { value: 'available', label: '空闲' },
  { value: 'occupied', label: '已入住' },
  { value: 'cleaning', label: '打扫中' },
  { value: 'maintenance', label: '维修中' },
  { value: 'disabled', label: '停用' },
]

export const roomStatusEditOptions = roomStatusOptions.filter((item) => item.value)
