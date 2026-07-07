import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BedDouble,
  Building2,
  ChevronDown,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Globe2,
  House,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  Moon,
  ScrollText,
  Search,
  Sparkles,
  Sun,
  UserPlus,
  UserRound,
  Wrench,
} from 'lucide-react'
import { login } from './api'
import type { LoginUser } from './api'
import { MessageBar } from './components/MessageBar'
import { CheckInPage } from './pages/CheckInPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { CleaningPage } from './pages/CleaningPage'
import { ComplaintsPage } from './pages/ComplaintsPage'
import { CustomersPage } from './pages/CustomersPage'
import { DashboardPage } from './pages/DashboardPage'
import { FinancePage } from './pages/FinancePage'
import { LogsPage } from './pages/LogsPage'
import { OrdersPage } from './pages/OrdersPage'
import { RepairsPage } from './pages/RepairsPage'
import { RoomsPage } from './pages/RoomsPage'
import { UsersPage } from './pages/UsersPage'
import { chooseText, languageOptions } from './i18n'
import type { LanguageKey } from './i18n'
import './App.css'

const TOKEN_KEY = 'zakoinn_token'
const USER_KEY = 'zakoinn_user'
const THEME_KEY = 'zakoinn_theme'
const LANGUAGE_KEY = 'zakoinn_language'

type PageKey =
  | 'dashboard'
  | 'rooms'
  | 'customers'
  | 'checkin'
  | 'orders'
  | 'checkout'
  | 'complaints'
  | 'finance'
  | 'repairs'
  | 'cleaning'
  | 'logs'
  | 'users'

interface NavItem {
  key: PageKey
  labelZh: string
  labelEn: string
  helperZh: string
  helperEn: string
  icon: LucideIcon
  roles?: string[]
}

const navItems: NavItem[] = [
  { key: 'dashboard', labelZh: '首页统计', labelEn: 'Dashboard', helperZh: '今日经营', helperEn: 'Today' , icon: LayoutDashboard, roles: ['前台'] },
  { key: 'rooms', labelZh: '房间管理', labelEn: 'Rooms', helperZh: '房态房价', helperEn: 'Room status', icon: BedDouble, roles: ['前台'] },
  { key: 'customers', labelZh: '住客管理', labelEn: 'Guests', helperZh: '实名资料', helperEn: 'Identity records', icon: UserRound, roles: ['前台'] },
  { key: 'checkin', labelZh: '入住办理', labelEn: 'Check-in', helperZh: '登记入住', helperEn: 'Register stay', icon: ClipboardCheck, roles: ['前台'] },
  { key: 'orders', labelZh: '订单查询', labelEn: 'Orders', helperZh: '入住记录', helperEn: 'Stay records', icon: ClipboardList, roles: ['前台'] },
  { key: 'checkout', labelZh: '消费退房', labelEn: 'Checkout', helperZh: '消费结算', helperEn: 'Billing', icon: CreditCard, roles: ['前台'] },
  { key: 'complaints', labelZh: '投诉处理', labelEn: 'Complaints', helperZh: '登记跟进', helperEn: 'Follow-up', icon: MessageSquareWarning, roles: ['前台'] },
  { key: 'finance', labelZh: '财务统计', labelEn: 'Finance', helperZh: '前台管理', helperEn: 'Front desk', icon: CircleDollarSign, roles: ['前台'] },
  { key: 'repairs', labelZh: '报修任务', labelEn: 'Repairs', helperZh: '维修处理', helperEn: 'Maintenance', icon: Wrench, roles: ['维修'] },
  { key: 'cleaning', labelZh: '清洁任务', labelEn: 'Cleaning', helperZh: '保洁处理', helperEn: 'Housekeeping', icon: Sparkles, roles: ['保洁'] },
  { key: 'logs', labelZh: '操作日志', labelEn: 'Logs', helperZh: '审计记录', helperEn: 'Audit trail', icon: ScrollText },
  { key: 'users', labelZh: '员工账号', labelEn: 'Users', helperZh: '新建用户', helperEn: 'Create users', icon: UserPlus },
]

function readStoredUser(): LoginUser | null {
  try {
    return normalizeUser(JSON.parse(localStorage.getItem(USER_KEY) || 'null') as LoginUser | null)
  } catch {
    return null
  }
}

function normalizeRole(role?: string) {
  if (role === '店长' || role === 'manager') return 'admin'
  if (role === 'front_desk' || role === 'finance' || role === '财务') return '前台'
  if (role === 'cleaner') return '保洁'
  if (role === 'maintenance') return '维修'
  return role
}

function normalizeUser(user: LoginUser | null) {
  return user ? { ...user, role: normalizeRole(user.role) || user.role } : null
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
  language: LanguageKey
  onLogin: (token: string, user: LoginUser) => void
}

