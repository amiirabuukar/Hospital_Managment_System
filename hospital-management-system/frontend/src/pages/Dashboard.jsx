import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, CalendarCheck2, Stethoscope, BedDouble, DollarSign, Plus } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import api from '../services/api'

const PIE_COLORS = ['#3B5BDB', '#14B8A6', '#F59E0B', '#FB923C', '#A78BFA', '#CBD5E1']

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, apptRes, patientRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/appointments'),
          api.get('/patients'),
        ])
        setStats(statsRes.data)
        setAppointments(apptRes.data.slice(0, 4))
        setPatients(patientRes.data.slice(0, 4))
      } catch (e) {
        // fall back to empty state if backend isn't running yet
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const weekly = stats?.appointmentsThisWeek ?? []
  const deptData = (stats?.departmentBreakdown ?? []).map((d) => ({ name: d.department, value: Number(d.count) }))
  const deptTotal = deptData.reduce((sum, d) => sum + d.value, 0)

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between">
        <Topbar title="Dashboard" />
        <button
          onClick={() => navigate('/appointments')}
          className="btn-primary hidden md:inline-flex h-fit -mt-14"
        >
          <Plus size={16} /> New Appointment
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        <StatCard icon={Users} iconBg="bg-blue-50" iconColor="text-blue-600" label="Total Patients" value={stats?.totalPatients ?? '—'} delta="12.5% from last month" />
        <StatCard icon={CalendarCheck2} iconBg="bg-emerald-50" iconColor="text-emerald-600" label="Today's Appointments" value={stats?.todaysAppointments ?? '—'} delta="8.2% from yesterday" />
        <StatCard icon={Stethoscope} iconBg="bg-violet-50" iconColor="text-violet-600" label="Total Doctors" value={stats?.totalDoctors ?? '—'} delta="4.3% from last month" />
        <StatCard icon={BedDouble} iconBg="bg-amber-50" iconColor="text-amber-600" label="Available Beds" value={stats?.availableBeds ?? '—'} delta="2 from yesterday" deltaUp={false} />
        <StatCard icon={DollarSign} iconBg="bg-teal-50" iconColor="text-teal-600" label="Total Revenue" value={stats ? `$${Number(stats.totalRevenue).toLocaleString()}` : '—'} delta="15.3% from last month" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div className="xl:col-span-2 surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Appointments Overview</h3>
            <span className="text-xs text-slate-500 px-3 py-1.5 rounded-lg border border-slate-200">This Week</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={weekly}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B5BDB" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3B5BDB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#3B5BDB" strokeWidth={2.5} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Department Overview</h3>
          </div>
          {deptData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={180}>
                <PieChart>
                  <Pie data={deptData} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={2}>
                    {deptData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {deptData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {d.name}
                    </span>
                    <span className="font-medium text-slate-800">
                      {deptTotal ? Math.round((d.value / deptTotal) * 100) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-10 text-center">No department data yet.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Upcoming Appointments</h3>
            <a href="/appointments" className="text-xs text-brand-600 font-medium hover:text-brand-700">View All</a>
          </div>
          <div className="space-y-1">
            {appointments.length === 0 && !loading && (
              <p className="text-sm text-slate-400 py-6 text-center">No appointments yet.</p>
            )}
            {appointments.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold shrink-0">
                    {a.patient?.fullName?.[0] ?? 'P'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{a.patient?.fullName ?? 'Patient'}</p>
                    <p className="text-xs text-slate-400 truncate">{a.doctor?.department?.name ?? a.doctor?.specialization}</p>
                  </div>
                </div>
                <div className="text-xs text-slate-500 text-right hidden sm:block shrink-0 px-2">
                  <p>{a.appointmentTime}</p>
                  <p>{a.appointmentDate}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Recent Patients</h3>
            <a href="/patients" className="text-xs text-brand-600 font-medium hover:text-brand-700">View All</a>
          </div>
          <div className="space-y-1">
            {patients.length === 0 && !loading && (
              <p className="text-sm text-slate-400 py-6 text-center">No patients yet.</p>
            )}
            {patients.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs font-semibold shrink-0">
                    {p.fullName?.[0] ?? 'P'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{p.fullName}</p>
                    <p className="text-xs text-slate-400">ID: PT-{String(p.id).padStart(5, '0')}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 shrink-0 px-2">Age: {p.age ?? '—'}</p>
                <p className="text-xs text-brand-600 font-medium shrink-0">{p.gender}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
