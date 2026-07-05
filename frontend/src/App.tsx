import { useCallback, useEffect, useMemo, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import {
  getDashboard,
  getOrders,
  getRooms,
  getRoomStatus,
  login,
} from './api'
import type {
  DashboardOverview,
  LoginUser,
  Order,
  Room,
  RoomStatus,
} from './api'
import './App.css'

const TOKEN_KEY = 'zakoinn_token'
const USER_KEY = 'zakoinn_user'

type NavKey = 'home' | 'rooms' | 'checkin' | 'orders' | 'checkout' | 'complaints'
type StatTone = 'gold' | 'coral' | 'green' | 'rose' | 'amber' | 'emerald'

interface NavigationItem {
  key: NavKey
  label: string
  icon: string
}

const navigationItems: NavigationItem[] = [
  { key: 'home', label: '首页总览', icon: '首' },
  { key: 'rooms', label: '房间管理', icon: '房' },
  { key: 'checkin', label: '入住办理', icon: '住' },
  { key: 'orders', label: '订单查询', icon: '单' },
  { key: 'checkout', label: '消费结算', icon: '结' },
  { key: 'complaints', label: '投诉处理', icon: '诉' },
]

const statusClassMap: Record<string, string> = {
  空闲: 'available',
  已入住: 'occupied',
  打扫中: 'cleaning',
  维修中: 'maintenance',
  停用: 'disabled',
  待入住: 'pending',
  已退房: 'checked-out',
  取消: 'cancelled',
}

function formatMoney(value: number | string | null | undefined): string {
  const number = Number(value || 0)
  return `¥${number.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatPercent(value: number | null | undefined): string {
  const number = Number(value || 0)
  return `${Math.round(number * 100)}%`
}

function getStatusClass(status: string | null | undefined): string {
  return status ? statusClassMap[status] || 'default' : 'default'
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function readStoredUser(): LoginUser | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null') as LoginUser | null
  } catch {
    return null
  }
}

interface LoginPageProps {
  onLogin: (token: string, user: LoginUser) => void
}

function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('123456')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await login(username.trim(), password)
      localStorage.setItem(TOKEN_KEY, result.token)
      localStorage.setItem(USER_KEY, JSON.stringify(result.user))
      onLogin(result.token, result.user)
    } catch (requestError) {
      setError(getErrorMessage(requestError, '登录失败，请检查后端是否启动'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-shell">
      <section className="login-hero">
        <div className="brand-mark">ZI</div>
        <p className="eyebrow">Zako Inn Management</p>
        <h1>小型宾馆管理系统</h1>
        <p className="login-copy">房态、订单、收入和待处理事项集中呈现。</p>
        <div className="login-highlights">
          <span>实时房态</span>
          <span>订单追踪</span>
          <span>收入概览</span>
        </div>
      </section>

      <form className="login-card" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">员工登录</p>
          <h2>欢迎回来</h2>
          <p className="hint">默认测试账号：admin / 123456</p>
        </div>

        <label>
          账号
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="请输入员工账号"
          />
        </label>

        <label>
          密码
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="请输入密码"
          />
        </label>

        {error ? <div className="form-error">{error}</div> : null}

        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? '正在登录...' : '登录系统'}
        </button>
      </form>
    </main>
  )
}

interface StatCardProps {
  label: string
  value: ReactNode
  helper: string
  tone: StatTone
}

function StatCard({ label, value, helper, tone }: StatCardProps) {
  return (
    <article className={`stat-card ${tone}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{helper}</span>
    </article>
  )
}

function StatusBadge({ status }: { status?: string | null }) {
  return <span className={`status-badge ${getStatusClass(status)}`}>{status || '未知'}</span>
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state">{text}</div>
}

interface DashboardPageProps {
  token: string
  user: LoginUser | null
  onLogout: () => void
}

