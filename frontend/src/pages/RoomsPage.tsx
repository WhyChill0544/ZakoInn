import { useCallback, useEffect, useMemo, useState } from 'react'
import { Edit3, Plus, Trash2 } from 'lucide-react'
import { createRoom, deleteRoom, getRooms, updateRoom, updateRoomStatus } from '../api'
import type { Room, RoomFormData } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField, SelectField } from '../components/FormField'
import { formatMoney, normalizeRoomStatus, roomPrice, roomStatusEditOptions, roomStatusOptions } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'
import { StatusBadge } from '../components/StatusBadge'

const emptyRoomForm: RoomFormData = {
  roomNo: '',
  roomType: '标准间',
  floor: '',
  price: '',
  status: 'available',
  area: '',
  facility: '空调、电视、独立卫浴',
  wifi: '',
}

function roomToForm(room: Room): RoomFormData {
  return {
    roomNo: room.room_no,
    roomType: room.room_type || '标准间',
    floor: String(room.floor || ''),
    price: String(room.room_price || ''),
    status: normalizeRoomStatus(room.room_status),
    area: String(room.room_area || ''),
    facility: room.room_facility || '',
    wifi: room.wifi || '',
  }
}

interface RoomsPageProps {
  token: string
  searchKeyword?: string
}

