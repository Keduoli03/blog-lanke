import type { ReactNode } from 'react'
import { CardShine, followCardPointer } from './CardShine'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { contentCardGlass } from '@/styles/glass-theme'

interface FriendCardProps {
  title: string
  avatar?: string
  description?: string
  link: string
  background?: string
  children: ReactNode
}

export function FriendCard({
  title,
  avatar,
  description,
  link,
  background,
  children,
}: FriendCardProps) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer external"
      data-glass-host=""
      onPointerMove={followCardPointer}
      className="friend-card group relative isolate flex h-full flex-col gap-3 rounded-2xl border border-accent/10 p-4 text-primary shadow-sm backdrop-blur-md motion-safe:transition-colors hover:border-accent/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @3xs:flex-row @3xs:items-center"
    >
      <GlassLayer material="tinted" swell={false} {...contentCardGlass} />
      <CardShine />
      {background && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-cover bg-center opacity-20 dark:opacity-15"
          style={{ backgroundImage: `url("${background}")` }}
        />
      )}
      <span
        aria-hidden="true"
        className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-primary font-semibold ring-1 ring-accent/25"
      >
        {Array.from(title)[0]}
        {avatar && (
          <img
            src={avatar}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full bg-primary object-cover"
            onError={(event) => {
              event.currentTarget.hidden = true
            }}
            ref={(image) => {
              if (image?.complete && !image.naturalWidth) image.hidden = true
            }}
          />
        )}
      </span>
      <span className="relative min-w-0 grow wrap-anywhere">
        <span className="block pr-5 text-base font-bold group-hover:text-accent group-focus-visible:text-accent">
          {title}
        </span>
        {description && (
          <span className="mt-1 line-clamp-2 text-sm text-secondary" title={description}>
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className="absolute top-4 right-4 text-secondary group-hover:text-accent motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
      >
        {children}
      </span>
    </a>
  )
}
