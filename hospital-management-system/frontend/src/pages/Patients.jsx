import { useEffect, useState } from 'react'
import { Plus, Search, Pencil, Trash2, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import api from '../services/api'
import { validateName, validateAge, validatePhone, runValidators, hasErrors } from '../utils/validators'

const empty = { fullName: '', age: '', gender: 'Male', phone: '', address: '', medicalHistory: '' }

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  async function load(search = '') {
    const { data } = await api.get('/patients', { params: search ? { search } : {} })
    setPatients(data)
  }

  useEffect(() => { load() }, [])

  function openCreate() {
    setEditing(null)
    setForm(empty)
    setErrors({})
    setTouched({})
    setApiError('')
    setModalOpen(true)
  }

  function openEdit(p) {
    setEditing(p)
    setForm({ fullName: p.fullName, age: p.age ?? '', gender: p.gender ?? 'Male', phone: p.phone ?? '', address: p.address ?? '', medicalHistory: p.medicalHistory ?? '' })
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
      age: () => validateAge(form.age, { required: false, max: 130 }),
      phone: () => validatePhone(form.phone),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ fullName: true, age: true, phone: true })
    if (hasErrors(fieldErrors)) return

    setSaving(true)
    try {
      const payload = {
        ...form,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        medicalHistory: form.medicalHistory.trim(),
        age: form.age !== '' ? Number(form.age) : null,
      }
      if (editing) {
        await api.put(`/patients/${editing.id}`, payload)
      } else {
        await api.post('/patients', payload)
      }
      setModalOpen(false)
      load(query)
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Could not save this patient. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this patient record?')) return
    await api.delete(`/patients/${id}`)
    load(query)
  }

  return (
    <DashboardLayout>
      <Topbar title="Patients" subtitle="Manage patient records and medical history" />

      <div className="surface-card p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="relative w-full max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); load(e.target.value) }}
              placeholder="Search patients..."
              className="pl-9 pr-4 py-2 w-full rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
            />
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add Patient
          </button>
        </div>

        <DataTable
          columns={[
            { key: 'id', label: 'ID', render: (r) => `PT-${String(r.id).padStart(5, '0')}` },
            { key: 'fullName', label: 'Name' },
            { key: 'age', label: 'Age' },
            { key: 'gender', label: 'Gender' },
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
          rows={patients}
          emptyText="No patients found. Add your first patient to get started."
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Patient' : 'Add Patient'}>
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
              placeholder="e.g. Fatima Ahmed"
              className={`field-input ${touched.fullName && errors.fullName ? 'field-input-error' : ''}`}
            />
            {touched.fullName && errors.fullName && <p className="field-error"><AlertCircle size={12} /> {errors.fullName}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label">Age</label>
              <input
                type="number"
                min="0"
                max="130"
                value={form.age}
                onChange={(e) => update('age', e.target.value)}
                onBlur={() => markTouched('age')}
                className={`field-input ${touched.age && errors.age ? 'field-input-error' : ''}`}
              />
              {touched.age && errors.age && <p className="field-error"><AlertCircle size={12} /> {errors.age}</p>}
            </div>
            <div>
              <label className="field-label">Gender</label>
              <select value={form.gender} onChange={(e) => update('gender', e.target.value)}
                className="field-input bg-white">
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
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
          <div>
            <label className="field-label">Address</label>
            <input value={form.address} onChange={(e) => update('address', e.target.value)}
              className="field-input" />
          </div>
          <div>
            <label className="field-label">Medical history</label>
            <textarea rows={3} value={form.medicalHistory} onChange={(e) => update('medicalHistory', e.target.value)}
              className="field-input resize-none" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Patient'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