// 登录页负责获取 token，后台接口都需要登录后访问。
function LoginPage({ language, onLogin }: LoginPageProps) {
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
      const nextUser = normalizeUser(result.user) || result.user
      localStorage.setItem(TOKEN_KEY, result.token)
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
      onLogin(result.token, nextUser)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : chooseText(language, '登录失败，请检查后端是否启动', 'Login failed. Please check whether the backend is running.'))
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
        <h1>{chooseText(language, '小型宾馆管理系统', 'Small Hotel Management System')}</h1>
        <p>{chooseText(language, '面向前台和管理员的后台工作台，集中处理房态、入住、订单、消费、投诉和财务统计。', 'A back-office workspace for front desk staff and administrators to manage rooms, check-ins, orders, charges, complaints, and finance.')}</p>
        <div className="login-flow">
          <span>{chooseText(language, '查房态', 'Check rooms')}</span>
          <i />
          <span>{chooseText(language, '办入住', 'Check in')}</span>
          <i />
          <span>{chooseText(language, '记消费', 'Record charges')}</span>
          <i />
          <span>{chooseText(language, '做结算', 'Settle bills')}</span>
        </div>
      </section>

      <form className="login-form" onSubmit={handleSubmit}>
        <div>
          <p className="section-kicker">{chooseText(language, '员工登录', 'Staff login')}</p>
          <h2>{chooseText(language, '进入管理端', 'Enter admin')}</h2>
          <span>{chooseText(language, '默认测试账号：admin / 123456', 'Default test account: admin / 123456')}</span>
        </div>
        <label className="form-field">
          <span>{chooseText(language, '账号', 'Account')}</span>
          <input value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <label className="form-field">
          <span>{chooseText(language, '密码', 'Password')}</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <div className="login-assist">
          <button type="button" onClick={() => setShowPasswordHelp((visible) => !visible)}>
            {chooseText(language, '忘记密码？', 'Forgot password?')}
          </button>
        </div>
        {showPasswordHelp ? (
          <div className="password-help">
            <strong>{chooseText(language, '密码重置说明', 'Password reset')}</strong>
            <p>{chooseText(language, '请联系 admin 或系统管理员重置员工账号密码。', 'Please contact admin or the system administrator to reset the staff password.')}</p>
          </div>
        ) : null}
        {error ? <MessageBar text={error} tone="error" /> : null}
        <button className="primary-button wide-button" type="submit" disabled={loading}>
          {loading ? chooseText(language, '正在登录', 'Logging in') : chooseText(language, '登录系统', 'Log in')}
        </button>
      </form>
    </main>
  )
}

interface AppShellProps {
  token: string
  user: LoginUser | null
  language: LanguageKey
  onLanguageChange: (language: LanguageKey) => void
  onLogout: () => void
}

