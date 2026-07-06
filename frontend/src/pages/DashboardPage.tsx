import { useCallback, useEffect, useMemo, useState } from 'react'
import { BedDouble, CircleDollarSign, ClipboardList, DoorOpen, RefreshCw, ShieldAlert, TrendingUp } from 'lucide-react'
import { getDashboard, getOrders, getRooms, getRoomStatus } from '../api'
import type { DashboardOverview, Order, Room, RoomStatus } from '../api'
import { DataTable } from '../components/DataTable'
import { formatMoney, orderAmount, roomPrice } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'

interface DashboardPageProps {
  token: string
}

function statusBarClass(status: string) {
  if (status.includes('空闲') || status === 'available') return 'status-bar-available'
  if (status.includes('打扫') || status === 'cleaning') return 'status-bar-cleaning'
  if (status.includes('维修') || status === 'maintenance') return 'status-bar-maintenance'
  if (status.includes('入住') || status === 'occupied' || status === 'living') return 'status-bar-occupied'
  return 'status-bar-default'
}

function normalizeOrderStatus(status: string | null | undefined) {
  if (!status) return ''
  if (status === 'pending' || status.includes('待入住')) return 'pending'
  if (status === 'living' || status.includes('已入住') || status.includes('在住')) return 'living'
  if (status === 'checked_out' || status.includes('已退房')) return 'checked_out'
  return status
}

// 首页工作台：集中展示前台当天最需要看的经营数据。
export function DashboardPage({ token }: DashboardPageProps) {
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
  const pendingOrders = orders.filter((order) => normalizeOrderStatus(order.status_code || order.order_status) === 'pending').length
  const livingOrders = orders.filter((order) => normalizeOrderStatus(order.status_code || order.order_status) === 'living').length

  return (
    <div className="page-stack">
      {error ? <MessageBar text={error} tone="error" /> : null}
      <section className="hero-workbench">
        <div>
          <p className="section-kicker">PMS 工作台</p>
          <h2>宾馆运营看板：房态、入住与结算</h2>
          <p>数据来自后端真实接口，房态、订单和收入会随着数据库变化刷新。</p>
        </div>
        <button type="button" onClick={loadData}>
          <RefreshCw size={16} />
          刷新数据
        </button>
      </section>

      <div className="stat-grid">
        <StatCard label="今日入住" value={overview?.todayCheckins || 0} helper="办理入住订单" icon={ClipboardList} />
        <StatCard label="今日退房" value={overview?.todayCheckouts || 0} helper="完成结算订单" icon={DoorOpen} />
        <StatCard
          label="可用房间"
          value={`${overview?.availableRooms || 0}/${overview?.totalRooms || 0}`}
          helper="当前可安排入住"
          icon={BedDouble}
        />
        <StatCard
          label="入住率"
          value={`${Math.round(Number(overview?.occupancyRate || 0) * 100)}%`}
          helper="按当前房态计算"
          icon={TrendingUp}
        />
        <StatCard label="待处理投诉" value={overview?.pendingComplaints || 0} helper="需要跟进" icon={ShieldAlert} />
        <StatCard label="今日收入" value={formatMoney(overview?.todayRevenue)} helper="财务流水" icon={CircleDollarSign} />
      </div>

      {loading ? <MessageBar text="正在读取后端数据..." /> : null}

      <div className="dashboard-grid">
        <Panel title="房态看板" subtitle="Room status" variant="room">
          <div className="status-list">
            {roomStatuses.map((item) => {
              const status = item.room_status || item.status || 'default'
              const count = Number(item.count || 0)
              const percent = totalStatusCount ? Math.round((count / totalStatusCount) * 100) : 0
              return (
                <div className="status-row" key={status}>
                  <StatusBadge status={status} />
                  <div className={`bar ${statusBarClass(status)}`}><span style={{ width: `${percent}%` }} /></div>
                  <strong>{count} 间</strong>
                </div>
              )
            })}
            {!roomStatuses.length ? <div className="empty-state">暂无房态统计</div> : null}
          </div>
          <div className="hint-box">
            空闲房间可直接办理入住；打扫中房间需完成清洁后再安排住客。
          </div>
        </Panel>

        <Panel title="今日待办" subtitle="Front desk" variant="todo">
          <div className="todo-list">
            <div><strong>{pendingOrders}</strong><span>待入住订单</span></div>
            <div><strong>{livingOrders}</strong><span>当前在住订单</span></div>
            <div><strong>{overview?.pendingComplaints || 0}</strong><span>待处理投诉</span></div>
          </div>
        </Panel>
      </div>

      <Panel title="前台快捷工作" subtitle="Quick actions">
        <div className="quick-grid">
          <div><strong>先查房态</strong><span>确认空房、清洁和维修状态</span></div>
          <div><strong>再办入住</strong><span>登记实名信息、押金和预计退房时间</span></div>
          <div><strong>登记消费</strong><span>给在住订单添加客房商品消费</span></div>
          <div><strong>最后结算</strong><span>核对房费、押金、消费后退房</span></div>
        </div>
      </Panel>

      <Panel title="近期订单" subtitle="Recent orders">
        <DataTable
          headers={['订单号', '住客', '房间', '金额', '状态', '预计退房']}
          rows={orders.slice(0, 8).map((order) => [
            order.order_id,
            order.cust_name || '-',
            order.room_no || '-',
            formatMoney(orderAmount(order)),
            <StatusBadge key={order.order_id} status={order.status_code || order.order_status} />,
            order.expected_checkout_time ? String(order.expected_checkout_time).slice(0, 16).replace('T', ' ') : '-',
          ])}
        />
      </Panel>

      <Panel title="房间快速查看" subtitle="Rooms">
        <DataTable
          headers={['房号', '房型', '楼层', '价格', '状态']}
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
