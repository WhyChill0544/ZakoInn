import { useCallback, useEffect, useMemo, useState } from 'react'
import { BedDouble, CircleDollarSign, ClipboardList, DoorOpen, RefreshCw, ShieldAlert, TrendingUp } from 'lucide-react'
import { getDashboard, getOrders, getRooms, getRoomStatus } from '../api'
import type { DashboardOverview, Order, Room, RoomStatus } from '../api'
import { DataTable } from '../components/DataTable'
import { formatDateTime, formatMoney, orderAmount, orderStatus, roomPrice } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'
import { chooseText } from '../i18n'
import type { LanguageKey } from '../i18n'

interface DashboardPageProps {
  token: string
  language: LanguageKey
  onNavigate: (page: 'checkin' | 'checkout' | 'complaints' | 'rooms') => void
}

function statusColor(status: string) {
  if (status.includes('空闲') || status === 'available') return '#2f7a4f'
  if (status.includes('打扫') || status === 'cleaning') return '#2f6f91'
  if (status.includes('维修') || status === 'maintenance') return '#b0443a'
  if (status.includes('入住') || status === 'occupied' || status === 'living') return '#b98245'
  return '#6d7a72'
}

function normalizeOrderStatus(status: string | null | undefined) {
  if (!status) return ''
  if (status === 'pending' || status.includes('待入住')) return 'pending'
  if (status === 'living' || status.includes('已入住') || status.includes('在住')) return 'living'
  if (status === 'checked_out' || status.includes('已退房')) return 'checked_out'
  return status
}

