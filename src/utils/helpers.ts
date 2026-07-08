import { format, parseISO, differenceInDays, isAfter, isBefore, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns'
import type { Employee, LeaveRecord } from '../types'
import { EMPLOYEE_COLORS } from '../types'

// ─── Date Helpers ───

export function fmtDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MM/dd')
}

export function fmtDateFull(dateStr: string): string {
  return format(parseISO(dateStr), 'yyyy/MM/dd')
}

export function fmtDateRange(start: string, end: string): string {
  return `${fmtDate(start)} - ${fmtDate(end)}`
}

export function calcDuration(start: string, end: string): number {
  return differenceInDays(parseISO(end), parseISO(start)) + 1
}

export function isLeaveActive(start: string, end: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return !isBefore(parseISO(end), today) && !isAfter(parseISO(start), today)
}

export function isLeavePast(end: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return isBefore(parseISO(end), today)
}

export function getMonthDays(year: number, month: number): Date[] {
  const start = startOfMonth(new Date(year, month))
  const end = endOfMonth(new Date(year, month))
  return eachDayOfInterval({ start, end })
}

export function getCalendarPadding(year: number, month: number): number {
  const firstDay = getDay(new Date(year, month, 1))
  return firstDay // 0=Sun, 1=Mon, ...
}

// ─── Mock Data ───

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'David', department: '技术部', color: EMPLOYEE_COLORS[0] },
  { id: 'e2', name: 'Niko', department: '产品部', color: EMPLOYEE_COLORS[1] },
  { id: 'e3', name: 'Sarah', department: '设计部', color: EMPLOYEE_COLORS[2] },
  { id: 'e4', name: 'Mike', department: '技术部', color: EMPLOYEE_COLORS[3] },
  { id: 'e5', name: 'Emma', department: '市场部', color: EMPLOYEE_COLORS[4] },
]

const today = new Date()
const y = today.getFullYear()
const m = today.getMonth()

export const MOCK_LEAVES: LeaveRecord[] = [
  {
    id: 'l1',
    employeeId: 'e1',
    startDate: format(new Date(y, m, 5), 'yyyy-MM-dd'),
    endDate: format(new Date(y, m, 8), 'yyyy-MM-dd'),
    type: 'annual',
    reason: '带家人出去旅行',
    status: 'active',
    createdAt: format(new Date(y, m, 1), 'yyyy-MM-dd HH:mm:ss'),
    updatedAt: format(new Date(y, m, 1), 'yyyy-MM-dd HH:mm:ss'),
  },
  {
    id: 'l2',
    employeeId: 'e1',
    startDate: format(new Date(y, m + 1, 10), 'yyyy-MM-dd'),
    endDate: format(new Date(y, m + 1, 12), 'yyyy-MM-dd'),
    type: 'personal',
    reason: '家里有事',
    status: 'active',
    createdAt: format(new Date(y, m, 15), 'yyyy-MM-dd HH:mm:ss'),
    updatedAt: format(new Date(y, m, 15), 'yyyy-MM-dd HH:mm:ss'),
  },
  {
    id: 'l3',
    employeeId: 'e2',
    startDate: format(new Date(y, m, 15), 'yyyy-MM-dd'),
    endDate: format(new Date(y, m, 18), 'yyyy-MM-dd'),
    type: 'sick',
    reason: '感冒发烧',
    status: 'active',
    createdAt: format(new Date(y, m, 14), 'yyyy-MM-dd HH:mm:ss'),
    updatedAt: format(new Date(y, m, 14), 'yyyy-MM-dd HH:mm:ss'),
  },
  {
    id: 'l4',
    employeeId: 'e3',
    startDate: format(new Date(y, m, 10), 'yyyy-MM-dd'),
    endDate: format(new Date(y, m, 12), 'yyyy-MM-dd'),
    type: 'annual',
    reason: '年假调休',
    status: 'completed',
    createdAt: format(new Date(y, m, 5), 'yyyy-MM-dd HH:mm:ss'),
    updatedAt: format(new Date(y, m, 5), 'yyyy-MM-dd HH:mm:ss'),
  },
  {
    id: 'l5',
    employeeId: 'e4',
    startDate: format(new Date(y, m, 20), 'yyyy-MM-dd'),
    endDate: format(new Date(y, m, 22), 'yyyy-MM-dd'),
    type: 'comp',
    reason: '周末加班调休',
    status: 'cancelled',
    createdAt: format(new Date(y, m, 18), 'yyyy-MM-dd HH:mm:ss'),
    updatedAt: format(new Date(y, m, 19), 'yyyy-MM-dd HH:mm:ss'),
  },
]
