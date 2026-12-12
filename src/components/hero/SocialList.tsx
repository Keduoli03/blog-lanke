import clsx from 'clsx'
import { hero } from '@/config.json'
import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import { StaticIcon } from '@/components/header/StaticIcon'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { glassIconButtonClassName, socialIconClassName } from '@/styles/glass-theme'
import { riAtLine, riGithubLine, riLinksLine, riMailLine, riTwitterXLine } from '@/icons/ri'

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
  },
}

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
    <motion.ul
      className={clsx(
        'flex gap-4 flex-wrap items-center justify-center lg:justify-start',
        className,
      )}
      initial="hidden"
      animate="visible"
      transition={{
        staggerChildren: 0.1,
      }}
    >
      {hero.socials.map((social) => (
        <motion.li key={social.name} variants={itemVariants} className="flex">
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
        </motion.li>
      ))}
    </motion.ul>
  )
}
