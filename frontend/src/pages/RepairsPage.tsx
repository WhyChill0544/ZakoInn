import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { CheckCircle2, Edit3, PlayCircle, Plus } from 'lucide-react'
import { createRepair, getRepairs, handleRepair, updateRepairRemark } from '../api'
import type { RepairFormData, RepairRecord } from '../api'
import { DataTable } from '../components/DataTable'
import { formatDateTime } from '../components/format'
import { InputField, SelectField } from '../components/FormField'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'
import { StatusBadge } from '../components/StatusBadge'

function repairStatus(record: RepairRecord) {
  return record.status_name || record.status_code || null
}

export function RepairsPage({ token }: { token: string }) {
  const [repairs, setRepairs] = useState<RepairRecord[]>([])
  const [form, setForm] = useState<RepairFormData>({
    roomNo: '',
    categoryCode: 'other',
    priority: 'normal',
    faultTitle: '',
    faultDesc: '',
    contactPhone: '',
  })
  const [createOpen, setCreateOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [handlingId, setHandlingId] = useState<string | number | null>(null)
  const [editingRepair, setEditingRepair] = useState<RepairRecord | null>(null)
  const [remarkDraft, setRemarkDraft] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadRepairs() {
    setLoading(true)
    setError('')
    try {
      setRepairs(await getRepairs(token))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '报修任务加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRepairs()
  }, [token])

  async function updateStatus(id: string | number, status: string, resultDesc: string) {
    setHandlingId(id)
    setMessage('')
    setError('')
    try {
      await handleRepair(token, id, status, resultDesc)
      setMessage('报修任务已更新')
      await loadRepairs()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '报修任务处理失败')
    } finally {
      setHandlingId(null)
    }
  }

  async function submitRepair(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHandlingId('create')
    setMessage('')
    setError('')
    try {
      await createRepair(token, form)
      setMessage('报修任务已登记')
      setForm({
        roomNo: '',
        categoryCode: 'other',
        priority: 'normal',
        faultTitle: '',
        faultDesc: '',
        contactPhone: '',
      })
      setCreateOpen(false)
      await loadRepairs()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '报修任务登记失败')
    } finally {
      setHandlingId(null)
    }
  }

  function openRemarkEditor(record: RepairRecord) {
    setEditingRepair(record)
    setRemarkDraft(record.fault_desc || record.fault_title || '')
  }

  async function saveRemark() {
    if (!editingRepair) return
    setHandlingId(editingRepair.repair_id)
    setMessage('')
    setError('')
    try {
      await updateRepairRemark(token, editingRepair.repair_id, remarkDraft)
      setMessage('报修备注已更新')
      setEditingRepair(null)
      await loadRepairs()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '报修备注修改失败')
    } finally {
      setHandlingId(null)
    }
  }

  const rows = repairs.map((record) => {
    const status = repairStatus(record)
    return [
      record.repair_id,
      record.room_no || '-',
      record.cust_name || '-',
      record.fault_desc || record.fault_title || '-',
      <StatusBadge key={`repair-${record.repair_id}`} status={status} />,
      formatDateTime(record.submit_time),
      formatDateTime(record.accept_time),
      formatDateTime(record.finish_time),
      <div className="row-actions" key={`actions-${record.repair_id}`}>
        <button type="button" onClick={() => openRemarkEditor(record)}>
          <Edit3 size={16} />
          备注
        </button>
        {status === '待处理' ? (
          <button
            type="button"
            disabled={handlingId === record.repair_id}
            onClick={() => updateStatus(record.repair_id, '维修中', '已受理维修任务')}
          >
            <PlayCircle size={16} />
            受理
          </button>
        ) : null}
        {status !== '已修复' ? (
          <button
            type="button"
            disabled={handlingId === record.repair_id}
            onClick={() => updateStatus(record.repair_id, '已修复', '维修已完成')}
          >
            <CheckCircle2 size={16} />
            完工
          </button>
        ) : (
          <span className="muted-text">已完工</span>
        )}
      </div>,
    ]
  })

  return (
    <div className="page-stack">
      <Panel
        title="报修任务"
        subtitle="Repairs"
        action={(
          <button type="button" onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            报修登记
          </button>
        )}
      >
        {message ? <MessageBar text={message} tone="success" /> : null}
        {error ? <MessageBar text={error} tone="error" /> : null}
        {loading ? (
          <div className="empty-state">正在加载报修任务...</div>
        ) : (
          <DataTable
            headers={['ID', '房间', '住客', '故障描述', '状态', '提交时间', '受理时间', '完成时间', '操作']}
            rows={rows}
            emptyText="暂无报修任务"
          />
        )}
      </Panel>

      <Modal title="报修登记" open={createOpen} onClose={() => setCreateOpen(false)}>
        <form className="form-grid modal-form" onSubmit={submitRepair}>
          <InputField label="房间号" required value={form.roomNo} onChange={(value) => setForm({ ...form, roomNo: value })} />
          <InputField label="故障标题" required value={form.faultTitle} onChange={(value) => setForm({ ...form, faultTitle: value })} />
          <SelectField
            label="故障分类"
            value={form.categoryCode}
            options={[
              { value: 'electrical', label: '电器' },
              { value: 'plumbing', label: '水暖' },
              { value: 'furniture', label: '家具' },
              { value: 'network', label: '网络' },
              { value: 'cleaning', label: '清洁' },
              { value: 'other', label: '其他' },
            ]}
            onChange={(value) => setForm({ ...form, categoryCode: value })}
          />
          <SelectField
            label="优先级"
            value={form.priority || 'normal'}
            options={[
              { value: 'low', label: '低' },
              { value: 'normal', label: '普通' },
              { value: 'urgent', label: '紧急' },
            ]}
            onChange={(value) => setForm({ ...form, priority: value })}
          />
          <InputField label="联系电话" value={form.contactPhone || ''} onChange={(value) => setForm({ ...form, contactPhone: value })} />
          <label className="form-field modal-actions-full">
            <span>故障描述</span>
            <textarea required value={form.faultDesc} onChange={(event) => setForm({ ...form, faultDesc: event.target.value })} />
          </label>
          <div className="modal-actions modal-actions-full">
            <button type="button" onClick={() => setCreateOpen(false)}>取消</button>
            <button type="submit" disabled={handlingId === 'create'}>登记报修</button>
          </div>
        </form>
      </Modal>

      <Modal title="修改报修备注" open={Boolean(editingRepair)} onClose={() => setEditingRepair(null)}>
        <label className="form-field">
          <span>备注</span>
          <textarea value={remarkDraft} onChange={(event) => setRemarkDraft(event.target.value)} />
        </label>
        <footer className="modal-actions">
          <button type="button" onClick={() => setEditingRepair(null)}>取消</button>
          <button type="button" disabled={handlingId === editingRepair?.repair_id} onClick={saveRemark}>保存备注</button>
        </footer>
      </Modal>
    </div>
  )
}
