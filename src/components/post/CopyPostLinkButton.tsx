import { toast } from '@/components/liquid-glass/glass-toast'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { StaticIcon } from '@/components/header/StaticIcon'
import { riFileCopyLine } from '@/icons/ri'
import { copyToast, glassButtonSurfaceClassName } from '@/styles/glass-theme'

export function CopyPostLinkButton({ url }: { url: string }) {
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('已复制文章链接', { duration: copyToast.duration })
    } catch {
      toast.error('复制失败，请手动复制链接', { duration: copyToast.duration })
    }
  }

  return (
    <GlassButton
      material="tinted"
      size="sm"
      className={glassButtonSurfaceClassName}
      icon={<StaticIcon icon={riFileCopyLine} />}
      iconPosition="start"
      onClick={copyLink}
    >
      复制链接
    </GlassButton>
  )
}
