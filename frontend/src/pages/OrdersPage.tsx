import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye } from 'lucide-react'
import { getOrderDetail, getOrders } from '../api'
import type { Order } from '../api'
import { DataTable } from '../components/DataTable'
import { StatusBadge } from '../components/StatusBadge'
import { displayStatus, formatDateTime, formatMoney, consumeAmount, orderAmount } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'

// 订单查询：支持筛选和订单详情，详情展示消费明细。
export function OrdersPage({ token }: { token: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await getOrders(token, { keyword, status }))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '订单列表加载失败')
    }
  }, [keyword, status, token])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function showDetail(orderId: string | number) {
    try {
      setSelectedOrder(await getOrderDetail(token, orderId))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '订单详情加载失败')
    }
  }

  const orderSummary = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((order) => (order.status_code || order.order_status) === 'pending').length,
      living: orders.filter((order) => (order.status_code || order.order_status) === 'living').length,
      checkedOut: orders.filter((order) => (order.status_code || order.order_status) === 'checked_out').length,
      amount: orders.reduce((sum, order) => sum + Number(orderAmount(order) || 0), 0),
    }),
    [orders],
  )

  return (
    <div className="page-stack">
      {error ? <MessageBar text={error} tone="error" /> : null}

      <div className="summary-strip">
        <span>订单总数 <strong>{orderSummary.total}</strong></span>
        <span>待入住 <strong>{orderSummary.pending}</strong></span>
        <span>在住 <strong>{orderSummary.living}</strong></span>
        <span>已退房 <strong>{orderSummary.checkedOut}</strong></span>
        <span>订单金额 <strong>{formatMoney(orderSummary.amount)}</strong></span>
      </div>

      <Panel title="订单列表" subtitle="Order table" action={
        <div className="inline-filters">
          <input placeholder="订单号、姓名、房号" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">全部状态</option>
            <option value="pending">待入住</option>
            <option value="living">已入住</option>
            <option value="checked_out">已退房</option>
            <option value="cancelled">取消</option>
          </select>
        </div>
      }>
        <DataTable
          headers={['订单号', '住客', '房间', '房价', '押金', '状态', '操作']}
          rows={orders.map((order) => [
            order.order_id,
            order.cust_name || '-',
            order.room_no || '-',
            formatMoney(orderAmount(order)),
            formatMoney(order.deposit),
            <StatusBadge key={`${order.order_id}-status`} status={order.status_code || order.order_status} />,
            <button key={`${order.order_id}-detail`} type="button" onClick={() => showDetail(order.order_id)}><Eye size={15} />详情</button>,
          ])}
        />
      </Panel>

      <Modal title={selectedOrder ? `订单详情 #${selectedOrder.order_id}` : '订单详情'} open={Boolean(selectedOrder)} onClose={() => setSelectedOrder(null)}>
        {selectedOrder ? (
          <>
            <div className="detail-grid">
              <p>住客：{selectedOrder.cust_name || '-'}</p>
              <p>房间：{selectedOrder.room_no || '-'}</p>
              <p>押金：{formatMoney(selectedOrder.deposit)}</p>
              <p>状态：{displayStatus(selectedOrder.status_code || selectedOrder.order_status)}</p>
              <p>预计入住：{formatDateTime(selectedOrder.order_re_checkin)}</p>
              <p>预计退房：{formatDateTime(selectedOrder.expected_checkout_time)}</p>
              <p>实际入住：{formatDateTime(selectedOrder.order_act_checkin)}</p>
              <p>实际退房：{formatDateTime(selectedOrder.order_act_checkout)}</p>
            </div>
            <h3>消费明细</h3>
            <DataTable
              headers={['商品', '数量', '金额', '时间']}
              rows={(selectedOrder.consumes || []).map((record) => [
                record.goods_name || record.goods_id || '-',
                record.consume_num || record.quantity || '-',
                formatMoney(consumeAmount(record)),
                formatDateTime(record.consume_time),
              ])}
              emptyText="该订单暂无消费明细"
            />
            <h3>收入流水</h3>
            <DataTable
              headers={['流水编号', '金额', '时间', '备注']}
              rows={(selectedOrder.incomes || []).map((record) => [
                record.income_id || '-',
                formatMoney(record.income_amount ?? record.amount),
                formatDateTime(record.income_time),
                record.remark || '-',
              ])}
              emptyText="该订单暂无收入流水"
            />
          </>
        ) : null}
      </Modal>
    </div>
  )
}
