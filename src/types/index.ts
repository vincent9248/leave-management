export type LeaveType = 'annual' | 'personal' | 'sick' | 'comp' | 'other'

export type LeaveStatus = 'active' | 'completed' | 'cancelled'

export interface Employee {
  id: string
  name: string
  department: string
  color: string  // calendar display color
}

export interface LeaveRecord {
  id: string
  employeeId: string
  startDate: string  // YYYY-MM-DD
  endDate: string    // YYYY-MM-DD
  type: LeaveType
  reason: string
  status: LeaveStatus
  createdAt: string
  updatedAt: string
}

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  annual: '年假',
  personal: '事假',
  sick: '病假',
  comp: '调休',
  other: '其他',
}

export const LEAVE_TYPE_COLORS: Record<LeaveType, string> = {
  annual: '#4F46E5',   // indigo
  personal: '#F59E0B', // amber
  sick: '#EF4444',     // red
  comp: '#10B981',     // emerald
  other: '#8B5CF6',    // violet
}

export const EMPLOYEE_COLORS = [
  '#4F46E5', '#0EA5E9', '#8B5CF6', '#EC4899',
  '#F97316', '#14B8A6', '#6366F1', '#84CC16',
]

export type AppTab = 'my-leaves' | 'overview' | 'employees'

export interface FilterState {
  department: string
  leaveType: LeaveType | 'all'
  dateFrom: string
  dateTo: string
  search: string
}

export const DEPARTMENTS = ['技术部', '产品部', '设计部', '市场部', '运营部', '人事部', '财务部']