// 首页工作台：集中展示前台当天最需要看的经营数据。
export function DashboardPage({ token, language, onNavigate }: DashboardPageProps) {
  const [overview, setOverview] = useState<DashboardOverview | null>(null)
  const [roomStatuses, setRoomStatuses] = useState<RoomStatus[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [overviewData, statusData, orderData, roomData] = await Promise.all([
        getDashboard(token),
        getRoomStatus(token),
        getOrders(token),
        getRooms(token),
      ])
      setOverview(overviewData || {})
      setRoomStatuses(statusData || [])
      setOrders(orderData || [])
      setRooms(roomData || [])
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '首页数据加载失败')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const totalStatusCount = useMemo(
    () => roomStatuses.reduce((sum, item) => sum + Number(item.count || 0), 0),
    [roomStatuses],
  )
  const pendingOrders = orders.filter((order) => normalizeOrderStatus(orderStatus(order)) === 'pending').length
  const livingOrders = orders.filter((order) => normalizeOrderStatus(orderStatus(order)) === 'living').length
  const availableRooms = roomStatuses.find((item) => (item.room_status || item.status || '').includes('空闲'))
  const availableRoomCount = Number(availableRooms?.count || overview?.availableRooms || 0)
  const availablePercent = totalStatusCount ? Math.round((availableRoomCount / totalStatusCount) * 100) : 0
  const busyRoomCount = Math.max(totalStatusCount - availableRoomCount, 0)
  const pieGradient = useMemo(() => {
    if (!roomStatuses.length || !totalStatusCount) return '#d9e5dd 0 360deg'

    var startDegree = 0
    return roomStatuses
      .map((item) => {
        const status = item.room_status || item.status || 'default'
        const count = Number(item.count || 0)
        const endDegree = startDegree + (count / totalStatusCount) * 360
        const segment = `${statusColor(status)} ${startDegree}deg ${endDegree}deg`
        startDegree = endDegree
        return segment
      })
      .join(', ')
  }, [roomStatuses, totalStatusCount])

  return (
    <div className="page-stack">
      {error ? <MessageBar text={error} tone="error" /> : null}
      <section className="hero-workbench">
        <div>
          <p className="section-kicker">{chooseText(language, 'PMS 工作台', 'PMS workspace')}</p>
          <h2>{chooseText(language, '宾馆运营看板：房态、入住与结算', 'Hotel operations: rooms, check-ins, and settlement')}</h2>
          <p>{chooseText(language, '数据来自后端真实接口，房态、订单和收入会随着数据库变化刷新。', 'Data comes from real backend APIs and updates with the database.')}</p>
        </div>
        <button type="button" onClick={loadData}>
          <RefreshCw size={16} />
          {chooseText(language, '刷新数据', 'Refresh data')}
        </button>
      </section>

      <div className="stat-grid">
        <StatCard label={chooseText(language, '今日入住', 'Today check-ins')} value={overview?.todayCheckins || 0} icon={ClipboardList} />
        <StatCard label={chooseText(language, '今日退房', 'Today checkouts')} value={overview?.todayCheckouts || 0} icon={DoorOpen} />
        <StatCard
          label={chooseText(language, '可用房间', 'Available rooms')}
          value={`${overview?.availableRooms || 0}/${overview?.totalRooms || 0}`}
          icon={BedDouble}
        />
        <StatCard
          label={chooseText(language, '入住率', 'Occupancy')}
          value={`${Math.round(Number(overview?.occupancyRate || 0) * 100)}%`}
          icon={TrendingUp}
        />
        <StatCard label={chooseText(language, '待处理投诉', 'Pending complaints')} value={overview?.pendingComplaints || 0} icon={ShieldAlert} />
        <StatCard label={chooseText(language, '今日收入', 'Today revenue')} value={formatMoney(overview?.todayRevenue)} icon={CircleDollarSign} />
      </div>

      {loading ? <MessageBar text={chooseText(language, '正在读取后端数据...', 'Loading backend data...')} /> : null}

      <div className="dashboard-grid">
        <Panel title={chooseText(language, '房态看板', 'Room status board')} subtitle="Room status" variant="room">
          <div className="status-pie-layout">
            <div className="status-pie" style={{ background: `conic-gradient(${pieGradient})` }}>
              <div>
                <strong>{totalStatusCount}</strong>
                <span>{chooseText(language, '间房', 'rooms')}</span>
              </div>
            </div>
            <div className="status-list">
              {roomStatuses.map((item) => {
                const status = item.room_status || item.status || 'default'
                const count = Number(item.count || 0)
                const percent = totalStatusCount ? Math.round((count / totalStatusCount) * 100) : 0
                return (
                  <div className="status-legend-row" key={status}>
                    <i style={{ background: statusColor(status) }} />
                    <StatusBadge status={status} />
                    <span>{percent}%</span>
                    <strong>{chooseText(language, `${count} 间`, `${count} rooms`)}</strong>
                  </div>
                )
              })}
              {!roomStatuses.length ? <div className="empty-state">{chooseText(language, '暂无房态统计', 'No room status data')}</div> : null}
            </div>
            <div className="room-advice-box">
              <div><span>{chooseText(language, '可用率', 'Availability')}</span><strong>{availablePercent}%</strong></div>
              <div><span>{chooseText(language, '需关注房间', 'Rooms needing attention')}</span><strong>{chooseText(language, `${busyRoomCount} 间`, `${busyRoomCount} rooms`)}</strong></div>
              <button type="button" onClick={() => onNavigate('rooms')}>{chooseText(language, '查看房间管理', 'View rooms')}</button>
            </div>
          </div>
          <div className="hint-box">
            {chooseText(language, '空闲房间可直接办理入住；待打扫房间需完成清洁后再安排住客。', 'Available rooms can be checked in directly; rooms waiting for cleaning should be finished first.')}
          </div>
        </Panel>

        <Panel title={chooseText(language, '今日待办', 'Today tasks')} subtitle="Front desk" variant="todo">
          <div className="todo-list">
            <button type="button" onClick={() => onNavigate('checkin')}><strong>{pendingOrders}</strong><span>{chooseText(language, '待入住订单', 'Pending check-ins')}</span></button>
            <button type="button" onClick={() => onNavigate('checkout')}><strong>{livingOrders}</strong><span>{chooseText(language, '当前在住订单', 'Current stay orders')}</span></button>
            <button type="button" onClick={() => onNavigate('complaints')}><strong>{overview?.pendingComplaints || 0}</strong><span>{chooseText(language, '待处理投诉', 'Pending complaints')}</span></button>
          </div>
        </Panel>
      </div>

      <Panel title={chooseText(language, '近期订单', 'Recent orders')} subtitle="Recent orders">
        <DataTable
          headers={[
            chooseText(language, '订单号', 'Order ID'),
            chooseText(language, '住客', 'Guest'),
            chooseText(language, '房间', 'Room'),
            chooseText(language, '金额', 'Amount'),
            chooseText(language, '状态', 'Status'),
            chooseText(language, '预计退房', 'Expected checkout'),
          ]}
          rows={orders.slice(0, 8).map((order) => [
            order.order_id,
            order.cust_name || '-',
            order.room_no || '-',
            formatMoney(orderAmount(order)),
            <StatusBadge key={order.order_id} status={orderStatus(order)} />,
            formatDateTime(order.expected_checkout_time),
          ])}
        />
      </Panel>

      <Panel title={chooseText(language, '房间快速查看', 'Quick room view')} subtitle="Rooms">
        <DataTable
          headers={[
            chooseText(language, '房号', 'Room no.'),
            chooseText(language, '房型', 'Room type'),
            chooseText(language, '楼层', 'Floor'),
            chooseText(language, '价格', 'Price'),
            chooseText(language, '状态', 'Status'),
          ]}
          rows={rooms.slice(0, 8).map((room) => [
            room.room_no,
            room.room_type || '-',
            room.floor || '-',
            formatMoney(roomPrice(room)),
            <StatusBadge key={room.room_no} status={room.room_status} />,
          ])}
        />
      </Panel>
    </div>
  )
}
