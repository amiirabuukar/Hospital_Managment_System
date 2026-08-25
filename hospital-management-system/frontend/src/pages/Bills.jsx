import { useEffect, useState } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import DataTable from '../components/DataTable'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import api from '../services/api'
import { validateRequired, validatePositiveNumber, runValidators, hasErrors } from '../utils/validators'

const empty = { patient: '', amount: '', status: 'UNPAID', issuedDate: '' }

export default function Bills() {
  const [bills, setBills] = useState([])
  const [patients, setPatients] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  async function load() {
    const { data } = await api.get('/bills')
    setBills(data)
  }

  useEffect(() => {
    load()
    api.get('/patients').then((res) => setPatients(res.data)).catch(() => {})
  }, [])

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }))
  }

  function openCreate() {
    setForm(empty)
    setErrors({})
    setTouched({})
    setApiError('')
    setModalOpen(true)
  }

  function validate() {
    return runValidators({
      patient: () => validateRequired(form.patient, 'Patient'),
      amount: () => validatePositiveNumber(form.amount, { label: 'Amount' }),
      issuedDate: () => validateRequired(form.issuedDate, 'Issued date'),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ patient: true, amount: true, issuedDate: true })
    if (hasErrors(fieldErrors)) return

    setSaving(true)
    try {
      const payload = {
        patient: { id: Number(form.patient) },
        amount: Number(form.amount),
        status: form.status,
        issuedDate: form.issuedDate,
      }
      await api.post('/bills', payload)
      setModalOpen(false)
      setForm(empty)
      load()
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Could not create this bill. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const totalRevenue = bills.filter((b) => b.status === 'PAID').reduce((sum, b) => sum + Number(b.amount), 0)

  return (
    <DashboardLayout>
      <Topbar title="Billing" subtitle="Invoices and payment status" />

      <div className="surface-card p-5 mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Total Collected Revenue</p>
          <p className="text-2xl font-bold text-slate-900">${totalRevenue.toLocaleString()}</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> New Bill
        </button>
      </div>

      <div className="surface-card p-5">
        <DataTable
          columns={[
            { key: 'patient', label: 'Patient', render: (r) => r.patient?.fullName ?? '—' },
            { key: 'amount', label: 'Amount', render: (r) => `$${Number(r.amount).toLocaleString()}` },
            { key: 'issuedDate', label: 'Issued' },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={bills}
          emptyText="No bills yet. Create your first invoice to get started."
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Bill">
        {apiError && (
          <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{apiError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label className="field-label">Patient</label>
            <select value={form.patient} onChange={(e) => update('patient', e.target.value)}
              onBlur={() => markTouched('patient')}
              className={`field-input bg-white ${touched.patient && errors.patient ? 'field-input-error' : ''}`}>
              <option value="">Select patient</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </select>
            {touched.patient && errors.patient && <p className="field-error"><AlertCircle size={12} /> {errors.patient}</p>}
          </div>
          <div>
            <label className="field-label">Amount ($)</label>
            <input type="number" step="0.01" min="0.01" value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
              onBlur={() => markTouched('amount')}
              className={`field-input ${touched.amount && errors.amount ? 'field-input-error' : ''}`} />
            {touched.amount && errors.amount && <p className="field-error"><AlertCircle size={12} /> {errors.amount}</p>}
          </div>
          <div>
            <label className="field-label">Status</label>
            <select value={form.status} onChange={(e) => update('status', e.target.value)}
              className="field-input bg-white">
              <option value="UNPAID">Unpaid</option>
              <option value="PAID">Paid</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="field-label">Issued date</label>
            <input type="date" value={form.issuedDate}
              onChange={(e) => update('issuedDate', e.target.value)}
              onBlur={() => markTouched('issuedDate')}
              className={`field-input ${touched.issuedDate && errors.issuedDate ? 'field-input-error' : ''}`} />
            {touched.issuedDate && errors.issuedDate && <p className="field-error"><AlertCircle size={12} /> {errors.issuedDate}</p>}
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Creating…' : 'Create Bill'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