// 后台外壳负责导航和页面切换，业务逻辑放在 pages 目录。
function AppShell({ token, user, language, onLanguageChange, onLogout }: AppShellProps) {
  const [activePage, setActivePage] = useState<PageKey>('dashboard')
  const [roomTypeSearch, setRoomTypeSearch] = useState('')
  const [beijingTime, setBeijingTime] = useState(() => formatBeijingTime(new Date()))
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(THEME_KEY) === 'dark')
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const displayRole = normalizeRole(user?.role) || user?.role
  const isAdmin = displayRole === 'admin'
  const visibleNavItems = useMemo(
    () => isAdmin ? navItems : navItems.filter((item) => item.roles?.includes(displayRole || '')),
    [displayRole, isAdmin],
  )
  const activeNav = visibleNavItems.find((item) => item.key === activePage) || visibleNavItems[0] || navItems[0]
  const activeNavLabel = chooseText(language, activeNav.labelZh, activeNav.labelEn)
  const activeNavHelper = chooseText(language, activeNav.helperZh, activeNav.helperEn)

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    if (visibleNavItems.length && !visibleNavItems.some((item) => item.key === activePage)) {
      setActivePage(visibleNavItems[0].key)
    }
  }, [activePage, displayRole, visibleNavItems])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBeijingTime(formatBeijingTime(new Date()))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setAccountMenuOpen(false)
    onLogout()
  }

  function openUserAdmin() {
    setActivePage('users')
    setAccountMenuOpen(false)
  }

  function searchRoomType(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActivePage('rooms')
  }

  function goDashboardTop() {
    setActivePage('dashboard')
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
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
            <span>{chooseText(language, '宾馆管理端', 'Hotel admin')}</span>
          </div>
          <button
            className="sidebar-home-button"
            type="button"
            title={chooseText(language, '回到首页', 'Back to home')}
            aria-label={chooseText(language, '回到首页', 'Back to home')}
            onClick={goDashboardTop}
          >
            <House size={17} />
          </button>
        </div>

        <button className="theme-toggle" type="button" onClick={() => setDarkMode((enabled) => !enabled)}>
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          {darkMode ? chooseText(language, '正常模式', 'Light mode') : chooseText(language, '暗色模式', 'Dark mode')}
        </button>

        <label className="language-switch">
          <Globe2 size={16} />
          <select value={language} onChange={(event) => onLanguageChange(event.target.value as LanguageKey)}>
            {languageOptions.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>

        <nav className="nav-list" aria-label={chooseText(language, '后台功能导航', 'Admin navigation')}>
          {visibleNavItems.map((item) => {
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
                  <strong>{chooseText(language, item.labelZh, item.labelEn)}</strong>
                  <small>{chooseText(language, item.helperZh, item.helperEn)}</small>
                </span>
              </button>
            )
          })}
        </nav>
      </aside>

      <section className="workbench">
        <header className={activePage === 'rooms' ? 'page-header' : 'page-header page-header-compact'}>
          <div>
            <p className="section-kicker">{activeNavHelper}</p>
            <h1>{activeNavLabel}</h1>
          </div>
          <div className="time-box">
            <span>{chooseText(language, '北京时间', 'Beijing time')}</span>
            <strong>{beijingTime}</strong>
          </div>
          {activePage === 'rooms' ? (
            <form className="room-type-search" onSubmit={searchRoomType}>
              <Search size={16} />
              <input
                aria-label={chooseText(language, '搜索房型', 'Search room type')}
                placeholder={chooseText(language, '搜索房型', 'Search room type')}
                value={roomTypeSearch}
                onChange={(event) => setRoomTypeSearch(event.target.value)}
              />
              <button type="submit">{chooseText(language, '搜索', 'Search')}</button>
            </form>
          ) : null}
          <div className="header-tools">
            <div className="account-menu">
              <button
                className="avatar-button"
                type="button"
                aria-expanded={accountMenuOpen}
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                <span className="avatar-circle">{(user?.name || user?.username || 'U').slice(0, 1).toUpperCase()}</span>
                <span className="avatar-copy">
                  <strong>{user?.name || chooseText(language, '当前员工', 'Current staff')}</strong>
                  <small>{displayRole || chooseText(language, '系统用户', 'System user')}</small>
                </span>
                <ChevronDown size={15} />
              </button>
              {accountMenuOpen ? (
                <div className="account-dropdown">
                  {isAdmin ? (
                    <button type="button" onClick={openUserAdmin}>
                      <UserPlus size={16} />
                      {chooseText(language, '新建用户', 'Create user')}
                    </button>
                  ) : null}
                  <button type="button" onClick={logout}>
                    <LogOut size={16} />
                    {chooseText(language, '退出登录', 'Logout')}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {activePage === 'dashboard' ? <DashboardPage token={token} language={language} onNavigate={setActivePage} /> : null}
        {activePage === 'rooms' ? <RoomsPage token={token} searchKeyword={roomTypeSearch} /> : null}
        {activePage === 'customers' ? <CustomersPage token={token} /> : null}
        {activePage === 'checkin' ? <CheckInPage token={token} /> : null}
        {activePage === 'orders' ? <OrdersPage token={token} /> : null}
        {activePage === 'checkout' ? <CheckoutPage token={token} /> : null}
        {activePage === 'complaints' ? <ComplaintsPage token={token} /> : null}
        {activePage === 'finance' ? <FinancePage token={token} /> : null}
        {activePage === 'repairs' ? <RepairsPage token={token} /> : null}
        {activePage === 'cleaning' ? <CleaningPage token={token} /> : null}
        {activePage === 'logs' && isAdmin ? <LogsPage token={token} /> : null}
        {activePage === 'users' && isAdmin ? <UsersPage token={token} /> : null}
      </section>
    </main>
  )
}

function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<LoginUser | null>(() => readStoredUser())
  const [language, setLanguage] = useState<LanguageKey>(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_KEY)
    return languageOptions.some((item) => item.value === storedLanguage) ? storedLanguage as LanguageKey : 'zh-CN'
  })

  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem(LANGUAGE_KEY, language)
  }, [language])

  function handleLogin(nextToken: string, nextUser: LoginUser) {
    setToken(nextToken)
    setUser(normalizeUser(nextUser))
  }

  function handleLogout() {
    setToken(null)
    setUser(null)
  }

  return token ? (
    <AppShell
      token={token}
      user={user}
      language={language}
      onLanguageChange={setLanguage}
      onLogout={handleLogout}
    />
  ) : (
    <LoginPage language={language} onLogin={handleLogin} />
  )
}

export default App
