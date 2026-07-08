import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import { useLang } from '../i18n'
import { calcDuration } from '../utils/helpers'
import { LEAVE_TYPE_COLORS, type LeaveType } from '../types'
import { BarChart3 } from 'lucide-react'

export default function Stats() {
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const leaves = useStore((s) => s.leaves)
  const { t } = useLang()

  const stats = useMemo(() => {
    if (!currentEmployeeId) return null
    const myLeaves = leaves.filter((l) => l.employeeId === currentEmployeeId)

    const totalDays = myLeaves.reduce((sum, l) => sum + calcDuration(l.startDate, l.endDate), 0)
    const activeCount = myLeaves.filter((l) => l.status === 'active').length
    const completedCount = myLeaves.filter((l) => l.status === 'completed').length
    const cancelledCount = myLeaves.filter((l) => l.status === 'cancelled').length

    // breakdown by type (only active)
    const typeBreakdown: Record<string, number> = {}
    for (const l of myLeaves) {
      if (l.status !== 'cancelled') {
        const days = calcDuration(l.startDate, l.endDate)
        typeBreakdown[l.type] = (typeBreakdown[l.type] || 0) + days
      }
    }

    return { totalDays, activeCount, completedCount, cancelledCount, typeBreakdown }
  }, [leaves, currentEmployeeId])

  if (!stats) return null

  const types = Object.keys(stats.typeBreakdown) as LeaveType[]

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-800">{t('stats.title')}</h3>
      </div>

      <div className="px-5 py-4">
        {/* big number */}
        <div className="text-center mb-4">
          <div className="text-3xl font-bold text-indigo-600">{stats.totalDays}</div>
          <div className="text-xs text-slate-400 mt-0.5">{t('stats.totalDays')}</div>
        </div>

        {/* status badges */}
        <div className="flex justify-center gap-4 mb-4 text-xs">
          <div className="text-center">
            <div className="font-semibold text-slate-700">{stats.activeCount}</div>
            <div className="text-slate-400">{t('stats.inProgress')}</div>
          </div>
          <div className="w-px bg-slate-200" />
          <div className="text-center">
            <div className="font-semibold text-slate-700">{stats.completedCount}</div>
            <div className="text-slate-400">{t('stats.completed')}</div>
          </div>
          <div className="w-px bg-slate-200" />
          <div className="text-center">
            <div className="font-semibold text-slate-500">{stats.cancelledCount}</div>
            <div className="text-slate-400">{t('stats.cancelled')}</div>
          </div>
        </div>

        {/* type breakdown */}
        {types.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500 mb-2">{t('stats.breakdown')}</div>
            {types.map((type) => {
              const days = stats.typeBreakdown[type]
              const pct = stats.totalDays > 0 ? Math.round((days / stats.totalDays) * 100) : 0
              return (
                <div key={type}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{t('leaveTypes.' + type)}</span>
                    <span className="text-slate-500">{days} {t('stats.days')}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: LEAVE_TYPE_COLORS[type],
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
