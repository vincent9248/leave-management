import { useStore } from '../store/useStore'
import { useLang, type Lang } from '../i18n'
import { LogOut, Languages } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

const langOptions: { key: Lang; label: string }[] = [
  { key: 'en', label: 'EN' },
  { key: 'zh', label: '中' },
]

export default function Layout({ children }: LayoutProps) {
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const setCurrentEmployee = useStore((s) => s.setCurrentEmployee)
  const employees = useStore((s) => s.employees)
  const emp = employees.find((e) => e.id === currentEmployeeId)
  const { t, lang, setLang } = useLang()

  return (
    <div className="min-h-screen bg-slate-50">
      {/* header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* left: brand */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-lg shadow-md shadow-indigo-200">
                📅
              </div>
              <div>
                <h1 className="font-semibold text-slate-800 text-base leading-tight">{t('app.title')}</h1>
                <p className="text-xs text-slate-400 leading-tight">{t('app.subtitle')}</p>
              </div>
            </div>

            {/* right */}
            <div className="flex items-center gap-2">
              {/* language switcher */}
              <div className="flex items-center gap-0.5 bg-slate-100 rounded-lg p-0.5">
                <Languages className="w-3.5 h-3.5 text-slate-400 ml-1" />
                {langOptions.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setLang(opt.key)}
                    className={`px-2 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                      lang === opt.key
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {emp && (
                <>
                  <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-medium"
                      style={{ backgroundColor: emp.color }}
                    >
                      {emp.name.slice(0, 1)}
                    </div>
                    <div className="text-sm">
                      <div className="font-medium text-slate-700 leading-tight">{emp.name}</div>
                      <div className="text-xs text-slate-400 leading-tight">{emp.department}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setCurrentEmployee('')}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                    title={t('layout.switchEmployee')}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  )
}