// 房间管理：查询、新增、编辑、删除和维护房态。
export function RoomsPage({ token, searchKeyword = '' }: RoomsPageProps) {
  const [rooms, setRooms] = useState<Room[]>([])
  const [keyword, setKeyword] = useState(searchKeyword)
  const [status, setStatus] = useState('')
  const [floorFilter, setFloorFilter] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [form, setForm] = useState<RoomFormData>(emptyRoomForm)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadRooms = useCallback(async () => {
    setError('')
    try {
      setRooms(await getRooms(token, { keyword, status }))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '房间列表加载失败')
    }
  }, [keyword, status, token])

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  useEffect(() => {
    setKeyword(searchKeyword)
  }, [searchKeyword])

  const filteredRooms = useMemo(
    () =>
      rooms.filter((room) => {
        const matchFloor = !floorFilter || String(room.floor || '') === floorFilter
        const matchPrice = !maxPrice || Number(roomPrice(room)) <= Number(maxPrice)
        return matchFloor && matchPrice
      }),
    [floorFilter, maxPrice, rooms],
  )

  const roomSummary = useMemo(
    () => ({
      total: rooms.length,
      available: rooms.filter((room) => normalizeRoomStatus(room.room_status) === 'available').length,
      occupied: rooms.filter((room) => normalizeRoomStatus(room.room_status) === 'occupied').length,
      cleaning: rooms.filter((room) => normalizeRoomStatus(room.room_status) === 'cleaning').length,
      maintenance: rooms.filter((room) => normalizeRoomStatus(room.room_status) === 'maintenance').length,
    }),
    [rooms],
  )

  const floorOptions = useMemo(
    () => Array.from(new Set(rooms.map((room) => String(room.floor || '')).filter(Boolean))).sort(),
    [rooms],
  )

  async function saveRoom() {
    setMessage('')
    setError('')
    try {
      await createRoom(token, form)
      setForm(emptyRoomForm)
      setMessage('房间已保存')
      await loadRooms()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '保存房间失败')
    }
  }

  async function saveEditingRoom() {
    if (!editingRoom) return
    setMessage('')
    setError('')
    try {
      await updateRoom(token, editingRoom.room_no, form)
      setEditingRoom(null)
      setMessage('房间信息已更新')
      await loadRooms()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新房间失败')
    }
  }

  async function changeStatus(roomNo: string, nextStatus: string) {
    try {
      await updateRoomStatus(token, roomNo, nextStatus, '前端页面修改房态')
      await loadRooms()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '修改房态失败')
    }
  }

  async function removeRoom(roomNo: string) {
    if (!window.confirm(`确定删除房间 ${roomNo} 吗？`)) return
    try {
      await deleteRoom(token, roomNo)
      setMessage(`房间 ${roomNo} 已删除`)
      await loadRooms()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '删除房间失败')
    }
  }

  return (
    <div className="page-stack">
      {message ? <MessageBar text={message} tone="success" /> : null}
      {error ? <MessageBar text={error} tone="error" /> : null}

      <div className="summary-strip">
        <span>房间总数 <strong>{roomSummary.total}</strong></span>
        <span>空闲 <strong>{roomSummary.available}</strong></span>
        <span>已入住 <strong>{roomSummary.occupied}</strong></span>
        <span>待打扫 <strong>{roomSummary.cleaning}</strong></span>
        <span>维修中 <strong>{roomSummary.maintenance}</strong></span>
      </div>

      <Panel title="新增房间" subtitle="Room form" action={
        <div className="row-actions">
          <button type="button" onClick={() => setShowCreateForm((visible) => !visible)}>
            <Plus size={16} />{showCreateForm ? '收起表单' : '新增房间'}
          </button>
          {showCreateForm ? <button type="button" onClick={saveRoom}>保存房间</button> : null}
        </div>
      }>
        {showCreateForm ? (
          <div className="form-grid">
            <InputField label="房号" required value={form.roomNo} onChange={(value) => setForm({ ...form, roomNo: value })} />
            <InputField label="房型" required value={form.roomType} onChange={(value) => setForm({ ...form, roomType: value })} />
            <InputField label="楼层" value={form.floor || ''} onChange={(value) => setForm({ ...form, floor: value })} />
            <InputField label="房价" required value={form.price} onChange={(value) => setForm({ ...form, price: value })} />
            <SelectField label="状态" value={form.status || 'available'} options={roomStatusEditOptions} onChange={(value) => setForm({ ...form, status: value })} />
            <InputField label="面积" value={form.area || ''} onChange={(value) => setForm({ ...form, area: value })} />
            <InputField label="设施" value={form.facility || ''} onChange={(value) => setForm({ ...form, facility: value })} />
            <InputField label="WiFi" value={form.wifi || ''} onChange={(value) => setForm({ ...form, wifi: value })} />
          </div>
        ) : (
          <div className="empty-state">点击“新增房间”后填写房号、房型、楼层和房价。</div>
        )}
      </Panel>

      <Panel title="房间列表" subtitle="Room table" action={
        <div className="inline-filters">
          <input placeholder="按房号或房型搜索" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          <select value={floorFilter} onChange={(event) => setFloorFilter(event.target.value)}>
            <option value="">全部楼层</option>
            {floorOptions.map((floor) => <option key={floor} value={floor}>{floor} 层</option>)}
          </select>
          <input placeholder="最高房价" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {roomStatusOptions.map((item) => <option key={item.value || 'all'} value={item.value}>{item.label}</option>)}
          </select>
        </div>
      }>
        <DataTable
          headers={['房号', '房型', '楼层', '价格', 'WiFi', '状态', '操作']}
          rows={filteredRooms.map((room) => [
            room.room_no,
            room.room_type || '-',
            room.floor || '-',
            formatMoney(roomPrice(room)),
            room.wifi || '-',
            <StatusBadge key={`${room.room_no}-status`} status={room.room_status} />,
            <div className="row-actions" key={`${room.room_no}-actions`}>
              <select value={normalizeRoomStatus(room.room_status)} onChange={(event) => changeStatus(room.room_no, event.target.value)}>
                {roomStatusEditOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <button type="button" onClick={() => { setEditingRoom(room); setForm(roomToForm(room)) }}><Edit3 size={15} />编辑</button>
              <button className="danger-button" type="button" onClick={() => removeRoom(room.room_no)}><Trash2 size={15} />删除</button>
            </div>,
          ])}
        />
      </Panel>

      <Modal title="编辑房间" open={Boolean(editingRoom)} onClose={() => setEditingRoom(null)}>
        <div className="form-grid modal-form">
          <InputField label="房号" required value={form.roomNo} onChange={(value) => setForm({ ...form, roomNo: value })} />
          <InputField label="房型" required value={form.roomType} onChange={(value) => setForm({ ...form, roomType: value })} />
          <InputField label="楼层" value={form.floor || ''} onChange={(value) => setForm({ ...form, floor: value })} />
          <InputField label="房价" required value={form.price} onChange={(value) => setForm({ ...form, price: value })} />
          <SelectField label="状态" value={form.status || 'available'} options={roomStatusEditOptions} onChange={(value) => setForm({ ...form, status: value })} />
          <InputField label="面积" value={form.area || ''} onChange={(value) => setForm({ ...form, area: value })} />
          <InputField label="设施" value={form.facility || ''} onChange={(value) => setForm({ ...form, facility: value })} />
          <InputField label="WiFi" value={form.wifi || ''} onChange={(value) => setForm({ ...form, wifi: value })} />
        </div>
        <footer className="modal-actions">
          <button type="button" onClick={() => setEditingRoom(null)}>取消</button>
          <button type="button" onClick={saveEditingRoom}>保存修改</button>
        </footer>
      </Modal>
    </div>
  )
}
