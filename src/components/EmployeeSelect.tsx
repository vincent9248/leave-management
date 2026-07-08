import { useStore } from '../store/useStore'
import { useLang } from '../i18n'

export default function EmployeeSelect() {
  const employees = useStore((s) => s.employees)
  const setCurrentEmployee = useStore((s) => s.setCurrentEmployee)
  const { t } = useLang()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* logo / title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 text-white text-3xl mb-4 shadow-lg shadow-indigo-200">
            📅
          </div>
          <h1 className="text-2xl font-semibold text-slate-800">{t('employeeSelect.title')}</h1>
          <p className="text-slate-500 mt-1">{t('employeeSelect.subtitle')}</p>
        </div>

        {/* employee list */}
        <div className="space-y-3">
          {employees.map((emp) => (
            <button
              key={emp.id}
              onClick={() => setCurrentEmployee(emp.id)}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-100 transition-all duration-200 group text-left cursor-pointer"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium text-sm shrink-0"
                style={{ backgroundColor: emp.color }}
              >
                {emp.name.slice(0, 1)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors">
                  {emp.name}
                </div>
                <div className="text-sm text-slate-400">{emp.department}</div>
              </div>
              <div className="text-slate-300 group-hover:text-indigo-400 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
