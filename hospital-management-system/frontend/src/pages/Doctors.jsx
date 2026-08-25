import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import api from '../services/api'
import { validateName, validatePhone, validateRequired, runValidators, hasErrors } from '../utils/validators'

const empty = { fullName: '', specialization: '', phone: '', department: null }

export default function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  async function load(search = '') {
    const { data } = await api.get('/doctors', { params: search ? { search } : {} })
    setDoctors(data)
  }

  useEffect(() => {
    load()
    api.get('/departments').then((res) => setDepartments(res.data)).catch(() => {})
  }, [])

  function openCreate() {
    setEditing(null)
    setForm(empty)
    setErrors({})
    setTouched({})
    setApiError('')
    setModalOpen(true)
  }

  function openEdit(d) {
    setEditing(d)
    setForm({ fullName: d.fullName, specialization: d.specialization, phone: d.phone ?? '', department: d.department?.id ?? '' })
    setErrors({})
    setTouched({})
    setApiError('')
    setModalOpen(true)
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }))
  }

  function validate() {
    return runValidators({
      fullName: () => validateName(form.fullName, { label: 'Full name' }),
      specialization: () => validateRequired(form.specialization, 'Specialization'),
      phone: () => validatePhone(form.phone),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ fullName: true, specialization: true, phone: true })
    if (hasErrors(fieldErrors)) return

    setSaving(true)
    try {
      const payload = {
        fullName: form.fullName.trim(),
        specialization: form.specialization.trim(),
        phone: form.phone.trim(),
        department: form.department ? { id: Number(form.department) } : null,
      }
      if (editing) {
        await api.put(`/doctors/${editing.id}`, payload)
      } else {
        await api.post('/doctors', payload)
      }
      setModalOpen(false)
      load(query)
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Could not save this doctor. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this doctor?')) return
    await api.delete(`/doctors/${id}`)
    load(query)
  }

  return (
    <DashboardLayout>
      <Topbar title="Doctors" subtitle="Manage the medical staff directory" />

      <div className="surface-card p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="relative w-full max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); load(e.target.value) }}
              placeholder="Search doctors..."
              className="pl-9 pr-4 py-2 w-full rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
            />
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add Doctor
          </button>
        </div>

        <DataTable
          columns={[
            { key: 'fullName', label: 'Name', render: (r) => `Dr. ${r.fullName}` },
            { key: 'specialization', label: 'Specialization' },
            { key: 'department', label: 'Department', render: (r) => r.department?.name ?? '—' },
            { key: 'phone', label: 'Phone' },
            {
              key: 'actions', label: '', render: (r) => (
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(r)} className="text-slate-400 hover:text-brand-600 transition"><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(r.id)} className="text-slate-400 hover:text-red-500 transition"><Trash2 size={15} /></button>
                </div>
              ),
            },
          ]}
          rows={doctors}
          emptyText="No doctors found. Add your first doctor to get started."
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Doctor' : 'Add Doctor'}>
        {apiError && (
          <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{apiError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label className="field-label">Full name</label>
            <input
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              onBlur={() => markTouched('fullName')}
              placeholder="e.g. Hodan Ali"
              className={`field-input ${touched.fullName && errors.fullName ? 'field-input-error' : ''}`}
            />
            {touched.fullName && errors.fullName && <p className="field-error"><AlertCircle size={12} /> {errors.fullName}</p>}
          </div>
          <div>
            <label className="field-label">Specialization</label>
            <input
              value={form.specialization}
              onChange={(e) => update('specialization', e.target.value)}
              onBlur={() => markTouched('specialization')}
              placeholder="e.g. Cardiology"
              className={`field-input ${touched.specialization && errors.specialization ? 'field-input-error' : ''}`}
            />
            {touched.specialization && errors.specialization && <p className="field-error"><AlertCircle size={12} /> {errors.specialization}</p>}
          </div>
          <div>
            <label className="field-label">Department</label>
            <select value={form.department ?? ''} onChange={(e) => update('department', e.target.value)}
              className="field-input bg-white">
              <option value="">Select department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              onBlur={() => markTouched('phone')}
              placeholder="e.g. +252 61 234 5678"
              className={`field-input ${touched.phone && errors.phone ? 'field-input-error' : ''}`}
            />
            {touched.phone && errors.phone && <p className="field-error"><AlertCircle size={12} /> {errors.phone}</p>}
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Doctor'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
