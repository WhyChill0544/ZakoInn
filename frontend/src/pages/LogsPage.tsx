import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Filter, Search } from 'lucide-react'
import { getOperationLogs } from '../api'
import type { OperationLog } from '../api'
import { DataTable } from '../components/DataTable'
import { formatDateTime } from '../components/format'
import { MessageBar } from '../components/MessageBar'
import { Panel } from '../components/Panel'

const operateTypeOptions = [
  { value: '', label: '全部类型' },
  { value: '开单', label: '开单' },
  { value: '收款', label: '收款' },
  { value: '改价', label: '改价' },
  { value: '报修处理', label: '报修处理' },
  { value: '员工修改', label: '员工修改' },
  { value: '其他', label: '其他' },
]

function showValue(value?: string | number | null) {
  return value === undefined || value === null || value === '' ? '-' : value
}

function employeeText(log: OperationLog) {
  if (log.emp_name && log.emp_account) return `${log.emp_name} (${log.emp_account})`
  return log.emp_name || log.emp_account || log.emp_id || '-'
}

export function LogsPage({ token }: { token: string }) {
  const [logs, setLogs] = useState<OperationLog[]>([])
  const [keyword, setKeyword] = useState('')
  const [operateType, setOperateType] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadLogs(filters = { keyword, type: operateType }) {
    setLoading(true)
    setError('')

    try {
      setLogs(await getOperationLogs(token, filters))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '操作日志加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLogs()
  }, [token])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    loadLogs()
  }

  function changeOperateType(value: string) {
    setOperateType(value)
    loadLogs({ keyword, type: value })
  }

  const rows = logs.map((log) => [
    log.log_id,
    showValue(log.operate_type),
    showValue(log.operate_content),
    employeeText(log),
    formatDateTime(log.operate_time),
    showValue(log.ip_addr),
  ])

  return (
    <div className="page-stack">
      <Panel
        title="操作日志"
        subtitle="AUDIT LOG"
        action={(
          <form className="inline-filters" onSubmit={submitSearch}>
            <label>
              <Filter size={15} />
              <select value={operateType} onChange={(event) => changeOperateType(event.target.value)}>
                {operateTypeOptions.map((item) => (
                  <option key={item.value || 'all'} value={item.value}>{item.label}</option>
                ))}
              </select>
            </label>
            <label>
              <Search size={15} />
              <input
                value={keyword}
                placeholder="搜索内容、员工或 IP"
                onChange={(event) => setKeyword(event.target.value)}
              />
            </label>
            <button type="submit">查询</button>
          </form>
        )}
      >
        {error ? <MessageBar text={error} tone="error" /> : null}
        {loading ? (
          <div className="empty-state">正在加载操作日志...</div>
        ) : (
          <DataTable
            headers={['ID', '操作类型', '操作内容', '操作员工', '操作时间', 'IP 地址']}
            rows={rows}
            emptyText="暂无操作日志"
            maxVisibleRows={15}
          />
        )}
      </Panel>
    </div>
  )
}
