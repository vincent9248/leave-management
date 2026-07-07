import { create } from 'zustand'
import type { Employee, LeaveRecord, LeaveType, LeaveStatus, FilterState, AppTab } from '../types'
import { MOCK_EMPLOYEES, MOCK_LEAVES } from '../utils/helpers'
import { format, parseISO } from 'date-fns'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

interface LeaveFormData {
  employeeId: string
  startDate: string
  endDate: string
  type: LeaveType
  reason: string
}

interface AppState {
  // employees
  employees: Employee[]
  currentEmployeeId: string | null

  // leaves
  leaves: LeaveRecord[]

  // ui
  activeTab: AppTab
  selectedLeaveId: string | null
  showForm: boolean
  editingLeave: LeaveRecord | null
  calendarYear: number
  calendarMonth: number
  extendingLeaveId: string | null  // for drag-to-extend

  // filters
  filter: FilterState

  // ── actions: employee ──
  setCurrentEmployee: (id: string) => void
  addEmployee: (data: { name: string; department: string }) => void
  updateEmployee: (id: string, data: { name: string; department: string }) => void
  removeEmployee: (id: string) => void

  // ── actions: leave ──
  selectLeave: (id: string | null) => void
  openNewForm: () => void
  openEditForm: (leave: LeaveRecord) => void
  closeForm: () => void
  createLeave: (data: LeaveFormData) => void
  updateLeave: (id: string, data: Partial<LeaveFormData>) => void
  extendLeave: (id: string, extraDays: number) => void
  extendLeaveToDate: (id: string, newEndDate: string) => void
  cancelLeave: (id: string) => void
  setExtendingLeave: (id: string | null) => void

  // ── actions: navigation / filter ──
  setActiveTab: (tab: AppTab) => void
  navigateCalendar: (direction: -1 | 1) => void
  setFilter: (f: Partial<FilterState>) => void
  resetFilter: () => void

  // ── derived ──
  getCurrentEmployee: () => Employee | undefined
  getEmployeeLeaves: (employeeId: string) => LeaveRecord[]
  getActiveLeaves: (employeeId?: string) => LeaveRecord[]
  getCompletedLeaves: (employeeId?: string) => LeaveRecord[]
  getCancelledLeaves: (employeeId?: string) => LeaveRecord[]
  getFilteredLeaves: (leaves: LeaveRecord[]) => LeaveRecord[]
  getEmployeeById: (id: string) => Employee | undefined
  getLeaveById: (id: string) => LeaveRecord | undefined
  checkConflict: (employeeId: string, startDate: string, endDate: string, excludeId?: string) => LeaveRecord | undefined
  getAllActiveLeaves: () => LeaveRecord[]
}

const DEFAULT_FILTER: FilterState = {
  department: 'all',
  leaveType: 'all',
  dateFrom: '',
  dateTo: '',
  search: '',
}

