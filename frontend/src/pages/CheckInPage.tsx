import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { createCheckIn, getCheckIns, getRooms } from '../api'
import type { CheckInFormData, Order, Room } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField, SelectField } from '../components/FormField'
import { formatDateTime, formatMoney, orderAmount, orderStatus, roomPrice } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'
import { StatusBadge } from '../components/StatusBadge'

const emptyCheckInForm: CheckInFormData = {
  cust_name: '',
  cust_phone: '',
  cust_idcard: '',
  cust_sex: '男',
  cust_age: '',
  room_no: '',
  checkout_time: '',
  depositAmount: '100',
}

// 入住办理：填写实名信息，但后端最终用身份证号核对住客管理中的实名档案。
export function CheckInPage({ token }: { token: string }) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [form, setForm] = useState<CheckInFormData>(emptyCheckInForm)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    try {
      const [roomData, orderData] = await Promise.all([
        getRooms(token, { status: 'available' }),
        getCheckIns(token),
      ])
      setRooms(roomData)
      setOrders(orderData)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '入住数据加载失败')
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function saveCheckIn() {
    setMessage('')
    setError('')
    if (!form.cust_name || !form.cust_phone || !form.cust_idcard || !form.room_no || !form.checkout_time) {
      setError('请填写姓名、手机号、身份证号、入住房间和预计退房时间')
      return
    }
    try {
      await createCheckIn(token, form)
      setForm(emptyCheckInForm)
      setMessage('入住办理成功，房态和订单已更新')
      await loadData()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '入住办理失败')
    }
  }

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.room_no === form.room_no),
    [form.room_no, rooms],
  )

  const livingOrders = useMemo(
    () => orders.filter((order) => ['living', '已入住'].includes(orderStatus(order) || '')).length,
    [orders],
  )

  return (
    <div className="page-stack">
      {message ? <MessageBar text={message} tone="success" /> : null}
      {error ? <MessageBar text={error} tone="error" /> : null}

      <div className="process-steps">
        <div><strong>1</strong><span>选择空房</span></div>
        <div><strong>2</strong><span>填写实名信息</span></div>
        <div><strong>3</strong><span>确认押金和退房时间</span></div>
      </div>

      <div className="summary-strip">
        <span>可选空房 <strong>{rooms.length}</strong></span>
        <span>认证方式 <strong>身份证核验</strong></span>
        <span>当前在住 <strong>{livingOrders}</strong></span>
        <span>默认押金 <strong>{formatMoney(form.depositAmount)}</strong></span>
      </div>

      <Panel title="办理入住" subtitle="Check in" action={<button type="button" onClick={saveCheckIn}><ClipboardCheck size={16} />确认入住</button>}>
        <div className="form-section-title">实名认证信息</div>
        <div className="form-grid">
          <InputField label="住客姓名" required value={form.cust_name || ''} onChange={(value) => setForm({ ...form, cust_name: value })} />
          <SelectField label="性别" value={form.cust_sex || '男'} options={[{ value: '男', label: '男' }, { value: '女', label: '女' }]} onChange={(value) => setForm({ ...form, cust_sex: value })} />
          <InputField label="手机号" required value={form.cust_phone || ''} onChange={(value) => setForm({ ...form, cust_phone: value })} />
          <InputField label="身份证号" required value={form.cust_idcard} onChange={(value) => setForm({ ...form, cust_idcard: value })} />
          <InputField label="年龄" value={form.cust_age || ''} onChange={(value) => setForm({ ...form, cust_age: value })} />
        </div>
        <div className="form-section-title">入住信息</div>
        <div className="form-grid">
          <label className="form-field">
            <span>入住房间<b>*</b></span>
            <select required value={form.room_no} onChange={(event) => setForm({ ...form, room_no: event.target.value })}>
              <option value="">选择空房</option>
              {rooms.map((room) => (
                <option key={room.room_no} value={room.room_no}>
                  {room.room_no} · {room.room_type || '房间'} · {formatMoney(roomPrice(room))}
                </option>
              ))}
            </select>
          </label>
          <InputField label="预计退房时间" required type="datetime-local" value={form.checkout_time} onChange={(value) => setForm({ ...form, checkout_time: value })} />
          <InputField label="押金" value={form.depositAmount || ''} onChange={(value) => setForm({ ...form, depositAmount: value })} />
        </div>
        <div className="hint-box">
          姓名、性别和手机号用于前台核对登记；系统会用身份证号到“住客管理”中核对实名档案。
          身份证号存在则办理入住，不存在则后端会拒绝办理，请先完成住客实名认证。
        </div>
        {selectedRoom ? (
          <div className="hint-box">
            已选择 {selectedRoom.room_no}，房型 {selectedRoom.room_type || '-'}，房价 {formatMoney(roomPrice(selectedRoom))}。
            请确认身份证号已经在住客管理中登记后再提交。
          </div>
        ) : null}
      </Panel>

      <Panel title="入住记录" subtitle="Check-in orders">
        <DataTable
          headers={['订单号', '住客', '房间', '房价', '押金', '状态', '预计退房']}
          rows={orders.map((order) => [
            order.order_id,
            order.cust_name || '-',
            order.room_no || '-',
            formatMoney(orderAmount(order)),
            formatMoney(order.deposit),
            <StatusBadge key={order.order_id} status={orderStatus(order)} />,
            formatDateTime(order.expected_checkout_time),
          ])}
        />
      </Panel>
    </div>
  )
}
