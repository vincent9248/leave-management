import type { LeaveRecord } from '../types'

type Tfn = (path: string, vars?: Record<string, string | number>) => string

export function exportLeavesToCsv(
  leaves: LeaveRecord[],
  employees: { id: string; name: string; department: string }[],
  t: Tfn
): void {
  const empMap = new Map(employees.map((e) => [e.id, e]))

  const header = t('csv.header')
  const rows = leaves.map((l) => {
    const emp = empMap.get(l.employeeId)
    const start = new Date(l.startDate)
    const end = new Date(l.endDate)
    const days = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1
    const statusLabel =
      l.status === 'active'
        ? t('csv.statusActive')
        : l.status === 'completed'
          ? t('csv.statusCompleted')
          : t('csv.statusCancelled')
    const typeLabel = t('leaveTypes.' + l.type)
    return [
      emp?.name ?? t('csv.unknown'),
      emp?.department ?? '',
      typeLabel,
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
  a.download = t('csv.filename', { date: new Date().toISOString().slice(0, 10) })
  a.click()
  URL.revokeObjectURL(url)
}
