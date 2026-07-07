import { useState, useMemo } from 'react'
import { useStore } from '../store/useStore'
import LeaveCard from './LeaveCard'
import { History } from 'lucide-react'

type Tab = 'completed' | 'cancelled'

export default function HistoryList() {
  const leaves = useStore((s) => s.leaves)
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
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
    { key: 'completed', label: '已结束', count: completedLeaves.length },
    { key: 'cancelled', label: '已取消', count: cancelledLeaves.length },
  ]

  const currentList = activeTab === 'completed' ? completedLeaves : cancelledLeaves

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <History className="w-5 h-5 text-slate-400" />
          <h3 className="font-semibold text-slate-800">历史记录</h3>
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
              {activeTab === 'completed' ? '暂无已结束的假期' : '没有已取消的记录'}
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
