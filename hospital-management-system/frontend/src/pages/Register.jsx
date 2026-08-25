import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { HeartPulse, AlertCircle, Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { validateName, validateEmail, validatePassword, runValidators, hasErrors } from '../utils/validators'

const ROLES = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'DOCTOR', label: 'Doctor' },
  { value: 'RECEPTIONIST', label: 'Receptionist' },
  { value: 'PATIENT', label: 'Patient' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'RECEPTIONIST' })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }))
  }

  function validate() {
    return runValidators({
      fullName: () => validateName(form.fullName, { label: 'Full name' }),
      email: () => validateEmail(form.email),
      password: () => validatePassword(form.password, { minLength: 8 }),
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ fullName: true, email: true, password: true })
    if (hasErrors(fieldErrors)) return

    setLoading(true)
    try {
      await register({ ...form, fullName: form.fullName.trim(), email: form.email.trim() })
      navigate('/')
    } catch (err) {
      if (!err?.response) {
        setApiError('Cannot reach the server. Check that the backend is running and the API URL is correct.')
      } else {
        setApiError(err?.response?.data?.message || 'Registration failed')
      }
    } finally {
      setLoading(false)
    }
  }

  const pwChecks = {
    length: form.password.length >= 8,
    letterNumber: /[A-Za-z]/.test(form.password) && /[0-9]/.test(form.password),
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-gradient px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-6 justify-center">
          <div className="w-10 h-10 rounded-lg bg-brand-gradient flex items-center justify-center">
            <HeartPulse size={22} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white leading-none">MediCare</p>
            <p className="text-xs text-slate-400 mt-0.5">Hospital Management</p>
          </div>
        </div>

        <div className="surface-card p-8 animate-slide-up">
          <h2 className="text-xl font-bold text-slate-900">Create an account</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">Get staff access to the system</p>

          {apiError && (
            <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="field-label">Full name</label>
              <input
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                onBlur={() => markTouched('fullName')}
                placeholder="e.g. Amina Yusuf"
                className={`field-input ${touched.fullName && errors.fullName ? 'field-input-error' : ''}`}
              />
              {touched.fullName && errors.fullName ? (
                <p className="field-error"><AlertCircle size={12} /> {errors.fullName}</p>
              ) : (
                <p className="field-hint">Letters only — no numbers or symbols.</p>
              )}
            </div>

            <div>
              <label className="field-label">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                onBlur={() => markTouched('email')}
                placeholder="you@medicare.local"
                className={`field-input ${touched.email && errors.email ? 'field-input-error' : ''}`}
              />
              {touched.email && errors.email && (
                <p className="field-error"><AlertCircle size={12} /> {errors.email}</p>
              )}
            </div>

            <div>
              <label className="field-label">Password</label>
              <div className="relative mt-1">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  onBlur={() => markTouched('password')}
                  className={`field-input mt-0 pr-10 ${touched.password && errors.password ? 'field-input-error' : ''}`}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {touched.password && errors.password ? (
                <p className="field-error"><AlertCircle size={12} /> {errors.password}</p>
              ) : (
                <div className="mt-1.5 flex flex-col gap-1 text-xs">
                  <span className={`flex items-center gap-1 ${pwChecks.length ? 'text-emerald-600' : 'text-slate-400'}`}>
                    <Check size={12} /> At least 8 characters
                  </span>
                  <span className={`flex items-center gap-1 ${pwChecks.letterNumber ? 'text-emerald-600' : 'text-slate-400'}`}>
                    <Check size={12} /> Contains a letter and a number
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="field-label">Role</label>
              <select
                value={form.role}
                onChange={(e) => update('role', e.target.value)}
                className="field-input bg-white"
              >
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account? <Link to="/login" className="text-brand-600 font-medium hover:text-brand-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
