interface VipBadgeProps {
  level?: string | null
}

// 会员等级标签：普通、银卡、金卡用不同颜色区分。
export function VipBadge({ level }: VipBadgeProps) {
  const displayLevel = level || '普通'
  return <span className={`vip-badge vip-${displayLevel}`}>{displayLevel}</span>
}
