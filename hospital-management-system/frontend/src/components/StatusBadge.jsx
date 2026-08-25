const styles = {
  CONFIRMED: 'bg-emerald-50 text-emerald-600',
  PENDING: 'bg-amber-50 text-amber-600',
  CANCELLED: 'bg-red-50 text-red-500',
  COMPLETED: 'bg-brand-50 text-brand-600',
  PAID: 'bg-emerald-50 text-emerald-600',
  UNPAID: 'bg-amber-50 text-amber-600',
}

const dotStyles = {
  CONFIRMED: 'bg-emerald-500',
  PENDING: 'bg-amber-500',
  CANCELLED: 'bg-red-500',
  COMPLETED: 'bg-brand-500',
  PAID: 'bg-emerald-500',
  UNPAID: 'bg-amber-500',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] ?? 'bg-slate-100 text-slate-600'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[status] ?? 'bg-slate-400'}`} />
      {status}
    </span>
  )
}
