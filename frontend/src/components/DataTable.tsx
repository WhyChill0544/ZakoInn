import { useState } from 'react'
import type { ReactNode } from 'react'

interface DataTableProps {
  headers: string[]
  rows: ReactNode[][]
  emptyText?: string
  maxVisibleRows?: number
}

// 通用数据表格：后台页面统一用它展示列表数据。
export function DataTable({ headers, rows, emptyText = '暂无数据', maxVisibleRows = 10 }: DataTableProps) {
  const [expanded, setExpanded] = useState(false)

  if (!rows.length) {
    return <div className="empty-state">{emptyText}</div>
  }

  const shouldFold = rows.length > maxVisibleRows
  const visibleRows = shouldFold && !expanded ? rows.slice(0, maxVisibleRows) : rows
  const hiddenCount = rows.length - maxVisibleRows

  return (
    <div className="table-block">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, rowIndex) => (
              <tr key={String(row[0] || rowIndex)}>
                {row.map((cell, cellIndex) => (
                  <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shouldFold ? (
        <button className="table-fold-button" type="button" onClick={() => setExpanded((visible) => !visible)}>
          {expanded ? '收起部分行 ▲' : `展开剩余 ${hiddenCount} 行 ▼`}
        </button>
      ) : null}
    </div>
  )
}
