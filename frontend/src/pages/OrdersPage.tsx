import { useCallback, useEffect, useMemo, useState } from 'react'
import { Edit3, Eye, XCircle } from 'lucide-react'
import { cancelOrder, getOrderDetail, getOrders, updateOrder } from '../api'
import type { Order, OrderUpdateData } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField, SelectField } from '../components/FormField'
import { StatusBadge } from '../components/StatusBadge'
import { displayStatus, formatDateTime, formatMoney, consumeAmount, orderAmount, orderStatus } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'

const statusOptions = [
  { value: 'pending', label: '待入住' },
  { value: 'living', label: '已入住' },
  { value: 'checked_out', label: '已退房' },
  { value: 'cancelled', label: '取消' },
]

function statusToCode(status: string | null | undefined) {
  if (status === '待入住') return 'pending'
  if (status === '已入住') return 'living'
  if (status === '已退房') return 'checked_out'
  if (status === '取消') return 'cancelled'
  return status || 'pending'
}

function toDateTimeLocal(value: string | null | undefined) {
  if (!value) return ''
  return String(value).replace(' ', 'T').slice(0, 16)
}

function orderToForm(order: Order): OrderUpdateData {
  return {
    roomNo: order.room_no || '',
    expectedCheckoutTime: toDateTimeLocal(order.expected_checkout_time),
    orderPrice: String(orderAmount(order) || ''),
    deposit: String(order.deposit || ''),
    status: statusToCode(orderStatus(order)),
  }
}

// 订单查询：支持筛选和订单详情，详情展示消费明细。
export function OrdersPage({ token }: { token: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null)
  const [orderForm, setOrderForm] = useState<OrderUpdateData>({})
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [message, setMessage] = useState('')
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

  async function saveOrder() {
    if (!editingOrder) return
    setMessage('')
    setError('')
    try {
      await updateOrder(token, editingOrder.order_id, orderForm)
      setEditingOrder(null)
      setMessage('订单信息已修改')
      await loadOrders()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '修改订单失败')
    }
  }

  async function removeWrongOrder(orderId: string | number) {
    if (!window.confirm(`确定取消订单 ${orderId} 吗？取消后关联房间会恢复为空闲。`)) return
    setMessage('')
    setError('')
    try {
      await cancelOrder(token, orderId)
      setMessage(`订单 ${orderId} 已取消`)
      await loadOrders()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '取消订单失败')
    }
  }

  const orderSummary = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((order) => ['pending', '待入住'].includes(orderStatus(order) || '')).length,
      living: orders.filter((order) => ['living', '已入住'].includes(orderStatus(order) || '')).length,
      checkedOut: orders.filter((order) => ['checked_out', '已退房'].includes(orderStatus(order) || '')).length,
      amount: orders.reduce((sum, order) => sum + Number(orderAmount(order) || 0), 0),
    }),
    [orders],
  )

  return (
    <div className="page-stack">
      {message ? <MessageBar text={message} tone="success" /> : null}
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
            <StatusBadge key={`${order.order_id}-status`} status={orderStatus(order)} />,
            <div className="row-actions" key={`${order.order_id}-actions`}>
              <button type="button" onClick={() => showDetail(order.order_id)}><Eye size={15} />详情</button>
              <button type="button" onClick={() => { setEditingOrder(order); setOrderForm(orderToForm(order)) }}><Edit3 size={15} />编辑</button>
              <button className="danger-button" type="button" onClick={() => removeWrongOrder(order.order_id)}><XCircle size={15} />取消</button>
            </div>,
          ])}
        />
      </Panel>

      <Modal title={editingOrder ? `编辑订单 #${editingOrder.order_id}` : '编辑订单'} open={Boolean(editingOrder)} onClose={() => setEditingOrder(null)}>
        <div className="form-grid modal-form">
          <InputField label="房间号" value={orderForm.roomNo || ''} onChange={(value) => setOrderForm({ ...orderForm, roomNo: value })} />
          <InputField label="房价" value={orderForm.orderPrice || ''} onChange={(value) => setOrderForm({ ...orderForm, orderPrice: value })} />
          <InputField label="押金" value={orderForm.deposit || ''} onChange={(value) => setOrderForm({ ...orderForm, deposit: value })} />
          <InputField label="预计退房时间" type="datetime-local" value={orderForm.expectedCheckoutTime || ''} onChange={(value) => setOrderForm({ ...orderForm, expectedCheckoutTime: value })} />
          <SelectField label="状态" value={orderForm.status || 'pending'} options={statusOptions} onChange={(value) => setOrderForm({ ...orderForm, status: value })} />
        </div>
        <div className="hint-box">
          如果订单生成错了，可以在这里修改基础信息；如果完全不需要该订单，建议点击“取消”。
        </div>
        <footer className="modal-actions">
          <button type="button" onClick={() => setEditingOrder(null)}>取消</button>
          <button type="button" onClick={saveOrder}>保存修改</button>
        </footer>
      </Modal>

      <Modal title={selectedOrder ? `订单详情 #${selectedOrder.order_id}` : '订单详情'} open={Boolean(selectedOrder)} onClose={() => setSelectedOrder(null)}>
        {selectedOrder ? (
          <>
            <div className="detail-grid">
              <p>住客：{selectedOrder.cust_name || '-'}</p>
              <p>房间：{selectedOrder.room_no || '-'}</p>
              <p>押金：{formatMoney(selectedOrder.deposit)}</p>
              <p>状态：{displayStatus(orderStatus(selectedOrder))}</p>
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
