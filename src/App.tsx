import { useStore } from './store/useStore'
import { useLang } from './i18n'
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
  const { t } = useLang()

  if (!currentEmployeeId) {
    return <EmployeeSelect />
  }

  const tabs = [
    { key: 'my-leaves' as const, label: t('tabs.myLeaves') },
    { key: 'overview' as const, label: t('tabs.overview') },
    { key: 'employees' as const, label: t('tabs.employees') },
  ]

  return (
    <Layout>
      {/* tab bar */}
      <div className="flex gap-1 mb-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-1">
        {tabs.map((tab) => (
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
