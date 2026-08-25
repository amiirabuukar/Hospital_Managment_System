import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Building2, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import Modal from '../components/Modal'
import api from '../services/api'
import { validateRequired, validateMinLength, runValidators, hasErrors } from '../utils/validators'

const empty = { name: '', description: '' }

export default function Departments() {
  const [departments, setDepartments] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  async function load() {
    const { data } = await api.get('/departments')
    setDepartments(data)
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

  function openEdit(d) {
    setEditing(d)
    setForm({ name: d.name, description: d.description ?? '' })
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
      name: () => validateRequired(form.name, 'Department name') || validateMinLength(form.name, 2, 'Department name'),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ name: true })
    if (hasErrors(fieldErrors)) return

    setSaving(true)
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() }
      if (editing) {
        await api.put(`/departments/${editing.id}`, payload)
      } else {
        await api.post('/departments', payload)
      }
      setModalOpen(false)
      load()
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Could not save this department. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this department?')) return
    await api.delete(`/departments/${id}`)
    load()
  }

  return (
    <DashboardLayout>
      <Topbar title="Departments" subtitle="Organize hospital departments" />

      <div className="flex justify-end mb-4">
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Department
        </button>
      </div>

      {departments.length === 0 ? (
        <div className="surface-card p-10 text-center text-slate-400 text-sm">
          No departments yet. Add your first department to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((d) => (
            <div key={d.id} className="surface-card p-5 hover:shadow-soft transition-shadow duration-200">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600">
                  <Building2 size={18} />
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(d)} className="text-slate-400 hover:text-brand-600 transition"><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(d.id)} className="text-slate-400 hover:text-red-500 transition"><Trash2 size={15} /></button>
                </div>
              </div>
              <p className="font-semibold text-slate-900 mt-3">{d.name}</p>
              <p className="text-sm text-slate-500 mt-1">{d.description}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'}>
        {apiError && (
          <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{apiError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label className="field-label">Name</label>
            <input
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              onBlur={() => markTouched('name')}
              placeholder="e.g. Cardiology"
              className={`field-input ${touched.name && errors.name ? 'field-input-error' : ''}`}
            />
            {touched.name && errors.name && <p className="field-error"><AlertCircle size={12} /> {errors.name}</p>}
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => update('description', e.target.value)}
              className="field-input resize-none" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Department'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