function DashboardPage({ token, user, onLogout }: DashboardPageProps) {
  const [activeNav, setActiveNav] = useState<NavKey>('home')
  const [dashboard, setDashboard] = useState<DashboardOverview | null>(null)
  const [roomStatuses, setRoomStatuses] = useState<RoomStatus[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // 首页数据来自 4 个接口，互不依赖，所以并行请求可以减少等待时间。
  const loadHomeData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [dashboardData, roomStatusData, roomData, orderData] = await Promise.all([
        getDashboard(token),
        getRoomStatus(token),
        getRooms(token),
        getOrders(token),
      ])

      setDashboard(dashboardData || {})
      setRoomStatuses(Array.isArray(roomStatusData) ? roomStatusData : [])
      setRooms(Array.isArray(roomData) ? roomData : [])
      setOrders(Array.isArray(orderData) ? orderData : [])
    } catch (requestError) {
      setError(getErrorMessage(requestError, '数据加载失败，请检查后端和数据库'))
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadHomeData()
  }, [loadHomeData])

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders])
  const visibleRooms = useMemo(() => rooms.slice(0, 8), [rooms])
  const totalStatusCount = useMemo(
    () => roomStatuses.reduce((total, item) => total + Number(item.count || 0), 0),
    [roomStatuses],
  )

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    onLogout()
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small">ZI</div>
          <div>
            <strong>Zako Inn</strong>
            <span>宾馆管理后台</span>
          </div>
        </div>

        <nav className="side-nav" aria-label="后台导航">
          {navigationItems.map((item) => (
            <button
              className={activeNav === item.key ? 'active' : ''}
              key={item.key}
              type="button"
              onClick={() => setActiveNav(item.key)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">今日经营总览</p>
            <h1>温暖、清楚、可操作的宾馆工作台</h1>
          </div>
          <div className="topbar-actions">
            <button className="ghost-button" type="button" onClick={loadHomeData}>
              刷新数据
            </button>
            <div className="user-chip">
              <span>{user?.name || '员工'}</span>
              <small>{user?.role || '系统用户'}</small>
            </div>
            <button className="logout-button" type="button" onClick={handleLogout}>
              退出
            </button>
          </div>
        </header>

        {error ? (
          <section className="notice-card">
            <strong>数据加载失败</strong>
            <p>{error}</p>
            <button type="button" onClick={loadHomeData}>
              重新加载
            </button>
          </section>
        ) : null}

        {loading ? (
          <section className="loading-card">正在从后端读取宾馆经营数据...</section>
        ) : (
          <>
            <section className="stats-grid">
              <StatCard
                label="今日入住"
                value={dashboard?.todayCheckins || 0}
                helper="今日办理入住订单"
                tone="gold"
              />
              <StatCard
                label="今日退房"
                value={dashboard?.todayCheckouts || 0}
                helper="今日完成退房结算"
                tone="coral"
              />
              <StatCard
                label="可用房间"
                value={`${dashboard?.availableRooms || 0}/${dashboard?.totalRooms || 0}`}
                helper="当前可安排入住"
                tone="green"
              />
              <StatCard
                label="入住率"
                value={formatPercent(dashboard?.occupancyRate)}
                helper="按当前房态计算"
                tone="rose"
              />
              <StatCard
                label="待处理投诉"
                value={dashboard?.pendingComplaints || 0}
                helper="需要尽快跟进"
                tone="amber"
              />
              <StatCard
                label="今日收入"
                value={formatMoney(dashboard?.todayRevenue)}
                helper="扣除押金后的收入"
                tone="emerald"
              />
            </section>

            <section className="content-grid">
              <article className="panel room-status-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Room Status</p>
                    <h2>房态概览</h2>
                  </div>
                  <span>{totalStatusCount} 间</span>
                </div>
                {roomStatuses.length ? (
                  <div className="status-list">
                    {roomStatuses.map((item) => {
                      const percent = totalStatusCount
                        ? Math.round((Number(item.count || 0) / totalStatusCount) * 100)
                        : 0
                      const statusName = item.room_status || item.status || '未知'
                      const progressStyle: CSSProperties = { width: `${percent}%` }

                      return (
                        <div className="status-row" key={statusName}>
                          <div>
                            <StatusBadge status={statusName} />
                            <strong>{item.count || 0} 间</strong>
                          </div>
                          <div className="progress-track">
                            <span style={progressStyle} />
                          </div>
                          <small>{percent}%</small>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <EmptyState text="暂无房态统计数据" />
                )}
              </article>

              <article className="panel orders-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">Recent Orders</p>
                    <h2>近期订单</h2>
                  </div>
                  <span>{orders.length} 条</span>
                </div>
                {recentOrders.length ? (
                  <div className="order-list">
                    {recentOrders.map((order) => (
                      <div className="order-item" key={order.order_id}>
                        <div>
                          <strong>#{order.order_id}</strong>
                          <span>{order.cust_name || '未登记姓名'}</span>
                        </div>
                        <div>
                          <span>房间 {order.room_no || '-'}</span>
                          <StatusBadge status={order.order_status} />
                        </div>
                        <b>{formatMoney(order.order_price)}</b>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState text="暂无订单数据" />
                )}
              </article>
            </section>

            <section className="panel room-table-panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Rooms</p>
                  <h2>房间列表</h2>
                </div>
                <span>显示前 {visibleRooms.length} 间</span>
              </div>

              {visibleRooms.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>房号</th>
                        <th>房型</th>
                        <th>楼层</th>
                        <th>价格</th>
                        <th>WiFi</th>
                        <th>状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRooms.map((room) => (
                        <tr key={room.room_no}>
                          <td>{room.room_no}</td>
                          <td>{room.room_type}</td>
                          <td>{room.floor || '-'}</td>
                          <td>{formatMoney(room.room_price)}</td>
                          <td>{room.wifi || '-'}</td>
                          <td>
                            <StatusBadge status={room.room_status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState text="暂无房间数据" />
              )}
            </section>
          </>
        )}
      </section>
    </main>
  )
}

function App() {
  // 登录状态保存在 localStorage，刷新页面后可以继续带 token 请求后端。
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<LoginUser | null>(() => readStoredUser())

  function handleLogin(nextToken: string, nextUser: LoginUser) {
    setToken(nextToken)
    setUser(nextUser)
  }

  function handleLogout() {
    setToken(null)
    setUser(null)
  }

  return token ? (
    <DashboardPage token={token} user={user} onLogout={handleLogout} />
  ) : (
    <LoginPage onLogin={handleLogin} />
  )
}

export default App

