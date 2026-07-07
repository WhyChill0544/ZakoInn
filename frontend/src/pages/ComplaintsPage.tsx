import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Plus } from 'lucide-react'
import { createComplaint, getComplaints, handleComplaint } from '../api'
import type { Complaint, ComplaintFormData } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField } from '../components/FormField'
import { formatDateTime } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'
import { StatusBadge } from '../components/StatusBadge'

function complaintStatus(complaint: Complaint) {
  const rawStatus = complaint.status_code || complaint.complaint_status || complaint.status || complaint.status_name || ''

  if (complaint.res_desc?.trim()) {
    return ['已解决', '已处理', 'resolved', 'closed', '已关闭'].includes(rawStatus) ? rawStatus : '已解决'
  }

  if (rawStatus === '已处理') return '已解决'
  return rawStatus || '待处理'
}

// 投诉处理：登记投诉并记录处理结果。
export function ComplaintsPage({ token }: { token: string }) {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [form, setForm] = useState<ComplaintFormData>({ customerId: '', customerName: '', content: '' })
  const [handleText, setHandleText] = useState('已联系住客并记录处理结果')
  const [statusFilter, setStatusFilter] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadComplaints = useCallback(async () => {
    try {
      setComplaints(await getComplaints(token))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '投诉列表加载失败')
    }
  }, [token])

  useEffect(() => {
    loadComplaints()
  }, [loadComplaints])

  async function saveComplaint() {
    try {
      await createComplaint(token, form)
      setForm({ customerId: '', customerName: '', content: '' })
      setMessage('投诉已登记')
      await loadComplaints()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '登记投诉失败')
    }
  }

  async function resolveComplaint(id: string | number) {
    if (!handleText.trim()) {
      setError('请先填写处理结果')
      return
    }
    if (!window.confirm(`确定记录投诉 ${id} 的处理结果吗？`)) return
    try {
      await handleComplaint(token, id, handleText)
      setMessage(`投诉 ${id} 已处理`)
      await loadComplaints()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '处理投诉失败')
    }
  }

  const filteredComplaints = useMemo(
    () =>
      complaints.filter((item) => {
        const currentStatus = complaintStatus(item)
        return !statusFilter || currentStatus === statusFilter
      }),
    [complaints, statusFilter],
  )

  const complaintSummary = useMemo(
    () => ({
      total: complaints.length,
      pending: complaints.filter((item) => complaintStatus(item) === '待处理').length,
      resolved: complaints.filter((item) => ['已解决', '已处理', 'resolved', 'closed', '已关闭'].includes(complaintStatus(item))).length,
    }),
    [complaints],
  )

  return (
    <div className="page-stack">
      {message ? <MessageBar text={message} tone="success" /> : null}
      {error ? <MessageBar text={error} tone="error" /> : null}

      <div className="summary-strip">
        <span>投诉总数 <strong>{complaintSummary.total}</strong></span>
        <span>待处理 <strong>{complaintSummary.pending}</strong></span>
        <span>已处理 <strong>{complaintSummary.resolved}</strong></span>
      </div>

      <Panel title="登记投诉" subtitle="Complaint form" action={<button type="button" onClick={saveComplaint}><Plus size={16} />保存投诉</button>}>
        <div className="form-grid">
          <InputField label="住客编号" value={form.customerId || ''} onChange={(value) => setForm({ ...form, customerId: value })} />
          <InputField label="住客姓名" value={form.customerName || ''} onChange={(value) => setForm({ ...form, customerName: value })} />
          <InputField label="投诉内容" required value={form.content} onChange={(value) => setForm({ ...form, content: value })} />
        </div>
      </Panel>

      <Panel title="投诉列表" subtitle="Complaint table" action={
        <div className="inline-filters">
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">全部投诉</option>
            <option value="待处理">待处理</option>
            <option value="处理中">处理中</option>
            <option value="已解决">已解决</option>
            <option value="已关闭">已关闭</option>
          </select>
          <input value={handleText} onChange={(event) => setHandleText(event.target.value)} />
        </div>
      }>
        <DataTable
          headers={['编号', '住客', '内容', '状态', '提交时间', '处理结果', '操作']}
          rows={filteredComplaints.map((item) => [
            item.comp_id,
            item.cust_name || item.cust_id || '-',
            item.comp_desc || '-',
            <StatusBadge key={`${item.comp_id}-status`} status={complaintStatus(item)} />,
            formatDateTime(item.submit_time),
            item.res_desc || '-',
            item.res_desc ? (
              <span key={`${item.comp_id}-done`} className="muted-text">已记录</span>
            ) : (
              <button key={`${item.comp_id}-handle`} type="button" onClick={() => resolveComplaint(item.comp_id)}><CheckCircle2 size={15} />记录处理</button>
            ),
          ])}
        />
      </Panel>
    </div>
  )
}