export const useStore = create<AppState>((set, get) => ({
  employees: MOCK_EMPLOYEES,
  currentEmployeeId: null,
  leaves: MOCK_LEAVES,
  activeTab: 'my-leaves',
  selectedLeaveId: null,
  showForm: false,
  editingLeave: null,
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(),
  extendingLeaveId: null,
  filter: { ...DEFAULT_FILTER },

  // ── employee actions ──
  setCurrentEmployee: (id) => set({ currentEmployeeId: id, activeTab: 'my-leaves' }),

  addEmployee: (data) => {
    const colors = ['#4F46E5', '#0EA5E9', '#8B5CF6', '#EC4899', '#F97316', '#14B8A6', '#6366F1', '#84CC16']
    const usedColors = get().employees.map((e) => e.color)
    const avail = colors.find((c) => !usedColors.includes(c)) || colors[0]
    const newEmp: Employee = {
      id: generateId(),
      name: data.name,
      department: data.department,
      color: avail,
    }
    set((s) => ({ employees: [...s.employees, newEmp] }))
  },

  updateEmployee: (id, data) => {
    set((s) => ({
      employees: s.employees.map((e) => (e.id === id ? { ...e, ...data } : e)),
    }))
  },

  removeEmployee: (id) => {
    set((s) => {
      // also cancel all active leaves for this employee
      const updatedLeaves = s.leaves.map((l) =>
        l.employeeId === id && l.status === 'active'
          ? { ...l, status: 'cancelled' as LeaveStatus, updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss') }
          : l
      )
      return {
        employees: s.employees.filter((e) => e.id !== id),
        leaves: updatedLeaves,
        currentEmployeeId: s.currentEmployeeId === id ? null : s.currentEmployeeId,
      }
    })
  },

  // ── leave actions ──
  selectLeave: (id) => set({ selectedLeaveId: id }),
  openNewForm: () => set({ showForm: true, editingLeave: null }),
  openEditForm: (leave) => set({ showForm: true, editingLeave: leave }),
  closeForm: () => set({ showForm: false, editingLeave: null }),

  createLeave: (data) => {
    const now = format(new Date(), 'yyyy-MM-dd HH:mm:ss')
    const newLeave: LeaveRecord = {
      id: generateId(),
      employeeId: data.employeeId,
      startDate: data.startDate,
      endDate: data.endDate,
      type: data.type,
      reason: data.reason,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    }
    set((s) => ({ leaves: [...s.leaves, newLeave], showForm: false }))
  },

  updateLeave: (id, data) => {
    set((s) => ({
      leaves: s.leaves.map((l) =>
        l.id === id
          ? { ...l, ...data, updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss') }
          : l
      ),
      showForm: false,
      editingLeave: null,
    }))
  },

  extendLeave: (id, extraDays) => {
    set((s) => ({
      leaves: s.leaves.map((l) => {
        if (l.id !== id) return l
        const oldEnd = new Date(l.endDate)
        oldEnd.setDate(oldEnd.getDate() + extraDays)
        const newEnd = format(oldEnd, 'yyyy-MM-dd')
        return { ...l, endDate: newEnd, updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss') }
      }),
    }))
  },

  extendLeaveToDate: (id, newEndDate) => {
    set((s) => ({
      extendingLeaveId: null,
      leaves: s.leaves.map((l) =>
        l.id === id
          ? { ...l, endDate: newEndDate, updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss') }
          : l
      ),
    }))
  },

  cancelLeave: (id) => {
    set((s) => ({
      leaves: s.leaves.map((l) =>
        l.id === id
          ? { ...l, status: 'cancelled' as LeaveStatus, updatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss') }
          : l
      ),
    }))
  },

  setExtendingLeave: (id) => set({ extendingLeaveId: id }),

  // ── navigation / filter ──
  setActiveTab: (tab) => set({ activeTab: tab }),

  navigateCalendar: (direction) => {
    set((s) => {
      let newMonth = s.calendarMonth + direction
      let newYear = s.calendarYear
      if (newMonth < 0) { newMonth = 11; newYear-- }
      if (newMonth > 11) { newMonth = 0; newYear++ }
      return { calendarMonth: newMonth, calendarYear: newYear }
    })
  },

  setFilter: (f) => set((s) => ({ filter: { ...s.filter, ...f } })),
  resetFilter: () => set({ filter: { ...DEFAULT_FILTER } }),

  // ── derived ──
  getCurrentEmployee: () => {
    const s = get()
    return s.employees.find((e) => e.id === s.currentEmployeeId)
  },

  getEmployeeLeaves: (employeeId) => {
    return get().leaves.filter((l) => l.employeeId === employeeId)
  },

  getActiveLeaves: (employeeId) => {
    const s = get()
    const id = employeeId ?? s.currentEmployeeId
    return s.leaves
      .filter((l) => l.employeeId === id && l.status === 'active')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
  },

  getCompletedLeaves: (employeeId) => {
    const s = get()
    const id = employeeId ?? s.currentEmployeeId
    return s.leaves
      .filter((l) => l.employeeId === id && l.status === 'completed')
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  },

  getCancelledLeaves: (employeeId) => {
    const s = get()
    const id = employeeId ?? s.currentEmployeeId
    return s.leaves
      .filter((l) => l.employeeId === id && l.status === 'cancelled')
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  },

  getFilteredLeaves: (leaves) => {
    const f = get().filter
    const emps = get().employees
    return leaves.filter((l) => {
      const emp = emps.find((e) => e.id === l.employeeId)
      if (f.department !== 'all' && emp?.department !== f.department) return false
      if (f.leaveType !== 'all' && l.type !== f.leaveType) return false
      if (f.dateFrom && l.endDate < f.dateFrom) return false
      if (f.dateTo && l.startDate > f.dateTo) return false
      if (f.search && emp) {
        const q = f.search.toLowerCase()
        if (!emp.name.toLowerCase().includes(q) && !emp.department.toLowerCase().includes(q)) return false
      }
      return true
    })
  },

  getEmployeeById: (id) => {
    return get().employees.find((e) => e.id === id)
  },

  getLeaveById: (id) => {
    return get().leaves.find((l) => l.id === id)
  },

  checkConflict: (employeeId, startDate, endDate, excludeId) => {
    const start = parseISO(startDate)
    const end = parseISO(endDate)
    return get().leaves.find((l) => {
      if (l.id === excludeId) return false
      if (l.employeeId !== employeeId) return false
      if (l.status !== 'active') return false
      const lStart = parseISO(l.startDate)
      const lEnd = parseISO(l.endDate)
      // check overlap: intervals intersect
      return start <= lEnd && end >= lStart
    })
  },

  getAllActiveLeaves: () => {
    return get().leaves
      .filter((l) => l.status === 'active')
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
  },
}))
