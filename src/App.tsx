import { useStore } from './store/useStore'
import EmployeeSelect from './components/EmployeeSelect'
import Layout from './components/Layout'
import Calendar from './components/Calendar'
import LeaveList from './components/LeaveList'
import HistoryList from './components/HistoryList'
import Stats from './components/Stats'
import OverviewView from './components/OverviewView'
import EmployeeManager from './components/EmployeeManager'
import LeaveForm from './components/LeaveForm'

export default function App() {
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const showForm = useStore((s) => s.showForm)
  const activeTab = useStore((s) => s.activeTab)
  const setActiveTab = useStore((s) => s.setActiveTab)

  if (!currentEmployeeId) {
    return <EmployeeSelect />
  }

  return (
    <Layout>
      {/* tab bar */}
      <div className="flex gap-1 mb-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-1">
        {[
          { key: 'my-leaves' as const, label: '我的休假' },
          { key: 'overview' as const, label: '全局总览' },
          { key: 'employees' as const, label: '员工管理' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              activeTab === tab.key
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* tab content */}
      {activeTab === 'my-leaves' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <Calendar />
            <div className="xl:hidden space-y-6">
              <LeaveList />
              <HistoryList />
              <Stats />
            </div>
          </div>
          <div className="hidden xl:flex xl:flex-col space-y-6">
            <LeaveList />
            <HistoryList />
            <Stats />
          </div>
        </div>
      )}

      {activeTab === 'overview' && <OverviewView />}
      {activeTab === 'employees' && <EmployeeManager />}

      {showForm && <LeaveForm />}
    </Layout>
  )
}
