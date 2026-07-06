import { useEffect, useMemo, useState } from 'react'
import { CircleDollarSign, CreditCard, LineChart } from 'lucide-react'
import { getOrders, getRevenue } from '../api'
import type { Order, RevenueRecord } from '../api'
import { DataTable } from '../components/DataTable'
import { formatDate, formatMoney, orderAmount, orderStatus } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'

const CHART_DAY_COUNT = 14

function recentDateLabels(dayCount: number) {
  const labels: string[] = []
  const today = new Date()

  for (let index = dayCount - 1; index >= 0; index -= 1) {
    const date = new Date(today)
    date.setDate(today.getDate() - index)
    labels.push(date.toISOString().slice(0, 10))
  }

  return labels
}

function revenueDate(record: RevenueRecord, index: number) {
  return formatDate(record.income_date || record.stat_date || record.date || `记录 ${index + 1}`)
}

function revenueAmount(record: RevenueRecord) {
  return Number(record.amount ?? record.revenue ?? record.total_income ?? 0)
}

interface RevenueLineChartProps {
  data: { date: string; amount: number }[]
}

// 收入折线图：用 SVG 直接绘制，避免为了一个课程项目额外引入图表库。
function RevenueLineChart({ data }: RevenueLineChartProps) {
  const chartWidth = 920
  const chartHeight = 240
  const padding = { top: 24, right: 28, bottom: 54, left: 48 }
  const maxAmount = Math.max(...data.map((item) => item.amount), 1)
  const innerWidth = chartWidth - padding.left - padding.right
  const innerHeight = chartHeight - padding.top - padding.bottom
  const points = data.map((item, index) => {
    const x = padding.left + (data.length <= 1 ? innerWidth / 2 : (index / (data.length - 1)) * innerWidth)
    const y = padding.top + innerHeight - (item.amount / maxAmount) * innerHeight
    return { ...item, x, y }
  })
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')

  return (
    <div className="line-chart-card" aria-label="收入趋势折线图">
      {data.length ? (
        <svg className="line-chart" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img">
          <line className="line-chart-axis" x1={padding.left} y1={padding.top} x2={padding.left} y2={padding.top + innerHeight} />
          <line className="line-chart-axis" x1={padding.left} y1={padding.top + innerHeight} x2={padding.left + innerWidth} y2={padding.top + innerHeight} />
          {[0, 0.5, 1].map((rate) => {
            const y = padding.top + innerHeight - rate * innerHeight
            return <line className="line-chart-grid" key={rate} x1={padding.left} y1={y} x2={padding.left + innerWidth} y2={y} />
          })}
          <path className="line-chart-path" d={linePath} />
          {points.map((point) => (
            <g key={point.date}>
              <circle className="line-chart-point" cx={point.x} cy={point.y} r="4.5" />
              <text className="line-chart-amount" x={point.x} y={Math.max(14, point.y - 10)} textAnchor="middle">
                {formatMoney(point.amount)}
              </text>
              <text className="line-chart-date" x={point.x} y={chartHeight - 18} textAnchor="middle">
                {point.date.slice(5)}
              </text>
            </g>
          ))}
        </svg>
      ) : (
        <div className="empty-state">暂无收入趋势数据</div>
      )}
    </div>
  )
}

// 财务统计：展示收入趋势和订单金额汇总。
export function FinancePage({ token }: { token: string }) {
  const [revenue, setRevenue] = useState<RevenueRecord[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [dateKeyword, setDateKeyword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getRevenue(token), getOrders(token)])
      .then(([revenueData, orderData]) => {
        setRevenue(revenueData || [])
        setOrders(orderData || [])
      })
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : '财务数据加载失败'))
  }, [token])

  const orderTotal = useMemo(
    () => orders.reduce((sum, order) => sum + Number(orderAmount(order) || 0), 0),
    [orders],
  )
  const depositTotal = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.deposit || 0), 0),
    [orders],
  )
  const normalizedRevenue = useMemo(() => {
    const amountByDate = new Map<string, number>()

    revenue.forEach((item, index) => {
      const date = revenueDate(item, index)
      amountByDate.set(date, (amountByDate.get(date) || 0) + revenueAmount(item))
    })

    return recentDateLabels(CHART_DAY_COUNT).map((date) => ({
      date,
      amount: amountByDate.get(date) || 0,
    }))
  }, [revenue])
  const filteredRevenue = useMemo(
    () =>
      normalizedRevenue.filter((item) =>
        item.date.includes(dateKeyword.trim()),
      ),
    [dateKeyword, normalizedRevenue],
  )
  const revenueTotal = useMemo(
    () => filteredRevenue.reduce((sum, item) => sum + item.amount, 0),
    [filteredRevenue],
  )
  return (
    <div className="page-stack">
      {error ? <MessageBar text={error} tone="error" /> : null}
      <div className="stat-grid small">
        <StatCard label="订单金额合计" value={formatMoney(orderTotal)} helper="按订单列表汇总" icon={CircleDollarSign} />
        <StatCard label="押金合计" value={formatMoney(depositTotal)} helper="当前订单押金" icon={CreditCard} />
        <StatCard label="筛选收入合计" value={formatMoney(revenueTotal)} helper="按收入趋势汇总" icon={LineChart} />
      </div>

      <Panel title="收入趋势" subtitle="Revenue" action={
        <input placeholder="按日期筛选，例如 2026-07" value={dateKeyword} onChange={(event) => setDateKeyword(event.target.value)} />
      }>
        <RevenueLineChart data={filteredRevenue} />
        <DataTable
          headers={['日期', '收入金额']}
          rows={filteredRevenue.map((item) => [
            item.date,
            formatMoney(item.amount),
          ])}
        />
      </Panel>

      <Panel title="订单金额明细" subtitle="Finance orders">
        <DataTable
          headers={['订单号', '住客', '房间', '订单金额', '押金', '状态']}
          rows={orders.map((order) => [
            order.order_id,
            order.cust_name || '-',
            order.room_no || '-',
            formatMoney(orderAmount(order)),
            formatMoney(order.deposit),
            <StatusBadge key={order.order_id} status={orderStatus(order)} />,
          ])}
        />
      </Panel>
    </div>
  )
}
