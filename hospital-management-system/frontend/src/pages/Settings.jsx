import DashboardLayout from '../components/DashboardLayout'
import Topbar from '../components/Topbar'
import { useAuth } from '../context/AuthContext'

export default function Settings() {
  const { user } = useAuth()
  return (
    <DashboardLayout>
      <Topbar title="Settings" subtitle="Your account details" />
      <div className="surface-card p-6 max-w-lg">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-brand-gradient flex items-center justify-center text-white text-xl font-semibold shadow-soft">
            {user?.fullName?.[0]}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{user?.fullName}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-500">Role</span>
            <span className="font-medium text-slate-800 capitalize">{user?.role?.toLowerCase()}</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
