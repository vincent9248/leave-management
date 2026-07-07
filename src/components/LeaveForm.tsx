import { useState, useEffect, useCallback } from 'react'
import { useStore } from '../store/useStore'
import { LEAVE_TYPE_LABELS, type LeaveType } from '../types'
import { X, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'

const LEAVE_TYPES: LeaveType[] = ['annual', 'personal', 'sick', 'comp', 'other']

export default function LeaveForm() {
  const closeForm = useStore((s) => s.closeForm)
  const editingLeave = useStore((s) => s.editingLeave)
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const createLeave = useStore((s) => s.createLeave)
  const updateLeave = useStore((s) => s.updateLeave)
  const checkConflict = useStore((s) => s.checkConflict)

  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [type, setType] = useState<LeaveType>('annual')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [conflictWarning, setConflictWarning] = useState('')

  useEffect(() => {
    if (editingLeave) {
      setStartDate(editingLeave.startDate)
      setEndDate(editingLeave.endDate)
      setType(editingLeave.type)
      setReason(editingLeave.reason)
    }
  }, [editingLeave])

  const checkConflicts = useCallback((sd: string, ed: string) => {
    if (!currentEmployeeId || !sd || !ed) {
      setConflictWarning('')
      return
    }
    if (ed < sd) {
      setConflictWarning('')
      return
    }
    const conflict = checkConflict(currentEmployeeId, sd, ed, editingLeave?.id)
    if (conflict) {
      setConflictWarning(
        `⚠ 日期与已有请假冲突：${conflict.startDate} ~ ${conflict.endDate}（${LEAVE_TYPE_LABELS[conflict.type]}）`
      )
    } else {
      setConflictWarning('')
    }
  }, [currentEmployeeId, editingLeave, checkConflict])

  useEffect(() => {
    checkConflicts(startDate, endDate)
  }, [startDate, endDate, checkConflicts])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!startDate || !endDate) {
      setError('请选择起止日期')
      return
    }
    if (endDate < startDate) {
      setError('结束日期不能早于开始日期')
      return
    }
    if (!currentEmployeeId) return

    // final conflict check
    const conflict = checkConflict(currentEmployeeId, startDate, endDate, editingLeave?.id)
    if (conflict) {
      setError(`日期冲突：${conflict.startDate} ~ ${conflict.endDate} 已有${LEAVE_TYPE_LABELS[conflict.type]}记录`)
      return
    }

    if (editingLeave) {
      updateLeave(editingLeave.id, { startDate, endDate, type, reason })
    } else {
      createLeave({ employeeId: currentEmployeeId, startDate, endDate, type, reason })
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in">
        {/* header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800 text-lg">
            {editingLeave ? '修改请假' : '新建请假'}
          </h3>
          <button
            onClick={closeForm}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* date range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">开始日期</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value)
                  if (e.target.value > endDate) setEndDate(e.target.value)
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">结束日期</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
                required
              />
            </div>
          </div>

          {/* conflict warning */}
          {conflictWarning && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{conflictWarning}</span>
            </div>
          )}

          {/* leave type */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">请假类型</label>
            <div className="grid grid-cols-5 gap-2">
              {LEAVE_TYPES.map((lt) => (
                <button
                  key={lt}
                  type="button"
                  onClick={() => setType(lt)}
                  className={`py-2 px-1 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    type === lt
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-400'
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {LEAVE_TYPE_LABELS[lt]}
                </button>
              ))}
            </div>
          </div>

          {/* reason */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5">请假原因</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="请输入请假原因..."
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all resize-none"
              required
            />
          </div>

          {/* error */}
          {error && (
            <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={closeForm}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={!!conflictWarning}
              className={`flex-1 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer shadow-md shadow-indigo-200 ${
                conflictWarning
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {editingLeave ? '保存修改' : '提交申请'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
