import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import { copyToast } from '@/styles/glass-theme'

export function ToastContainer() {
  return (
    <GlassToaster
      aria-label="操作提示"
      side="top"
      align="center"
      offset={copyToast.offset}
      gather={false}
      tint={copyToast.tint}
      labels={{ less: '收起', clear: '清空' }}
      className="w-[min(16rem,calc(100vw-var(--spacing)*8))]!"
    />
  )
}
