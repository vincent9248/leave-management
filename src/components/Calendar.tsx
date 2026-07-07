import { useMemo, useState } from 'react'
import { format, parseISO, isSameMonth, isToday, addDays } from 'date-fns'
import { useStore } from '../store/useStore'
import { getMonthDays, getCalendarPadding } from '../utils/helpers'
import { LEAVE_TYPE_COLORS } from '../types'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

interface DayLeaveInfo {
  id: string
  employeeId: string
  type: string
  color: string
  employeeName: string
  isStart: boolean
  isEnd: boolean
}

export default function Calendar() {
  const year = useStore((s) => s.calendarYear)
  const month = useStore((s) => s.calendarMonth)
  const navigateCalendar = useStore((s) => s.navigateCalendar)
  const leaves = useStore((s) => s.leaves)
  const currentEmployeeId = useStore((s) => s.currentEmployeeId)
  const openNewForm = useStore((s) => s.openNewForm)
  const selectLeave = useStore((s) => s.selectLeave)
  const openEditForm = useStore((s) => s.openEditForm)
  const employees = useStore((s) => s.employees)
  const extendingLeaveId = useStore((s) => s.extendingLeaveId)
  const setExtendingLeave = useStore((s) => s.setExtendingLeave)
  const extendLeaveToDate = useStore((s) => s.extendLeaveToDate)
  const getLeaveById = useStore((s) => s.getLeaveById)

  const [hoverExtendDay, setHoverExtendDay] = useState<string | null>(null)

  const days = useMemo(() => getMonthDays(year, month), [year, month])
  const padding = useMemo(() => getCalendarPadding(year, month), [year, month])

  // Build a richer leave map with isStart/isEnd flags
  const leaveMap = useMemo(() => {
    const map = new Map<string, DayLeaveInfo[]>()
    const activeLeaves = leaves.filter((l) => l.status === 'active')
    for (const l of activeLeaves) {
      const emp = employees.find((e) => e.id === l.employeeId)
      if (!emp) continue
      const start = parseISO(l.startDate)
      const end = parseISO(l.endDate)
      for (const d of days) {
        if (d >= start && d <= end) {
          const key = format(d, 'yyyy-MM-dd')
          const existing = map.get(key) || []
          existing.push({
            id: l.id,
            employeeId: l.employeeId,
            type: l.type,
            color: LEAVE_TYPE_COLORS[l.type] || '#94A3B8',
            employeeName: emp.name,
            isStart: format(d, 'yyyy-MM-dd') === l.startDate,
            isEnd: format(d, 'yyyy-MM-dd') === l.endDate,
          })
          map.set(key, existing)
        }
      }
    }
    return map
  }, [leaves, days, employees])

  const currentEmp = employees.find((e) => e.id === currentEmployeeId)
  const extendingLeave = extendingLeaveId ? getLeaveById(extendingLeaveId) : null

  const handleDayClick = (day: Date) => {
    if (!isSameMonth(day, new Date(year, month))) return
    const dayStr = format(day, 'yyyy-MM-dd')

    // If we're in extend mode, try to extend
    if (extendingLeave && extendingLeaveId) {
      if (dayStr > extendingLeave.endDate) {
        extendLeaveToDate(extendingLeaveId, dayStr)
        return
      }
      // clicked before or on end date → cancel extend mode
      setExtendingLeave(null)
      return
    }

    const dayLeaves = leaveMap.get(dayStr)
    if (dayLeaves && dayLeaves.length > 0) {
      const myLeaves = dayLeaves.filter((l) => l.employeeId === currentEmployeeId)
      if (myLeaves.length === 1) {
        // Check if clicking the end day → enter extend mode
        if (myLeaves[0].isEnd) {
          selectLeave(myLeaves[0].id)
        } else {
          // click any other day → edit
          const leave = getLeaveById(myLeaves[0].id)
          if (leave) openEditForm(leave)
        }
      }
    } else if (currentEmployeeId) {
      selectLeave(null)
      openNewForm()
    }
  }

  const handleEndDayClick = (e: React.MouseEvent, leaveId: string) => {
    e.stopPropagation()
    setExtendingLeave(leaveId)
  }

  // Compute extend preview range
  const extendPreviewEnd = hoverExtendDay && extendingLeave ? hoverExtendDay : null
  const extendableFrom = extendingLeave ? addDays(parseISO(extendingLeave.endDate), 1) : null

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-800 text-lg">
          {year} 年 {month + 1} 月
        </h2>
        <div className="flex gap-1">
          <button
            onClick={() => navigateCalendar(-1)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigateCalendar(1)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* extend mode banner */}
      {extendingLeave && (
        <div className="px-5 py-2 bg-indigo-50 border-b border-indigo-100 text-sm text-indigo-700 flex items-center justify-between">
          <span>延长模式：点击结束日期之后的日期来延长假期</span>
          <button
            onClick={() => setExtendingLeave(null)}
            className="text-xs px-2.5 py-1 rounded-lg bg-white border border-indigo-200 hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            取消延长
          </button>
        </div>
      )}

      {/* weekday headers */}
      <div className="grid grid-cols-7 px-3 pt-3 pb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-xs font-medium text-slate-400 py-1">
            {w}
          </div>
        ))}
      </div>

      {/* day grid */}
      <div className="grid grid-cols-7 px-3 pb-3">
        {Array.from({ length: padding }).map((_, i) => (
          <div key={`pad-${i}`} className="aspect-square p-1" />
        ))}

        {days.map((day) => {
          const dayStr = format(day, 'yyyy-MM-dd')
          const dayLeaves = leaveMap.get(dayStr)
          const isCurrentMonth = isSameMonth(day, new Date(year, month))
          const todayFlag = isToday(day)

          // Determine extend state
          const isExtendTarget = extendingLeave && extendableFrom && dayStr > extendingLeave.endDate
          const isExtendHover = extendPreviewEnd && dayStr <= extendPreviewEnd && dayStr > extendingLeave!.endDate
          const myEndLeave = dayLeaves?.find((l) => l.employeeId === currentEmployeeId && l.isEnd)

          // get unique colors for this day
          const uniqueColors = [...new Set(dayLeaves?.map((l) => l.color) || [])]

          return (
            <button
              key={dayStr}
              onClick={() => handleDayClick(day)}
              onMouseEnter={() => isExtendTarget && setHoverExtendDay(dayStr)}
              onMouseLeave={() => isExtendTarget && setHoverExtendDay(null)}
              className={`
                aspect-square p-1 rounded-lg flex flex-col items-center justify-start pt-1.5
                transition-all duration-150 relative group cursor-pointer
                ${isCurrentMonth ? '' : 'opacity-30 pointer-events-none'}
                ${todayFlag ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}
                ${isExtendHover ? 'bg-indigo-100 ring-2 ring-indigo-400' : ''}
                ${isExtendTarget && !isExtendHover ? 'hover:bg-indigo-50' : ''}
                ${!isExtendTarget && !extendingLeave && isCurrentMonth ? 'hover:bg-indigo-50' : ''}
              `}
            >
              <span className={`
                text-sm font-medium leading-none
                ${todayFlag ? 'text-indigo-600 font-bold' : 'text-slate-700'}
                ${isExtendTarget ? 'text-indigo-600' : ''}
              `}>
                {format(day, 'd')}
              </span>

              {/* leave indicator */}
              {dayLeaves && dayLeaves.length > 0 && !extendingLeave && (
                <div className="mt-1 w-full flex flex-col gap-0.5">
                  {uniqueColors.slice(0, 2).map((color, i) => (
                    <div key={i} className="h-1 rounded-full w-full" style={{ backgroundColor: color }} />
                  ))}
                  {uniqueColors.length > 2 && (
                    <div className="h-1 rounded-full w-full bg-slate-300" />
                  )}
                </div>
              )}

              {/* extend indicator for current employee's leave end */}
              {myEndLeave && !extendingLeave && (
                <div
                  onClick={(e) => handleEndDayClick(e, myEndLeave.id)}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-indigo-600 z-10"
                  title="点击延长假期"
                >
                  <Plus className="w-3 h-3" />
                </div>
              )}

              {/* extending: show "+" icon on target */}
              {isExtendTarget && (
                <div className="mt-1">
                  <Plus className="w-3.5 h-3.5 text-indigo-500" />
                </div>
              )}

              {/* tooltip */}
              {dayLeaves && dayLeaves.length > 0 && !extendingLeave && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-lg bg-slate-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-lg">
                  {dayLeaves.map((l) => `${l.employeeName}`).join(', ')}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* legend */}
      <div className="px-5 py-3 border-t border-slate-100 flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="font-medium text-slate-600">图例：</span>
        {currentEmp && (
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: currentEmp.color }} />
            当前员工
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />年假
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />事假
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />病假
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />调休
        </span>
      </div>
    </div>
  )
}
