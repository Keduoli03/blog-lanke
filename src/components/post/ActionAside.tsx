import { site } from '@/config.json'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import * as Dialog from '@radix-ui/react-dialog'
import { useModal } from '@/components/ui/modal'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { StaticIcon } from '@/components/header/StaticIcon'
import { riShareForwardLine } from '@/icons/ri'
import {
  glassIconButtonClassName,
  glassButtonSurfaceClassName,
  sharePanelGlass,
} from '@/styles/glass-theme'
import { CopyPostLinkButton } from './CopyPostLinkButton'

export function ActionAside({ slug, title }: { slug: string; title: string }) {
  const { present } = useModal()
  const url = new URL(slug, site.url).href

  return (
    <GlassButton
      aria-label="Share this post"
      aria-haspopup="dialog"
      material="tinted"
      className={glassIconButtonClassName}
      icon={<StaticIcon icon={riShareForwardLine} />}
      onClick={() => {
        present({ content: <ShareModal url={url} title={title} /> })
      }}
    />
  )
}

function ShareModal({ url, title }: { url: string; title: string }) {
  const xQuery = new URLSearchParams({ url, text: title, via: site.title })
  const qqQuery = new URLSearchParams({ url, title })

  return (
    <motion.div
      data-glass-host=""
      className="mx-4 w-full max-w-sm rounded-3xl border border-primary bg-primary/85 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))]"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
    >
      <GlassLayer swell={false} {...sharePanelGlass} />
      <div className="relative grid max-h-[calc(100dvh-var(--spacing)*8)] justify-items-center gap-4 overflow-x-hidden overflow-y-auto overscroll-contain rounded-[inherit] px-4 pt-4 pb-10 text-center sm:px-6 sm:pt-6">
        <Dialog.Title className="text-lg font-bold">分享文章</Dialog.Title>
        <QRCodeSVG
          value={url}
          size={144}
          marginSize={4}
          title="微信扫一扫打开文章"
          className="h-auto max-w-full rounded-lg"
        />
        <Dialog.Description className="text-sm">
          微信扫码打开文章，再转发给好友。
        </Dialog.Description>
        <div className="flex min-w-0 flex-wrap justify-center gap-2">
          <GlassButton asChild material="tinted" size="sm" className={glassButtonSurfaceClassName}>
            <a
              href={`https://connect.qq.com/widget/shareqq/index.html?${qqQuery}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              分享到 QQ
            </a>
          </GlassButton>
          <GlassButton asChild material="tinted" size="sm" className={glassButtonSurfaceClassName}>
            <a
              href={`https://twitter.com/intent/tweet?${xQuery}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              分享到 X
            </a>
          </GlassButton>
          <CopyPostLinkButton url={url} />
        </div>
      </div>
    </motion.div>
  )
}
