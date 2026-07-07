import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Edit3, Plus } from 'lucide-react'
import { createUser, getUsers, updateUser } from '../api'
import type { StaffUser, UserFormData } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField, SelectField } from '../components/FormField'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'

interface UsersPageProps {
  token: string
}

const defaultForm: UserFormData = {
  name: '',
  username: '',
  password: '',
  role: '前台',
  phone: '',
  age: '',
  sex: '',
  salary: '',
  address: '',
}

const roleOptions = [
  { value: '前台', label: '前台' },
  { value: 'admin', label: 'admin' },
  { value: '保洁', label: '保洁' },
  { value: '维修', label: '维修' },
]

const sexOptions = [
  { value: '', label: '未填写' },
  { value: '男', label: '男' },
  { value: '女', label: '女' },
]

const statusOptions = [
  { value: '在职', label: '在职' },
  { value: '离职', label: '离职' },
]

function showValue(value?: string | number | null) {
  return value === undefined || value === null || value === '' ? '未填写' : value
}

// 员工账号页提供 admin 使用的新建、查看和状态维护能力。
export function UsersPage({ token }: UsersPageProps) {
  const [users, setUsers] = useState<StaffUser[]>([])
  const [form, setForm] = useState<UserFormData>(defaultForm)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<StaffUser | null>(null)
  const [editForm, setEditForm] = useState({ name: '', password: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | number | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function loadUsers() {
    setLoading(true)
    setError('')
    try {
      setUsers(await getUsers(token))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '员工账号加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [token])

  function updateField(field: keyof UserFormData, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function submitUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      await createUser(token, form)
      setMessage('员工账号已创建')
      setForm(defaultForm)
      setModalOpen(false)
      await loadUsers()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '新增员工账号失败')
    } finally {
      setSubmitting(false)
    }
  }

  async function changeStatus(id: string | number, status: string) {
    setStatusUpdatingId(id)
    setError('')
    setMessage('')

    try {
      await updateUser(token, id, { status })
      setMessage('员工状态已更新')
      await loadUsers()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '员工状态修改失败')
    } finally {
      setStatusUpdatingId(null)
    }
  }

  function openEditUser(user: StaffUser) {
    setEditingUser(user)
    setEditForm({ name: user.emp_name || '', password: '' })
  }

  async function submitEditUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingUser) return

    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      await updateUser(token, editingUser.emp_id, {
        name: editForm.name,
        password: editForm.password || undefined,
      })
      setMessage('员工账号已更新')
      setEditingUser(null)
      setEditForm({ name: '', password: '' })
      await loadUsers()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '员工账号修改失败')
    } finally {
      setSubmitting(false)
    }
  }

  const rows = users.map((item) => [
    item.emp_id,
    showValue(item.emp_name),
    showValue(item.emp_account),
    showValue(item.emp_post),
    showValue(item.emp_phone),
    <select
      key={`status-${item.emp_id}`}
      className="status-select"
      value={item.emp_status || '在职'}
      disabled={statusUpdatingId === item.emp_id}
      onChange={(event) => changeStatus(item.emp_id, event.target.value)}
    >
      {statusOptions.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>,
    showValue(item.entry_time),
    <button key={`edit-${item.emp_id}`} type="button" onClick={() => openEditUser(item)}>
      <Edit3 size={16} />
      编辑
    </button>,
  ])

  return (
    <div className="page-stack">
      <Panel
        title="员工账号"
        subtitle="USER ADMIN"
        action={(
          <button type="button" onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            新建用户
          </button>
        )}
      >
        {message ? <MessageBar text={message} tone="success" /> : null}
        {error ? <MessageBar text={error} tone="error" /> : null}
        {loading ? (
          <div className="empty-state">正在加载员工账号...</div>
        ) : (
          <DataTable
            headers={['ID', '姓名', '账号', '职位', '电话', '状态', '入职日期', '操作']}
            rows={rows}
            emptyText="暂无员工账号"
          />
        )}
      </Panel>

      <Modal title="新建用户" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="form-grid modal-form" onSubmit={submitUser}>
          <InputField label="姓名" value={form.name} required onChange={(value) => updateField('name', value)} />
          <InputField label="登录账号" value={form.username} required onChange={(value) => updateField('username', value)} />
          <InputField label="登录密码" type="password" value={form.password} required onChange={(value) => updateField('password', value)} />
          <SelectField label="职位" value={form.role} required options={roleOptions} onChange={(value) => updateField('role', value)} />
          <InputField label="电话" value={form.phone || ''} onChange={(value) => updateField('phone', value)} />
          <InputField label="年龄" type="number" value={form.age || ''} onChange={(value) => updateField('age', value)} />
          <SelectField label="性别" value={form.sex || ''} options={sexOptions} onChange={(value) => updateField('sex', value)} />
          <InputField label="薪资" type="number" value={form.salary || ''} onChange={(value) => updateField('salary', value)} />
          <InputField label="地址" value={form.address || ''} onChange={(value) => updateField('address', value)} />
          <div className="modal-actions modal-actions-full">
            <button type="button" onClick={() => setModalOpen(false)}>取消</button>
            <button type="submit" disabled={submitting}>{submitting ? '正在创建' : '创建用户'}</button>
          </div>
        </form>
      </Modal>

      <Modal title="编辑员工账号" open={Boolean(editingUser)} onClose={() => setEditingUser(null)}>
        <form className="form-grid modal-form" onSubmit={submitEditUser}>
          <InputField label="姓名" required value={editForm.name} onChange={(value) => setEditForm({ ...editForm, name: value })} />
          <InputField label="新密码" type="password" value={editForm.password} placeholder="留空则不修改密码" onChange={(value) => setEditForm({ ...editForm, password: value })} />
          <div className="modal-actions modal-actions-full">
            <button type="button" onClick={() => setEditingUser(null)}>取消</button>
            <button type="submit" disabled={submitting}>{submitting ? '正在保存' : '保存修改'}</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
