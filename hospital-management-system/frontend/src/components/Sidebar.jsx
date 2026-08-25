import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, CalendarDays, Users, Stethoscope, Building2,
  Pill, FileText, Settings, HeartPulse, LogOut, ChevronLeft,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/appointments', label: 'Appointments', icon: CalendarDays },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/prescriptions', label: 'Prescriptions', icon: Pill },
  { to: '/bills', label: 'Billing', icon: FileText },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`${collapsed ? 'w-20' : 'w-64'} shrink-0 bg-navy-gradient text-slate-300 flex flex-col transition-all duration-200 relative`}
    >
      <div className="flex items-center gap-2 px-5 py-6">
        <div className="w-9 h-9 rounded-lg bg-brand-gradient flex items-center justify-center shadow-soft shrink-0">
          <HeartPulse size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-white font-bold leading-none text-base truncate">MediCare</p>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">Hospital Management</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="ml-auto text-slate-400 hover:text-white transition shrink-0"
        >
          <ChevronLeft size={16} className={collapsed ? 'rotate-180' : ''} />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-gradient text-white shadow-soft'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}

        <NavLink
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              isActive ? 'bg-brand-gradient text-white shadow-soft' : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <Settings size={18} className="shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-9 h-9 rounded-full bg-brand-gradient flex items-center justify-center text-white text-sm font-semibold shrink-0 ring-2 ring-white/10">
            {user?.fullName?.[0] ?? 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.fullName}</p>
              <p className="text-[11px] text-slate-400 truncate capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          )}
          <button onClick={logout} title="Log out" className="text-slate-400 hover:text-red-400 transition shrink-0">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
