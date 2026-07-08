import { useState, useMemo } from 'react'
import { useStore } from '../store/useStore'
import { useLang } from '../i18n'
import FilterBar from './FilterBar'
import LeaveCard from './LeaveCard'
import { Plus, CalendarCheck, Filter } from 'lucide-react'

export default function LeaveList() {
  const leaves = useStore((s) => s.leaves)
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const openNewForm = useStore((s) => s.openNewForm)
  const openEditForm = useStore((s) => s.openEditForm)
  const extendLeave = useStore((s) => s.extendLeave)
  const cancelLeave = useStore((s) => s.cancelLeave)
  const getFilteredLeaves = useStore((s) => s.getFilteredLeaves)
  const filter = useStore((s) => s.filter)
  const { t } = useLang()
  const [showFilter, setShowFilter] = useState(false)

  const [extendingId, setExtendingId] = useState<string | null>(null)
  const [extraDays, setExtraDays] = useState(1)
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null)

  const currentEmployeeLeaves = useMemo(() => {
    return leaves.filter((l) => l.employeeId === currentEmployeeId)
  }, [leaves, currentEmployeeId])

  const activeLeaves = useMemo(() => {
    const active = currentEmployeeLeaves
      .filter((l) => l.status === 'active')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
    return getFilteredLeaves(active)
  }, [currentEmployeeLeaves, getFilteredLeaves])

  const completedLeaves = useMemo(() => {
    const completed = currentEmployeeLeaves
      .filter((l) => l.status === 'completed')
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
    return getFilteredLeaves(completed)
  }, [currentEmployeeLeaves, getFilteredLeaves])

  const cancelledLeaves = useMemo(() => {
    const cancelled = currentEmployeeLeaves
      .filter((l) => l.status === 'cancelled')
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
    return getFilteredLeaves(cancelled)
  }, [currentEmployeeLeaves, getFilteredLeaves])

  const hasFilter = filter.department !== 'all' || filter.leaveType !== 'all' || filter.dateFrom || filter.dateTo || filter.search

  const handleExtend = (id: string) => {
    if (extraDays > 0) {
      extendLeave(id, extraDays)
      setExtendingId(null)
      setExtraDays(1)
    }
  }

  const handleCancel = (id: string) => {
    cancelLeave(id)
    setConfirmCancelId(null)
  }

  return (
    <div className="space-y-4">
      {/* header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-indigo-500" />
          <h3 className="font-semibold text-slate-800">{t('leaveList.myLeaves')}</h3>
          {activeLeaves.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-600">
              {activeLeaves.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`p-2 rounded-xl transition-all cursor-pointer ${
              hasFilter ? 'bg-indigo-100 text-indigo-600' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
            }`}
            title={t('leaveList.filter')}
          >
            <Filter className="w-4 h-4" />
          </button>
          <button
            onClick={openNewForm}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t('leaveList.newLeave')}
          </button>
        </div>
      </div>

      {/* filter */}
      {showFilter && <FilterBar />}

      {/* active leaves */}
      <div className="space-y-2.5">
        <h4 className="text-sm font-medium text-slate-500 flex items-center gap-2">
          {t('leaveList.inProgress')}
          {activeLeaves.length > 0 && <span className="text-xs text-slate-400">({activeLeaves.length})</span>}
        </h4>
        {activeLeaves.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl border border-slate-100 border-dashed">
            <div className="text-3xl mb-2">🏖️</div>
            <p className="text-slate-400 text-sm">{t('leaveList.noActiveLeaves')}</p>
            <button
              onClick={openNewForm}
              className="mt-3 text-sm text-indigo-500 hover:text-indigo-600 font-medium cursor-pointer"
            >
              {t('leaveList.requestNewLeave')}
            </button>
          </div>
        ) : (
          activeLeaves.map((leave) => (
            <div key={leave.id}>
              <LeaveCard
                leave={leave}
                showActions
                onEdit={() => openEditForm(leave)}
                onExtend={() => setExtendingId(leave.id)}
                onCancel={() => setConfirmCancelId(leave.id)}
              />

              {extendingId === leave.id && (
                <div className="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                  <div className="flex-1 flex items-center gap-2">
                    <span className="text-sm text-slate-600 whitespace-nowrap">{t('leaveList.extend')}</span>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={extraDays}
                      onChange={(e) => setExtraDays(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 px-2 py-1 rounded-lg border border-emerald-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                    <span className="text-sm text-slate-500">{t('status.days')}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => { setExtendingId(null); setExtraDays(1) }}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-white transition-colors cursor-pointer"
                    >
                      {t('leaveList.cancel')}
                    </button>
                    <button
                      onClick={() => handleExtend(leave.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                    >
                      {t('leaveList.confirmExtend')}
                    </button>
                  </div>
                </div>
              )}

              {confirmCancelId === leave.id && (
                <div className="mt-2 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3">
                  <span className="text-sm text-red-700">{t('leaveList.confirmCancelMessage')}</span>
                  <div className="flex gap-1.5 ml-auto">
                    <button
                      onClick={() => setConfirmCancelId(null)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-white transition-colors cursor-pointer"
                    >
                      {t('leaveList.keep')}
                    </button>
                    <button
                      onClick={() => handleCancel(leave.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                    >
                      {t('leaveList.confirmCancel')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* completed */}
      {completedLeaves.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <h4 className="text-sm font-medium text-slate-500">{t('leaveList.completed')} ({completedLeaves.length})</h4>
          {completedLeaves.map((leave) => (
            <LeaveCard key={leave.id} leave={leave} compact />
          ))}
        </div>
      )}

      {/* cancelled */}
      {cancelledLeaves.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <h4 className="text-sm font-medium text-slate-400">{t('leaveList.cancelled')} ({cancelledLeaves.length})</h4>
          {cancelledLeaves.map((leave) => (
            <LeaveCard key={leave.id} leave={leave} compact />
          ))}
        </div>
      )}
    </div>
  )
}
