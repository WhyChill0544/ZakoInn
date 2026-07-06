import { displayStatus, statusClassName } from './format'

// 状态标签：统一房态、订单状态和投诉状态的显示。
export function StatusBadge({ status }: { status?: string | null }) {
  return <span className={`status ${statusClassName(status)}`}>{displayStatus(status)}</span>
}
