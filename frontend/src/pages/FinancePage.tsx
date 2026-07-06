import { useEffect, useMemo, useState } from 'react'
import { CircleDollarSign, CreditCard, LineChart } from 'lucide-react'
import { getOrders, getRevenue } from '../api'
import type { Order, RevenueRecord } from '../api'
import { DataTable } from '../components/DataTable'
import { formatMoney, orderAmount } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'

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
  const filteredRevenue = useMemo(
    () =>
      revenue.filter((item) =>
        String(item.income_date || item.stat_date || item.date || '').includes(dateKeyword.trim()),
      ),
    [dateKeyword, revenue],
  )
  const revenueTotal = useMemo(
    () => filteredRevenue.reduce((sum, item) => sum + Number(item.amount ?? item.revenue ?? item.total_income ?? 0), 0),
    [filteredRevenue],
  )
  const maxRevenue = useMemo(
    () => Math.max(...filteredRevenue.map((item) => Number(item.amount ?? item.revenue ?? item.total_income ?? 0)), 1),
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
        <div className="chart-list">
          {filteredRevenue.map((item, index) => {
            const label = item.income_date || item.stat_date || item.date || `记录 ${index + 1}`
            const amount = Number(item.amount ?? item.revenue ?? item.total_income ?? 0)
            return (
              <div className="chart-row" key={label}>
                <span>{label}</span>
                <div className="bar"><span style={{ width: `${Math.max(6, Math.round((amount / maxRevenue) * 100))}%` }} /></div>
                <strong>{formatMoney(amount)}</strong>
              </div>
            )
          })}
          {!filteredRevenue.length ? <div className="empty-state">暂无收入趋势数据</div> : null}
        </div>
        <DataTable
          headers={['日期', '收入金额']}
          rows={filteredRevenue.map((item, index) => [
            item.income_date || item.stat_date || item.date || `记录 ${index + 1}`,
            formatMoney(item.amount ?? item.revenue ?? item.total_income),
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
            <StatusBadge key={order.order_id} status={order.status_code || order.order_status} />,
          ])}
        />
      </Panel>
    </div>
  )
}
