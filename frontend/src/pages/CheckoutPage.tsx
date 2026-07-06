import { useCallback, useEffect, useMemo, useState } from 'react'
import { Edit3, ReceiptText, Trash2 } from 'lucide-react'
import { checkoutOrder, createFee, deleteFee, getFees, getOrders, updateFee } from '../api'
import type { ConsumeRecord, FeeFormData, Order } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField, SelectField } from '../components/FormField'
import { consumeAmount, formatDateTime, formatMoney, orderAmount } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'
import { StatusBadge } from '../components/StatusBadge'

const goodsOptions = [
  { value: '1', label: '矿泉水' },
  { value: '2', label: '方便面' },
  { value: '3', label: '牙刷套装' },
]

// 消费退房：登记消费、维护消费明细，并办理退房结算。
export function CheckoutPage({ token }: { token: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [fees, setFees] = useState<ConsumeRecord[]>([])
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [editingFee, setEditingFee] = useState<ConsumeRecord | null>(null)
  const [editQuantity, setEditQuantity] = useState('')
  const [editAmount, setEditAmount] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState<FeeFormData>({ orderId: '', roomNo: '', goodsId: '1', quantity: '1' })

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await getOrders(token, { status: 'living' }))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '退房数据加载失败')
    }
  }, [token])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  async function loadFees(orderId: string) {
    setSelectedOrderId(orderId)
    setFees(orderId ? await getFees(token, orderId) : [])
  }

  async function saveFee() {
    setMessage('')
    setError('')
    try {
      await createFee(token, form)
      setMessage('客房消费已登记')
      await loadFees(form.orderId)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '登记消费失败')
    }
  }

  async function saveEditingFee() {
    if (!editingFee) return
    try {
      await updateFee(token, editingFee.consume_id, { quantity: editQuantity, amount: editAmount })
      setEditingFee(null)
      setMessage('消费记录已修改')
      await loadFees(selectedOrderId)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '修改消费失败')
    }
  }

  async function removeFee(consumeId: string | number) {
    if (!window.confirm('确定删除这条消费记录吗？')) return
    try {
      await deleteFee(token, consumeId)
      setMessage('消费记录已删除')
      await loadFees(selectedOrderId)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '删除消费失败')
    }
  }

  async function checkout(orderId: string | number) {
    if (!window.confirm(`确定为订单 ${orderId} 办理退房结算吗？`)) return
    try {
      await checkoutOrder(token, orderId)
      setMessage(`订单 ${orderId} 已完成退房结算`)
      setFees([])
      setSelectedOrderId('')
      await loadOrders()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '退房结算失败')
    }
  }

  const selectedOrder = useMemo(
    () => orders.find((order) => String(order.order_id) === selectedOrderId),
    [orders, selectedOrderId],
  )

  const consumeTotal = useMemo(
    () => fees.reduce((sum, record) => sum + Number(consumeAmount(record) || 0), 0),
    [fees],
  )

  const roomTotal = selectedOrder ? Number(orderAmount(selectedOrder) || 0) : 0
  const settlementTotal = roomTotal + consumeTotal
  const depositAmount = Number(selectedOrder?.deposit || 0)
  const balanceAmount = settlementTotal - depositAmount

  return (
    <div className="page-stack">
      {message ? <MessageBar text={message} tone="success" /> : null}
      {error ? <MessageBar text={error} tone="error" /> : null}

      <div className="summary-strip">
        <span>在住订单 <strong>{orders.length}</strong></span>
        <span>当前消费 <strong>{formatMoney(consumeTotal)}</strong></span>
        <span>结算差额 <strong>{selectedOrder ? formatMoney(balanceAmount) : '¥0.00'}</strong></span>
      </div>

      <Panel title="登记客房消费" subtitle="Room consume" action={<button type="button" onClick={saveFee}><ReceiptText size={16} />登记消费</button>}>
        <div className="form-grid">
          <label className="form-field">
            <span>入住订单<b>*</b></span>
            <select
              value={form.orderId}
              required
              onChange={(event) => {
                const order = orders.find((item) => String(item.order_id) === event.target.value)
                setForm({ ...form, orderId: event.target.value, roomNo: order?.room_no || '' })
                void loadFees(event.target.value)
              }}
            >
              <option value="">选择订单</option>
              {orders.map((order) => (
                <option key={order.order_id} value={order.order_id}>#{order.order_id} · {order.cust_name || '-'} · {order.room_no || '-'}</option>
              ))}
            </select>
          </label>
          <InputField label="房号" required value={form.roomNo} onChange={(value) => setForm({ ...form, roomNo: value })} />
          <SelectField label="商品" value={form.goodsId} options={goodsOptions} onChange={(value) => setForm({ ...form, goodsId: value })} />
          <InputField label="数量" required value={form.quantity} onChange={(value) => setForm({ ...form, quantity: value })} />
        </div>
      </Panel>

      {selectedOrder ? (
        <Panel title="退房结算预览" subtitle={`订单 #${selectedOrder.order_id}`}>
          <div className="settlement-grid">
            <div><span>房费</span><strong>{formatMoney(orderAmount(selectedOrder))}</strong></div>
            <div><span>押金</span><strong>{formatMoney(selectedOrder.deposit)}</strong></div>
            <div><span>消费合计</span><strong>{formatMoney(consumeTotal)}</strong></div>
            <div><span>{balanceAmount >= 0 ? '需补金额' : '应退金额'}</span><strong>{formatMoney(Math.abs(balanceAmount))}</strong></div>
          </div>
          <div className="hint-box">
            结算金额 = 房费 + 客房消费 - 押金。确认无误后，在待退房订单中点击“办理退房”。
          </div>
        </Panel>
      ) : null}

      <Panel title="待退房订单" subtitle="Checkout orders">
        <DataTable
          headers={['订单号', '住客', '房间', '押金', '状态', '操作']}
          rows={orders.map((order) => [
            order.order_id,
            order.cust_name || '-',
            order.room_no || '-',
            formatMoney(order.deposit),
            <StatusBadge key={`${order.order_id}-status`} status={order.status_code || order.order_status} />,
            <button key={`${order.order_id}-checkout`} type="button" onClick={() => checkout(order.order_id)}>办理退房</button>,
          ])}
        />
      </Panel>

      <Panel title="当前订单消费明细" subtitle={selectedOrderId ? `订单 #${selectedOrderId}` : '请选择订单'}>
        <DataTable
          headers={['消费编号', '商品', '数量', '金额', '时间', '操作']}
          rows={fees.map((record) => [
            record.consume_id,
            record.goods_name || record.goods_id || '-',
            record.consume_num || record.quantity || '-',
            formatMoney(consumeAmount(record)),
            formatDateTime(record.consume_time),
            <div className="row-actions" key={`${record.consume_id}-actions`}>
              <button type="button" onClick={() => { setEditingFee(record); setEditQuantity(String(record.consume_num || record.quantity || '')); setEditAmount(String(consumeAmount(record))) }}><Edit3 size={15} />编辑</button>
              <button className="danger-button" type="button" onClick={() => removeFee(record.consume_id)}><Trash2 size={15} />删除</button>
            </div>,
          ])}
          emptyText="请选择订单或登记消费"
        />
      </Panel>

      <Modal title="修改消费记录" open={Boolean(editingFee)} onClose={() => setEditingFee(null)}>
        <div className="form-grid modal-form">
          <InputField label="数量" value={editQuantity} onChange={setEditQuantity} />
          <InputField label="金额" value={editAmount} onChange={setEditAmount} />
        </div>
        <footer className="modal-actions">
          <button type="button" onClick={() => setEditingFee(null)}>取消</button>
          <button type="button" onClick={saveEditingFee}>保存修改</button>
        </footer>
      </Modal>
    </div>
  )
}
