import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { HeartPulse, Eye, EyeOff, ShieldCheck, Activity, Users, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { validateEmail, validateRequired, runValidators, hasErrors } from '../utils/validators'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState({})

  function validate() {
    return runValidators({
      email: () => validateEmail(email),
      password: () => validateRequired(password, 'Password'),
    })
  }

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    const fieldErrors = validate()
    setErrors(fieldErrors)
    setTouched({ email: true, password: true })
    if (hasErrors(fieldErrors)) return

    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate('/')
    } catch (err) {
      if (!err?.response) {
        setApiError('Cannot reach the server. Check that the backend is running and the API URL is correct.')
      } else if (err.response.status === 401 || err.response.status === 403) {
        setApiError(err?.response?.data?.message || 'Invalid email or password')
      } else {
        setApiError(err?.response?.data?.message || `Login failed (${err.response.status}). Please try again.`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-navy-950">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-navy-gradient">
        <div className="absolute inset-0 opacity-[0.07]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }} />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-gradient flex items-center justify-center shadow-soft">
              <HeartPulse size={24} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-lg leading-none">MediCare</p>
              <p className="text-xs text-slate-400 mt-1">Hospital Management System</p>
            </div>
          </div>

          <div className="max-w-md">
            <h1 className="text-3xl font-bold leading-tight">Care coordination,<br />simplified.</h1>
            <p className="text-slate-400 mt-4 text-sm leading-relaxed">
              One dashboard for patients, doctors, appointments, prescriptions and billing —
              built for hospital staff who need clarity, not clutter.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <ShieldCheck size={16} className="text-teal-400" />
                </div>
                Role-based access for admins, doctors and staff
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Activity size={16} className="text-teal-400" />
                </div>
                Live dashboard of appointments and revenue
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Users size={16} className="text-teal-400" />
                </div>
                Full patient, doctor and department directory
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">© {new Date().getFullYear()} MediCare. All rights reserved.</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-10 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-lg bg-brand-gradient flex items-center justify-center">
              <HeartPulse size={22} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-900 leading-none">MediCare</p>
              <p className="text-xs text-slate-500 mt-0.5">Hospital Management</p>
            </div>
          </div>

          <div className="surface-card p-8 animate-slide-up">
            <h2 className="text-xl font-bold text-slate-900">Welcome back</h2>
            <p className="text-sm text-slate-500 mt-1 mb-6">Sign in to access your dashboard</p>

            {apiError && (
              <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 text-red-600 text-sm flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label className="field-label">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => markTouched('email')}
                  className={`field-input ${touched.email && errors.email ? 'field-input-error' : ''}`}
                  placeholder="you@medicare.local"
                  autoComplete="email"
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => markTouched('password')}
                    className={`field-input mt-0 pr-10 ${touched.password && errors.password ? 'field-input-error' : ''}`}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((s) => !s)}
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {touched.password && errors.password && (
                  <p className="field-error"><AlertCircle size={12} /> {errors.password}</p>
                )}
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Don't have an account? <Link to="/register" className="text-brand-600 font-medium hover:text-brand-700">Register</Link>
            </p>

            <p className="text-center text-xs text-slate-400 mt-4">
              Demo admin: admin@medicare.local / Admin@123
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
