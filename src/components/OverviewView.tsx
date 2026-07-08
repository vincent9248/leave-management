import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import { useLang } from '../i18n'
import { LEAVE_TYPE_COLORS } from '../types'
import { calcDuration, fmtDateRange } from '../utils/helpers'
import { exportLeavesToCsv } from '../utils/exportCsv'
import { Download, Users, CalendarDays } from 'lucide-react'

export default function OverviewView() {
  const employees = useStore((s) => s.employees)
  const leaves = useStore((s) => s.leaves)
  const filter = useStore((s) => s.filter)
  const getFilteredLeaves = useStore((s) => s.getFilteredLeaves)
  const { t } = useLang()

  const activeLeaves = useMemo(() => {
    const allLeaves = leaves.filter((l) => l.status === 'active')
    return getFilteredLeaves(allLeaves)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
  }, [leaves, filter, getFilteredLeaves])

  const completedLeaves = useMemo(() => {
    const allLeaves = leaves.filter((l) => l.status === 'completed')
    return getFilteredLeaves(allLeaves)
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  }, [leaves, filter, getFilteredLeaves])

  // Group active leaves by employee
  const groupedByEmployee = useMemo(() => {
    const map = new Map<string, typeof activeLeaves>()
    for (const l of activeLeaves) {
      const existing = map.get(l.employeeId) || []
      existing.push(l)
      map.set(l.employeeId, existing)
    }
    // sort by employee name
    return [...map.entries()]
      .map(([empId, empLeaves]) => ({
        employee: employees.find((e) => e.id === empId)!,
        leaves: empLeaves,
      }))
      .filter((g) => g.employee)
      .sort((a, b) => a.employee.name.localeCompare(b.employee.name))
  }, [activeLeaves, employees])

  const totalActiveDays = useMemo(() => {
    return activeLeaves.reduce((sum, l) => sum + calcDuration(l.startDate, l.endDate), 0)
  }, [activeLeaves])

  const handleExport = () => {
    const allDisplayed = [...activeLeaves, ...completedLeaves]
    exportLeavesToCsv(allDisplayed, employees, t)
  }

  const activeCount = activeLeaves.length

  return (
    <div className="space-y-6">
      {/* stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-600">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{activeCount}</div>
              <div className="text-xs text-slate-400">{t('overview.activeLeaves')}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{groupedByEmployee.length}</div>
              <div className="text-xs text-slate-400">{t('overview.employeesOnLeave')}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-600">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{totalActiveDays}</div>
              <div className="text-xs text-slate-400">{t('overview.totalDays')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* export button */}
      <div className="flex justify-end">
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {t('overview.exportCsv')}
        </button>
      </div>

      {/* active leaves by employee */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">{t('overview.currentLeaves')}</h3>
        </div>

        {groupedByEmployee.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-3xl mb-2">🎉</div>
            <p className="text-slate-400 text-sm">{t('overview.noActiveLeaves')}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {groupedByEmployee.map(({ employee: emp, leaves: empLeaves }) => (
              <div key={emp.id} className="px-5 py-4">
                <div className="flex items-center gap-2.5 mb-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                    style={{ backgroundColor: emp.color }}
                  >
                    {emp.name.slice(0, 1)}
                  </div>
                  <div>
                    <span className="font-medium text-sm text-slate-800">{emp.name}</span>
                    <span className="text-xs text-slate-400 ml-2">{emp.department}</span>
                  </div>
                  <span className="ml-auto text-xs text-slate-400">
                    {empLeaves.reduce((s, l) => s + calcDuration(l.startDate, l.endDate), 0)} {t('overview.days')}
                  </span>
                </div>
                <div className="space-y-2 pl-10">
                  {empLeaves.map((l) => (
                    <div key={l.id} className="flex items-center gap-3 text-sm">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: LEAVE_TYPE_COLORS[l.type] }}
                      />
                      <span className="text-slate-700 font-medium">{fmtDateRange(l.startDate, l.endDate)}</span>
                      <span
                        className="px-1.5 py-0.5 rounded text-xs font-medium"
                        style={{
                          backgroundColor: LEAVE_TYPE_COLORS[l.type] + '18',
                          color: LEAVE_TYPE_COLORS[l.type],
                        }}
                      >
                        {t('leaveTypes.' + l.type)}
                      </span>
                      <span className="text-xs text-slate-400">{l.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* completed leaves table */}
      {completedLeaves.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">{t('overview.recentCompleted')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left">
                  <th className="px-5 py-3 font-medium text-slate-500">{t('overview.employee')}</th>
                  <th className="px-5 py-3 font-medium text-slate-500">{t('overview.department')}</th>
                  <th className="px-5 py-3 font-medium text-slate-500">{t('overview.type')}</th>
                  <th className="px-5 py-3 font-medium text-slate-500">{t('overview.date')}</th>
                  <th className="px-5 py-3 font-medium text-slate-500">{t('overview.days')}</th>
                  <th className="px-5 py-3 font-medium text-slate-500">{t('overview.reason')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {completedLeaves.slice(0, 10).map((l) => {
                  const emp = employees.find((e) => e.id === l.employeeId)
                  return (
                    <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium"
                            style={{ backgroundColor: emp?.color }}
                          >
                            {emp?.name.slice(0, 1)}
                          </div>
                          <span className="text-slate-700">{emp?.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-500">{emp?.department}</td>
                      <td className="px-5 py-3">
                        <span
                          className="px-1.5 py-0.5 rounded text-xs font-medium"
                          style={{
                            backgroundColor: LEAVE_TYPE_COLORS[l.type] + '18',
                            color: LEAVE_TYPE_COLORS[l.type],
                          }}
                        >
                          {t('leaveTypes.' + l.type)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-700">{fmtDateRange(l.startDate, l.endDate)}</td>
                      <td className="px-5 py-3 text-slate-500">{calcDuration(l.startDate, l.endDate)} {t('overview.days')}</td>
                      <td className="px-5 py-3 text-slate-400 max-w-32 truncate">{l.reason}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
