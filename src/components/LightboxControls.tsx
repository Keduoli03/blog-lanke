import { StaticIcon } from '@/components/header/StaticIcon'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { riArrowUpLine, riCloseLine, riRestartLine, riZoomInLine, riZoomOutLine } from '@/icons/ri'
import { navigationDropdownGlass } from '@/styles/glass-theme'

const tools = [
  { id: 'lb-zoom-out', label: '缩小', icon: riZoomOutLine },
  { id: 'lb-zoom-in', label: '放大', icon: riZoomInLine },
  { id: 'lb-rotate', label: '旋转', icon: riRestartLine },
]

const surface = 'border border-white/25 bg-black/50 text-white backdrop-blur-md'
const button = `${surface} w-10 px-0! hover:bg-black/70`

export function LightboxControls() {
  return (
    <>
      <div className="pointer-events-auto ml-auto flex max-w-full justify-end pr-12">
        <div
          role="group"
          aria-label="图片工具"
          data-glass-host=""
          className={`relative isolate flex min-w-0 rounded-full p-1 ${surface}`}
        >
          <GlassLayer material="tinted" swell={false} {...navigationDropdownGlass} />
          {tools.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              id={id}
              aria-label={label}
              title={label}
              className="relative grid size-10 cursor-pointer place-items-center rounded-full outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white motion-safe:transition-colors"
            >
              <StaticIcon icon={icon} className="size-5" />
            </button>
          ))}
        </div>
      </div>
      <div className="pointer-events-auto absolute top-3 right-3 flex h-12 items-center md:top-6 md:right-6">
        <GlassButton
          id="md-lightbox-close"
          material="tinted"
          aria-label="关闭"
          title="关闭"
          className={`${button} hover:bg-rose-600!`}
        >
          <StaticIcon icon={riCloseLine} className="size-5!" />
        </GlassButton>
      </div>
      <div className="pointer-events-none fixed inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-2 md:px-6">
        {['prev', 'next'].map((direction) => {
          const previous = direction === 'prev'
          const label = previous ? '上一张' : '下一张'
          return (
            <GlassButton
              key={direction}
              id={`lb-${direction}`}
              material="tinted"
              aria-label={label}
              title={label}
              className={`${button} pointer-events-auto md:size-12!`}
            >
              <StaticIcon
                icon={riArrowUpLine}
                className={previous ? 'size-5! -rotate-90' : 'size-5! rotate-90'}
              />
            </GlassButton>
          )
        })}
      </div>
    </>
  )
}
