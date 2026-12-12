import clsx from 'clsx'
import { hero } from '@/config.json'
import type { CSSProperties } from 'react'
import { StaticIcon } from '@/components/header/StaticIcon'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { glassIconButtonClassName, socialIconClassName } from '@/styles/glass-theme'
import { riAtLine, riGithubLine, riLinksLine, riMailLine, riTwitterXLine } from '@/icons/ri'

export function SocialList({ className }: { className?: string }) {
  if (!hero.socials.length) return null

  const iconMap = {
    'icon-github': riGithubLine,
    'icon-x': riTwitterXLine,
    'icon-mail': riMailLine,
    'icon-at-line': riAtLine,
    'ri:at-line': riAtLine,
  }
  return (
    <ul
      className={clsx(
        'flex gap-4 flex-wrap items-center justify-center lg:justify-start',
        className,
      )}
    >
      {hero.socials.map((social) => (
        <li key={social.name} className="flex">
          <GlassButton asChild material="tinted" size="md" className={glassIconButtonClassName}>
            <a
              href={social.url}
              title={social.name}
              aria-label={social.name}
              target="_blank"
              rel="noopener noreferrer"
              style={{ '--social-color': social.color } as CSSProperties}
            >
              <StaticIcon
                className={socialIconClassName}
                icon={iconMap[social.icon as keyof typeof iconMap] ?? riLinksLine}
              />
            </a>
          </GlassButton>
        </li>
      ))}
    </ul>
  )
}
