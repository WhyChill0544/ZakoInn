import { useEffect, useState } from 'react'
import { CheckCircle2, Edit3 } from 'lucide-react'
import { getCleanRecords, resolveCleanRecord, updateCleanRemark } from '../api'
import type { CleanRecord } from '../api'
import { DataTable } from '../components/DataTable'
import { formatDateTime } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'
import { StatusBadge } from '../components/StatusBadge'

export function CleaningPage({ token }: { token: string }) {
  const [records, setRecords] = useState<CleanRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [handlingId, setHandlingId] = useState<string | number | null>(null)
  const [editingRecord, setEditingRecord] = useState<CleanRecord | null>(null)
  const [remarkDraft, setRemarkDraft] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadRecords() {
    setLoading(true)
    setError('')
    try {
      setRecords(await getCleanRecords(token))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '清洁任务加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRecords()
  }, [token])

  async function resolveTask(id: string | number) {
    setHandlingId(id)
    setMessage('')
    setError('')
    try {
      await resolveCleanRecord(token, id, '清洁任务已完成')
      setMessage('清洁任务已完成')
      await loadRecords()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '清洁任务处理失败')
    } finally {
      setHandlingId(null)
    }
  }

  function openRemarkEditor(record: CleanRecord) {
    setEditingRecord(record)
    setRemarkDraft(record.remark || '')
  }

  async function saveRemark() {
    if (!editingRecord) return
    setHandlingId(editingRecord.clean_id)
    setMessage('')
    setError('')
    try {
      await updateCleanRemark(token, editingRecord.clean_id, remarkDraft)
      setMessage('清洁备注已更新')
      setEditingRecord(null)
      await loadRecords()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '清洁备注修改失败')
    } finally {
      setHandlingId(null)
    }
  }

  const rows = records.map((record) => [
    record.clean_id,
    record.room_no || '-',
    <StatusBadge key={`clean-${record.clean_id}`} status={record.clean_status} />,
    <StatusBadge key={`room-${record.clean_id}`} status={record.room_status} />,
    record.emp_name || '-',
    formatDateTime(record.clean_time),
    record.remark || '-',
    <div className="row-actions" key={`actions-${record.clean_id}`}>
      <button type="button" onClick={() => openRemarkEditor(record)}>
        <Edit3 size={16} />
        备注
      </button>
      {record.clean_status === '待二次清理' ? (
        <button
          type="button"
          disabled={handlingId === record.clean_id}
          onClick={() => resolveTask(record.clean_id)}
        >
          <CheckCircle2 size={16} />
          完成清洁
        </button>
      ) : (
        <span className="muted-text">已完成</span>
      )}
    </div>,
  ])

  return (
    <div className="page-stack">
      <Panel title="清洁任务" subtitle="Cleaning">
        {message ? <MessageBar text={message} tone="success" /> : null}
        {error ? <MessageBar text={error} tone="error" /> : null}
        {loading ? (
          <div className="empty-state">正在加载清洁任务...</div>
        ) : (
          <DataTable
            headers={['ID', '房间', '清洁状态', '房态', '保洁员', '记录时间', '备注', '操作']}
            rows={rows}
            emptyText="暂无清洁任务"
          />
        )}
      </Panel>

      <Modal title="修改清洁备注" open={Boolean(editingRecord)} onClose={() => setEditingRecord(null)}>
        <label className="form-field">
          <span>备注</span>
          <textarea value={remarkDraft} onChange={(event) => setRemarkDraft(event.target.value)} />
        </label>
        <footer className="modal-actions">
          <button type="button" onClick={() => setEditingRecord(null)}>取消</button>
          <button type="button" disabled={handlingId === editingRecord?.clean_id} onClick={saveRemark}>保存备注</button>
        </footer>
      </Modal>
    </div>
  )
}
