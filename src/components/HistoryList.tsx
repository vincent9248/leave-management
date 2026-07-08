import { useState, useMemo } from 'react'
import { useStore } from '../store/useStore'
import { useLang } from '../i18n'
import LeaveCard from './LeaveCard'
import { History } from 'lucide-react'

type Tab = 'completed' | 'cancelled'

export default function HistoryList() {
  const leaves = useStore((s) => s.leaves)
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const { t } = useLang()
  const [activeTab, setActiveTab] = useState<Tab>('completed')

  const completedLeaves = useMemo(() => {
    return leaves
      .filter((l) => l.employeeId === currentEmployeeId && l.status === 'completed')
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  }, [leaves, currentEmployeeId])

  const cancelledLeaves = useMemo(() => {
    return leaves
      .filter((l) => l.employeeId === currentEmployeeId && l.status === 'cancelled')
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  }, [leaves, currentEmployeeId])

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'completed', label: t('history.completed'), count: completedLeaves.length },
    { key: 'cancelled', label: t('history.cancelled'), count: cancelledLeaves.length },
  ]

  const currentList = activeTab === 'completed' ? completedLeaves : cancelledLeaves

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-slate-800">{t('history.title')}</h3>
        </div>

        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-white text-slate-700 shadow-sm'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-1 text-xs">{tab.count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-3 max-h-80 overflow-y-auto">
        {currentList.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-2xl mb-2">
              {activeTab === 'completed' ? '📭' : '✅'}
            </div>
            <p className="text-slate-400 text-sm">
              {activeTab === 'completed' ? t('history.noCompleted') : t('history.noCancelled')}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {currentList.map((leave) => (
              <LeaveCard key={leave.id} leave={leave} compact />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
