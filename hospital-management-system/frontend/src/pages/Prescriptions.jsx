import { useEffect, useState } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import api from '../services/api'
import { validateRequired, validateMinLength, runValidators, hasErrors } from '../utils/validators'

const empty = { appointment: '', diagnosis: '', medicines: '', notes: '', issuedDate: '' }

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([])
  const [appointments, setAppointments] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  async function load() {
    const { data } = await api.get('/prescriptions')
    setPrescriptions(data)
  }

  useEffect(() => {
    load()
    api.get('/appointments').then((res) => setAppointments(res.data)).catch(() => {})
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
      appointment: () => validateRequired(form.appointment, 'Appointment'),
      diagnosis: () => validateRequired(form.diagnosis, 'Diagnosis') || validateMinLength(form.diagnosis, 3, 'Diagnosis'),
      medicines: () => validateRequired(form.medicines, 'Medicines'),
      issuedDate: () => validateRequired(form.issuedDate, 'Issued date'),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ appointment: true, diagnosis: true, medicines: true, issuedDate: true })
    if (hasErrors(fieldErrors)) return

    setSaving(true)
    try {
      const payload = {
        appointment: { id: Number(form.appointment) },
        diagnosis: form.diagnosis.trim(),
        medicines: form.medicines.trim(),
        notes: form.notes.trim(),
        issuedDate: form.issuedDate,
      }
      await api.post('/prescriptions', payload)
      setModalOpen(false)
      setForm(empty)
      load()
    } catch (err) {
      setApiError(err?.response?.data?.message || 'Could not save this prescription. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout>
      <Topbar title="Prescriptions" subtitle="Diagnoses and medicines issued to patients" />

      <div className="surface-card p-5">
        <div className="flex justify-end mb-4">
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> New Prescription
          </button>
        </div>

        <DataTable
          columns={[
            { key: 'patient', label: 'Patient', render: (r) => r.appointment?.patient?.fullName ?? '—' },
            { key: 'doctor', label: 'Doctor', render: (r) => `Dr. ${r.appointment?.doctor?.fullName ?? '—'}` },
            { key: 'diagnosis', label: 'Diagnosis' },
            { key: 'medicines', label: 'Medicines' },
            { key: 'issuedDate', label: 'Issued' },
          ]}
          rows={prescriptions}
          emptyText="No prescriptions yet. Add one after an appointment."
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Prescription">
        {apiError && (
          <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{apiError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label className="field-label">Appointment</label>
            <select value={form.appointment} onChange={(e) => update('appointment', e.target.value)}
              onBlur={() => markTouched('appointment')}
              className={`field-input bg-white ${touched.appointment && errors.appointment ? 'field-input-error' : ''}`}>
              <option value="">Select appointment</option>
              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.patient?.fullName} — {a.appointmentDate} {a.appointmentTime}
                </option>
              ))}
            </select>
            {touched.appointment && errors.appointment && <p className="field-error"><AlertCircle size={12} /> {errors.appointment}</p>}
          </div>
          <div>
            <label className="field-label">Diagnosis</label>
            <textarea rows={2} value={form.diagnosis} onChange={(e) => update('diagnosis', e.target.value)}
              onBlur={() => markTouched('diagnosis')}
              className={`field-input resize-none ${touched.diagnosis && errors.diagnosis ? 'field-input-error' : ''}`} />
            {touched.diagnosis && errors.diagnosis && <p className="field-error"><AlertCircle size={12} /> {errors.diagnosis}</p>}
          </div>
          <div>
            <label className="field-label">Medicines</label>
            <textarea rows={2} value={form.medicines} onChange={(e) => update('medicines', e.target.value)}
              onBlur={() => markTouched('medicines')}
              className={`field-input resize-none ${touched.medicines && errors.medicines ? 'field-input-error' : ''}`} />
            {touched.medicines && errors.medicines && <p className="field-error"><AlertCircle size={12} /> {errors.medicines}</p>}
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
            {saving ? 'Saving…' : 'Save Prescription'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
