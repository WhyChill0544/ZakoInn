import { useCallback, useEffect, useMemo, useState } from 'react'
import { Edit3, Eye, Plus } from 'lucide-react'
import { createCustomer, getCustomers, updateCustomer } from '../api'
import type { Customer, CustomerFormData } from '../api'
import { DataTable } from '../components/DataTable'
import { InputField, SelectField } from '../components/FormField'
import { MessageBar } from '../components/MessageBar'
import { Modal } from '../components/Modal'
import { Panel } from '../components/Panel'
import { VipBadge } from '../components/VipBadge'

const emptyCustomerForm: CustomerFormData = {
  name: '',
  phone: '',
  idNo: '',
  sex: '男',
  age: '',
  vipLevel: '普通',
  remark: '',
}

function customerToForm(customer: Customer): CustomerFormData {
  return {
    name: customer.cust_name || '',
    phone: customer.cust_phone || '',
    idNo: customer.cust_idcard || '',
    sex: customer.cust_sex || '男',
    age: String(customer.cust_age || ''),
    vipLevel: customer.vip_level || customer.vip_name || '普通',
    remark: customer.cust_remark || '',
  }
}

function customerVipLevel(customer: Customer) {
  return customer.vip_level || customer.vip_name || '普通'
}

function isVipCustomer(customer: Customer) {
  return customerVipLevel(customer) !== '普通'
}

// 住客管理：维护实名资料，供入住办理和订单查询使用。
export function CustomersPage({ token }: { token: string }) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [keyword, setKeyword] = useState('')
  const [form, setForm] = useState<CustomerFormData>(emptyCustomerForm)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadCustomers = useCallback(async () => {
    try {
      setCustomers(await getCustomers(token, keyword))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '住客列表加载失败')
    }
  }, [keyword, token])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  async function saveCustomer() {
    setMessage('')
    setError('')
    try {
      await createCustomer(token, form)
      setForm(emptyCustomerForm)
      setMessage('住客资料已保存')
      await loadCustomers()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '保存住客失败')
    }
  }

  async function saveEditingCustomer() {
    if (!editingCustomer) return
    setMessage('')
    setError('')
    try {
      await updateCustomer(token, editingCustomer.cust_id, form)
      setEditingCustomer(null)
      setMessage('住客资料已更新')
      await loadCustomers()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '更新住客失败')
    }
  }

  const customerSummary = useMemo(
    () => ({
      total: customers.length,
      vip: customers.filter(isVipCustomer).length,
      missingRemark: customers.filter((customer) => !customer.cust_remark).length,
    }),
    [customers],
  )

  return (
    <div className="page-stack">
      {message ? <MessageBar text={message} tone="success" /> : null}
      {error ? <MessageBar text={error} tone="error" /> : null}

      <div className="summary-strip">
        <span>住客档案 <strong>{customerSummary.total}</strong></span>
        <span>会员住客 <strong>{customerSummary.vip}</strong></span>
        <span>待补备注 <strong>{customerSummary.missingRemark}</strong></span>
      </div>

      <Panel title="新增住客" subtitle="Customer form" action={<button type="button" onClick={saveCustomer}><Plus size={16} />保存住客</button>}>
        <div className="form-grid">
          <InputField label="姓名" required value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
          <InputField label="手机号" required value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
          <InputField label="身份证号" required value={form.idNo} onChange={(value) => setForm({ ...form, idNo: value })} />
          <SelectField label="性别" value={form.sex || '男'} options={[{ value: '男', label: '男' }, { value: '女', label: '女' }]} onChange={(value) => setForm({ ...form, sex: value })} />
          <InputField label="年龄" value={form.age || ''} onChange={(value) => setForm({ ...form, age: value })} />
          <SelectField label="会员等级" value={form.vipLevel || '普通'} options={[{ value: '普通', label: '普通' }, { value: '银卡', label: '银卡' }, { value: '金卡', label: '金卡' }]} onChange={(value) => setForm({ ...form, vipLevel: value })} />
          <InputField label="备注" value={form.remark || ''} onChange={(value) => setForm({ ...form, remark: value })} />
        </div>
      </Panel>

      <Panel title="住客列表" subtitle="Customer table" action={
        <input placeholder="搜索姓名、手机号或证件号" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
      }>
        <DataTable
          headers={['编号', '姓名', '电话', '身份证号', '性别', '会员', '备注', '操作']}
          rows={customers.map((customer) => [
            customer.cust_id,
            customer.cust_name || '-',
            customer.cust_phone || '-',
            customer.cust_idcard || '-',
            customer.cust_sex || '-',
            <VipBadge key={`${customer.cust_id}-vip`} level={customerVipLevel(customer)} />,
            customer.cust_remark || '-',
            <div className="row-actions" key={`${customer.cust_id}-actions`}>
              <button type="button" onClick={() => setViewingCustomer(customer)}><Eye size={15} />详情</button>
              <button type="button" onClick={() => { setEditingCustomer(customer); setForm(customerToForm(customer)) }}><Edit3 size={15} />编辑</button>
            </div>,
          ])}
        />
      </Panel>

      <Modal title="住客档案" open={Boolean(viewingCustomer)} onClose={() => setViewingCustomer(null)}>
        {viewingCustomer ? (
          <div className="detail-grid">
            <p>编号：{viewingCustomer.cust_id}</p>
            <p>姓名：{viewingCustomer.cust_name || '-'}</p>
            <p>电话：{viewingCustomer.cust_phone || '-'}</p>
            <p>性别：{viewingCustomer.cust_sex || '-'}</p>
            <p>年龄：{viewingCustomer.cust_age || '-'}</p>
            <p>会员：<VipBadge level={customerVipLevel(viewingCustomer)} /></p>
            <p>证件：{viewingCustomer.cust_idcard || '-'}</p>
            <p>备注：{viewingCustomer.cust_remark || '-'}</p>
          </div>
        ) : null}
      </Modal>

      <Modal title="编辑住客" open={Boolean(editingCustomer)} onClose={() => setEditingCustomer(null)}>
        <div className="form-grid modal-form">
          <InputField label="姓名" required value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
          <InputField label="手机号" required value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
          <InputField label="身份证号" required value={form.idNo} onChange={(value) => setForm({ ...form, idNo: value })} />
          <SelectField label="性别" value={form.sex || '男'} options={[{ value: '男', label: '男' }, { value: '女', label: '女' }]} onChange={(value) => setForm({ ...form, sex: value })} />
          <InputField label="年龄" value={form.age || ''} onChange={(value) => setForm({ ...form, age: value })} />
          <SelectField label="会员等级" value={form.vipLevel || '普通'} options={[{ value: '普通', label: '普通' }, { value: '银卡', label: '银卡' }, { value: '金卡', label: '金卡' }]} onChange={(value) => setForm({ ...form, vipLevel: value })} />
          <InputField label="备注" value={form.remark || ''} onChange={(value) => setForm({ ...form, remark: value })} />
        </div>
        <footer className="modal-actions">
          <button type="button" onClick={() => setEditingCustomer(null)}>取消</button>
          <button type="button" onClick={saveEditingCustomer}>保存修改</button>
        </footer>
      </Modal>
    </div>
  )
}
