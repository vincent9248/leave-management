import type { LeaveRecord } from '../types'
import { LEAVE_TYPE_LABELS, LEAVE_TYPE_COLORS } from '../types'
import { calcDuration, fmtDateRange } from '../utils/helpers'
import { Calendar, Clock, Trash2, ChevronRight } from 'lucide-react'

interface LeaveCardProps {
  leave: LeaveRecord
  onEdit?: () => void
  onExtend?: () => void
  onCancel?: () => void
  showActions?: boolean
  compact?: boolean
}

export default function LeaveCard({ leave, onEdit, onExtend, onCancel, showActions = false, compact = false }: LeaveCardProps) {
  const duration = calcDuration(leave.startDate, leave.endDate)

  return (
    <div
      className={`
        rounded-xl border bg-white transition-all duration-200 hover:shadow-md
        ${compact ? 'p-3' : 'p-4'}
        ${leave.status === 'cancelled' ? 'opacity-60' : ''}
        ${showActions ? 'hover:border-indigo-200 cursor-pointer' : ''}
      `}
      onClick={() => showActions && onEdit?.()}
      style={{ borderLeftColor: LEAVE_TYPE_COLORS[leave.type], borderLeftWidth: '3px' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* type badge + status */}
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: LEAVE_TYPE_COLORS[leave.type] + '18',
                color: LEAVE_TYPE_COLORS[leave.type],
              }}
            >
              {LEAVE_TYPE_LABELS[leave.type]}
            </span>
            {leave.status === 'cancelled' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-500">
                已取消
              </span>
            )}
            {leave.status === 'completed' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                已结束
              </span>
            )}
          </div>

          {/* date range */}
          <div className="flex items-center gap-1.5 text-sm text-slate-700 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{fmtDateRange(leave.startDate, leave.endDate)}</span>
          </div>

          {/* duration */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
            <Clock className="w-3 h-3" />
            <span>共 {duration} 天</span>
          </div>

          {/* reason */}
          {leave.reason && (
            <p className="text-xs text-slate-500 mt-1.5 line-clamp-1">{leave.reason}</p>
          )}
        </div>

        {/* actions */}
        {showActions && leave.status === 'active' && (
          <div className="flex flex-col gap-1.5 shrink-0">
            {onExtend && (
              <button
                onClick={(e) => { e.stopPropagation(); onExtend() }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                延长
              </button>
            )}
            {onCancel && (
              <button
                onClick={(e) => { e.stopPropagation(); onCancel() }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
              >
                <Trash2 className="w-3 h-3" />
                取消
              </button>
            )}
            {onEdit && (
              <div className="flex items-center gap-0.5 text-xs text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                修改 <ChevronRight className="w-3 h-3" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
