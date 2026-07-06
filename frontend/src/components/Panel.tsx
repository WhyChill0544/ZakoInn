import type { ReactNode } from 'react'
import { LayoutList } from 'lucide-react'

interface PanelProps {
  title: string
  subtitle?: string
  variant?: 'default' | 'room' | 'todo'
  action?: ReactNode
  children: ReactNode
}

// 通用内容面板：统一页面标题、右侧操作和卡片间距。
export function Panel({ title, subtitle, variant = 'default', action, children }: PanelProps) {
  return (
    <section className={`panel panel-${variant}`}>
      <div className="panel-head">
        <div className="panel-title">
          <span className="panel-title-icon" aria-hidden="true">
            <LayoutList size={15} />
          </span>
          <div>
            {subtitle ? <span className="panel-subtitle">{subtitle}</span> : null}
            <h2>{title}</h2>
          </div>
        </div>
        {action ? <div className="panel-action">{action}</div> : null}
      </div>
      {children}
    </section>
  )
}
