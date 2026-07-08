import { useState } from 'react'
import { useStore } from '../store/useStore'
import { useLang } from '../i18n'
import { DEPARTMENTS } from '../types'
import { Plus, Pencil, Trash2, X, Check, Users } from 'lucide-react'

export default function EmployeeManager() {
  const employees = useStore((s) => s.employees)
  const addEmployee = useStore((s) => s.addEmployee)
  const updateEmployee = useStore((s) => s.updateEmployee)
  const removeEmployee = useStore((s) => s.removeEmployee)
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const setCurrentEmployee = useStore((s) => s.setCurrentEmployee)
  const { t } = useLang()

  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])

  const handleAdd = () => {
    if (!name.trim()) return
    addEmployee({ name: name.trim(), department })
    setName('')
    setDepartment(DEPARTMENTS[0])
    setShowAdd(false)
  }

  const handleUpdate = (id: string) => {
    if (!name.trim()) return
    updateEmployee(id, { name: name.trim(), department })
    setEditingId(null)
    setName('')
    setDepartment(DEPARTMENTS[0])
  }

  const startEdit = (emp: { id: string; name: string; department: string }) => {
    setEditingId(emp.id)
    setName(emp.name)
    setDepartment(emp.department)
    setShowAdd(false)
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-500" />
          <h3 className="font-semibold text-slate-800">{t('employeeManager.title')}</h3>
          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
            {employees.length} {t('employeeManager.people')}
          </span>
        </div>
        <button
          onClick={() => { setShowAdd(!showAdd); setEditingId(null); setName(''); setDepartment(DEPARTMENTS[0]) }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t('employeeManager.addEmployee')}
        </button>
      </div>

      {/* add form */}
      {showAdd && (
        <div className="px-5 py-4 bg-indigo-50/50 border-b border-indigo-100">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-500 mb-1">{t('employeeManager.name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('employeeManager.namePlaceholder')}
                className="w-full px-3 py-2 rounded-xl border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">{t('employeeManager.department')}</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-3 py-2 rounded-xl border border-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-all"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              {t('employeeManager.confirm')}
            </button>
          </div>
        </div>
      )}

      {/* employee list */}
      <div className="divide-y divide-slate-100">
        {employees.map((emp) => {
          const isEditing = editingId === emp.id
          const isCurrent = currentEmployeeId === emp.id
          const activeLeaves = useStore.getState().getActiveLeaves(emp.id).length

          return (
            <div key={emp.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-slate-50 transition-colors">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
                style={{ backgroundColor: emp.color }}
              >
                {emp.name.slice(0, 1)}
              </div>

              {isEditing ? (
                <div className="flex-1 flex gap-2 items-center">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    autoFocus
                  />
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleUpdate(emp.id)}
                    className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800 text-sm">{emp.name}</span>
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-100 text-indigo-600">
                          {t('employeeManager.current')}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">{emp.department}</div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    {activeLeaves > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">
                        {activeLeaves} {t('employeeManager.inProgress')}
                      </span>
                    )}
                    <button
                      onClick={() => startEdit(emp)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-500 transition-all cursor-pointer"
                      title={t('employeeManager.edit')}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(t('employeeManager.deleteConfirm', { name: emp.name }))) {
                          removeEmployee(emp.id)
                        }
                      }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all cursor-pointer"
                      title={t('employeeManager.delete')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {!isCurrent && (
                      <button
                        onClick={() => setCurrentEmployee(emp.id)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium text-indigo-500 hover:bg-indigo-50 transition-colors cursor-pointer"
                      >
                        {t('employeeManager.switch')}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
