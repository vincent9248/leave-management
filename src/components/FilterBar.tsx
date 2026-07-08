import { useStore } from '../store/useStore'
import { useLang } from '../i18n'
import { type LeaveType, DEPARTMENTS } from '../types'
import { Search, RotateCcw } from 'lucide-react'

export default function FilterBar() {
  const filter = useStore((s) => s.filter)
  const setFilter = useStore((s) => s.setFilter)
  const resetFilter = useStore((s) => s.resetFilter)
  const { t } = useLang()

  const hasFilter = filter.department !== 'all' || filter.leaveType !== 'all' || filter.dateFrom || filter.dateTo || filter.search

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
      {/* search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={t('filter.searchPlaceholder')}
          value={filter.search}
          onChange={(e) => setFilter({ search: e.target.value })}
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {/* department */}
        <select
          value={filter.department}
          onChange={(e) => setFilter({ department: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
        >
          <option value="all">{t('filter.allDepartments')}</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>{t('departments.' + d)}</option>
          ))}
        </select>

        {/* leave type */}
        <select
          value={filter.leaveType}
          onChange={(e) => setFilter({ leaveType: e.target.value as LeaveType | 'all' })}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
        >
          <option value="all">{t('filter.allTypes')}</option>
          {(['annual', 'personal', 'sick', 'comp', 'other'] as const).map((lt) => (
            <option key={lt} value={lt}>{t('leaveTypes.' + lt)}</option>
          ))}
        </select>

        {/* date from */}
        <input
          type="date"
          value={filter.dateFrom}
          onChange={(e) => setFilter({ dateFrom: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
          title={t('filter.dateFrom')}
        />

        {/* date to */}
        <input
          type="date"
          value={filter.dateTo}
          onChange={(e) => setFilter({ dateTo: e.target.value })}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
          title={t('filter.dateTo')}
        />

        {/* reset */}
        {hasFilter && (
          <button
            onClick={resetFilter}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('filter.reset')}
          </button>
        )}
      </div>
    </div>
  )
}
