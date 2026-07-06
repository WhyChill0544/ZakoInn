import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BedDouble,
  Building2,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  Moon,
  Search,
  Sun,
  UserRound,
} from 'lucide-react'
import { login } from './api'
import type { LoginUser } from './api'
import { MessageBar } from './components/MessageBar'
import { CheckInPage } from './pages/CheckInPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { ComplaintsPage } from './pages/ComplaintsPage'
import { CustomersPage } from './pages/CustomersPage'
import { DashboardPage } from './pages/DashboardPage'
import { FinancePage } from './pages/FinancePage'
import { OrdersPage } from './pages/OrdersPage'
import { RoomsPage } from './pages/RoomsPage'
import './App.css'

const TOKEN_KEY = 'zakoinn_token'
const USER_KEY = 'zakoinn_user'
const THEME_KEY = 'zakoinn_theme'

type PageKey =
  | 'dashboard'
  | 'rooms'
  | 'customers'
  | 'checkin'
  | 'orders'
  | 'checkout'
  | 'complaints'
  | 'finance'

interface NavItem {
  key: PageKey
  label: string
  helper: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { key: 'dashboard', label: '首页统计', helper: '今日经营', icon: LayoutDashboard },
  { key: 'rooms', label: '房间管理', helper: '房态房价', icon: BedDouble },
  { key: 'customers', label: '住客管理', helper: '实名资料', icon: UserRound },
  { key: 'checkin', label: '入住办理', helper: '登记入住', icon: ClipboardCheck },
  { key: 'orders', label: '订单查询', helper: '入住记录', icon: ClipboardList },
  { key: 'checkout', label: '消费退房', helper: '消费结算', icon: CreditCard },
  { key: 'complaints', label: '投诉处理', helper: '登记跟进', icon: MessageSquareWarning },
  { key: 'finance', label: '财务统计', helper: '收入趋势', icon: CircleDollarSign },
]

function readStoredUser(): LoginUser | null {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null') as LoginUser | null
  } catch {
    return null
  }
}

function formatBeijingTime(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
}

interface LoginPageProps {
  onLogin: (token: string, user: LoginUser) => void
}

// 登录页负责获取 token，后台接口都需要登录后访问。
function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('123456')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPasswordHelp, setShowPasswordHelp] = useState(false)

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
      setError(requestError instanceof Error ? requestError.message : '登录失败，请检查后端是否启动')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-intro">
        <div className="login-logo">
          <Building2 size={30} />
          <span>ZakoInn</span>
        </div>
        <p className="section-kicker">Hotel PMS</p>
        <h1>小型宾馆管理系统</h1>
        <p>面向前台和管理员的后台工作台，集中处理房态、入住、订单、消费、投诉和财务统计。</p>
        <div className="login-flow">
          <span>查房态</span>
          <i />
          <span>办入住</span>
          <i />
          <span>记消费</span>
          <i />
          <span>做结算</span>
        </div>
      </section>

      <form className="login-form" onSubmit={handleSubmit}>
        <div>
          <p className="section-kicker">员工登录</p>
          <h2>进入管理端</h2>
          <span>默认测试账号：admin / 123456</span>
        </div>
        <label className="form-field">
          <span>账号</span>
          <input value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <label className="form-field">
          <span>密码</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <div className="login-assist">
          <button type="button" onClick={() => setShowPasswordHelp((visible) => !visible)}>
            忘记密码？
          </button>
        </div>
        {showPasswordHelp ? (
          <div className="password-help">
            <strong>密码重置说明</strong>
            <p>请联系店长或系统管理员重置员工账号密码。</p>
          </div>
        ) : null}
        {error ? <MessageBar text={error} tone="error" /> : null}
        <button className="primary-button wide-button" type="submit" disabled={loading}>
          {loading ? '正在登录' : '登录系统'}
        </button>
      </form>
    </main>
  )
}

interface AppShellProps {
  token: string
  user: LoginUser | null
  onLogout: () => void
}

// 后台外壳负责导航和页面切换，业务逻辑放在 pages 目录。
function AppShell({ token, user, onLogout }: AppShellProps) {
  const [activePage, setActivePage] = useState<PageKey>('dashboard')
  const [roomTypeSearch, setRoomTypeSearch] = useState('')
  const [beijingTime, setBeijingTime] = useState(() => formatBeijingTime(new Date()))
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(THEME_KEY) === 'dark')
  const activeNav = navItems.find((item) => item.key === activePage) || navItems[0]

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBeijingTime(formatBeijingTime(new Date()))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    onLogout()
  }

  function searchRoomType(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActivePage('rooms')
  }

  return (
    <main className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-title">
          <div className="brand-mark">
            <Building2 size={23} />
          </div>
          <div>
            <strong>ZakoInn</strong>
            <span>宾馆管理端</span>
          </div>
        </div>

        <button className="theme-toggle" type="button" onClick={() => setDarkMode((enabled) => !enabled)}>
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          {darkMode ? '正常模式' : '暗色模式'}
        </button>

        <nav className="nav-list" aria-label="后台功能导航">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                className={item.key === activePage ? 'active' : ''}
                key={item.key}
                type="button"
                onClick={() => setActivePage(item.key)}
              >
                <Icon size={17} />
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.helper}</small>
                </span>
              </button>
            )
          })}
        </nav>
      </aside>

      <section className="workbench">
        <header className="page-header">
          <div>
            <p className="section-kicker">{activeNav.helper}</p>
            <h1>{activeNav.label}</h1>
          </div>
          <div className="time-box">
            <span>北京时间</span>
            <strong>{beijingTime}</strong>
          </div>
          <form className="room-type-search" onSubmit={searchRoomType}>
            <Search size={16} />
            <input
              aria-label="搜索房型"
              placeholder="搜索房型"
              value={roomTypeSearch}
              onChange={(event) => setRoomTypeSearch(event.target.value)}
            />
            <button type="submit">搜索</button>
          </form>
          <div className="header-tools">
            <div className="user-box">
              <span>{user?.name || '当前员工'}</span>
              <small>{user?.role || '系统用户'}</small>
              <button type="button" onClick={logout}>
                <LogOut size={16} />
                退出
              </button>
            </div>
          </div>
        </header>

        {activePage === 'dashboard' ? <DashboardPage token={token} /> : null}
        {activePage === 'rooms' ? <RoomsPage token={token} searchKeyword={roomTypeSearch} /> : null}
        {activePage === 'customers' ? <CustomersPage token={token} /> : null}
        {activePage === 'checkin' ? <CheckInPage token={token} /> : null}
        {activePage === 'orders' ? <OrdersPage token={token} /> : null}
        {activePage === 'checkout' ? <CheckoutPage token={token} /> : null}
        {activePage === 'complaints' ? <ComplaintsPage token={token} /> : null}
        {activePage === 'finance' ? <FinancePage token={token} /> : null}
      </section>
    </main>
  )
}

function App() {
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
    <AppShell token={token} user={user} onLogout={handleLogout} />
  ) : (
    <LoginPage onLogin={handleLogin} />
  )
}

export default App
