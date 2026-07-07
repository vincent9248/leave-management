import type { LeaveRecord } from '../types'
import { LEAVE_TYPE_LABELS } from '../types'

export function exportLeavesToCsv(leaves: LeaveRecord[], employees: { id: string; name: string; department: string }[]): void {
  const empMap = new Map(employees.map((e) => [e.id, e]))

  const header = '员工姓名,部门,请假类型,开始日期,结束日期,天数,状态,原因,创建时间,更新时间'
  const rows = leaves.map((l) => {
    const emp = empMap.get(l.employeeId)
    const start = new Date(l.startDate)
    const end = new Date(l.endDate)
    const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1
    const statusLabel = l.status === 'active' ? '进行中' : l.status === 'completed' ? '已结束' : '已取消'
    return [
      emp?.name ?? '未知',
      emp?.department ?? '',
      LEAVE_TYPE_LABELS[l.type],
      l.startDate,
      l.endDate,
      days,
      statusLabel,
      l.reason,
      l.createdAt,
      l.updatedAt,
    ]
      .map((v) => `"${v}"`)
      .join(',')
  })

  const csv = '\uFEFF' + header + '\n' + rows.join('\n') // BOM for Excel

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `请假记录_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
