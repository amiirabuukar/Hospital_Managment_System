import { useEffect, useState } from 'react'
import { Plus, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import DataTable from '../components/DataTable'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import api from '../services/api'
import { validateRequired, validateMinLength, runValidators, hasErrors } from '../utils/validators'

const empty = {
  patient: '',
  doctor: '',
  appointmentDate: '',
  appointmentTime: '',
  reason: '',
  status: 'PENDING',
}

const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']

export default function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])

  const [filter, setFilter] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState('')

  async function load() {
    try {
      const { data } = await api.get(
        '/appointments',
        filter !== 'ALL' ? { params: { status: filter } } : {}
      )
      setAppointments(data || [])
    } catch (error) {
      console.error('Failed to load appointments:', error)
    }
  }

  useEffect(() => {
    load()
  }, [filter])

  useEffect(() => {
    api.get('/patients')
      .then((res) => setPatients(res.data || []))
      .catch((error) => console.error('Failed to load patients:', error))

    api.get('/doctors')
      .then((res) => setDoctors(res.data || []))
      .catch((error) => console.error('Failed to load doctors:', error))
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

  // Field-level validation (required-ness, formatting). The patient/doctor
  // "does this name actually match a record" check runs separately in
  // handleSubmit because it depends on the loaded patients/doctors lists.
  function validate() {
    return runValidators({
      patient: () => validateRequired(form.patient, 'Patient'),
      doctor: () => validateRequired(form.doctor, 'Doctor'),
      appointmentDate: () => validateRequired(form.appointmentDate, 'Date'),
      appointmentTime: () => validateRequired(form.appointmentTime, 'Time'),
      reason: () => validateRequired(form.reason, 'Reason') || validateMinLength(form.reason, 3, 'Reason'),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')

    const fieldErrors = validate()
    setTouched({ patient: true, doctor: true, appointmentDate: true, appointmentTime: true, reason: true })

    const patientName = form.patient.trim()
    const doctorName = form.doctor.trim()

    const selectedPatient = patients.find(
      (p) => p.fullName && p.fullName.trim().toLowerCase() === patientName.toLowerCase()
    )
    const selectedDoctor = doctors.find(
      (d) => d.fullName && d.fullName.trim().toLowerCase() === doctorName.toLowerCase()
    )

    if (patientName && !selectedPatient) {
      fieldErrors.patient = 'No patient with this exact name was found. Pick one from the list.'
    }
    if (doctorName && !selectedDoctor) {
      fieldErrors.doctor = 'No doctor with this exact name was found. Pick one from the list.'
    }

    setErrors(fieldErrors)
    if (hasErrors(fieldErrors)) return

    setSaving(true)
    try {
      const payload = {
        patient: { id: selectedPatient.id },
        doctor: { id: selectedDoctor.id },
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        reason: form.reason.trim(),
        status: form.status,
      }

      await api.post('/appointments', payload)

      setModalOpen(false)
      setForm(empty)
      await load()
    } catch (error) {
      console.error('Appointment error:', error)
      setApiError(error.response?.data?.message || 'Failed to schedule appointment.')
    } finally {
      setSaving(false)
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await api.patch(`/appointments/${id}/status`, { status })
      await load()
    } catch (error) {
      console.error('Failed to update status:', error)
      alert(error.response?.data?.message || 'Failed to update appointment status.')
    }
  }

  return (
    <DashboardLayout>
      <Topbar title="Appointments" subtitle="Schedule and track patient visits" />

      <div className="surface-card p-5">
        <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {['ALL', ...STATUSES].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  filter === s
                    ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                    : 'border-slate-200 text-slate-500 hover:border-brand-300 hover:text-brand-600'
                }`}
              >
                {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> New Appointment
          </button>
        </div>

        <DataTable
          columns={[
            { key: 'patient', label: 'Patient', render: (r) => r.patient?.fullName || r.patient || '—' },
            { key: 'doctor', label: 'Doctor', render: (r) => r.doctor?.fullName || r.doctor || '—' },
            { key: 'appointmentDate', label: 'Date' },
            { key: 'appointmentTime', label: 'Time' },
            { key: 'reason', label: 'Reason' },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <select
                  value={r.status}
                  onChange={(e) => handleStatusChange(r.id, e.target.value)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ),
            },
          ]}
          rows={appointments}
          emptyText="No appointments found for this filter."
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Appointment">
        {apiError && (
          <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> <span>{apiError}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label className="field-label">Patient</label>
            <input
              type="text"
              value={form.patient}
              onChange={(e) => update('patient', e.target.value)}
              onBlur={() => markTouched('patient')}
              placeholder="Enter patient name"
              list="patients-list"
              className={`field-input ${touched.patient && errors.patient ? 'field-input-error' : ''}`}
            />
            <datalist id="patients-list">
              {patients.map((p) => <option key={p.id} value={p.fullName} />)}
            </datalist>
            {touched.patient && errors.patient && <p className="field-error"><AlertCircle size={12} /> {errors.patient}</p>}
          </div>

          <div>
            <label className="field-label">Doctor</label>
            <input
              type="text"
              value={form.doctor}
              onChange={(e) => update('doctor', e.target.value)}
              onBlur={() => markTouched('doctor')}
              placeholder="Enter doctor name"
              list="doctors-list"
              className={`field-input ${touched.doctor && errors.doctor ? 'field-input-error' : ''}`}
            />
            <datalist id="doctors-list">
              {doctors.map((d) => <option key={d.id} value={d.fullName} />)}
            </datalist>
            {touched.doctor && errors.doctor && <p className="field-error"><AlertCircle size={12} /> {errors.doctor}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label">Date</label>
              <input
                type="date"
                value={form.appointmentDate}
                onChange={(e) => update('appointmentDate', e.target.value)}
                onBlur={() => markTouched('appointmentDate')}
                className={`field-input ${touched.appointmentDate && errors.appointmentDate ? 'field-input-error' : ''}`}
              />
              {touched.appointmentDate && errors.appointmentDate && <p className="field-error"><AlertCircle size={12} /> {errors.appointmentDate}</p>}
            </div>
            <div>
              <label className="field-label">Time</label>
              <input
                type="time"
                value={form.appointmentTime}
                onChange={(e) => update('appointmentTime', e.target.value)}
                onBlur={() => markTouched('appointmentTime')}
                className={`field-input ${touched.appointmentTime && errors.appointmentTime ? 'field-input-error' : ''}`}
              />
              {touched.appointmentTime && errors.appointmentTime && <p className="field-error"><AlertCircle size={12} /> {errors.appointmentTime}</p>}
            </div>
          </div>

          <div>
            <label className="field-label">Reason</label>
            <textarea
              rows={2}
              value={form.reason}
              onChange={(e) => update('reason', e.target.value)}
              onBlur={() => markTouched('reason')}
              placeholder="Example: Headache, fever, follow-up, general checkup..."
              className={`field-input resize-none ${touched.reason && errors.reason ? 'field-input-error' : ''}`}
            />
            {touched.reason && errors.reason && <p className="field-error"><AlertCircle size={12} /> {errors.reason}</p>}
          </div>

          <div>
            <label className="field-label">Status</label>
            <select value={form.status} onChange={(e) => update('status', e.target.value)}
              className="field-input bg-white">
              {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
            {saving ? 'Scheduling…' : 'Schedule Appointment'}
          </button>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
