import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

interface MessageBarProps {
  text: string
  tone?: 'info' | 'error' | 'success'
}

// 统一操作反馈，失败时给出明确下一步。
export function MessageBar({ text, tone = 'info' }: MessageBarProps) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info
  return (
    <p className={`message-bar ${tone}`}>
      <Icon size={16} />
      <span>{text}</span>
    </p>
  )
}
