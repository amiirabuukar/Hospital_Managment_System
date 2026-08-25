export default function StatCard({ icon: Icon, iconBg, iconColor, label, value, delta, deltaUp = true }) {
  return (
    <div className="surface-card p-5 hover:shadow-soft transition-shadow duration-200">
      <div className="flex items-start gap-3">
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon size={20} className={iconColor} />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-slate-500 truncate">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        </div>
      </div>
      {delta && (
        <p className={`text-xs mt-3 font-medium ${deltaUp ? 'text-emerald-600' : 'text-red-500'}`}>
          {deltaUp ? '↑' : '↓'} {delta}
        </p>
      )}
    </div>
  )
}
