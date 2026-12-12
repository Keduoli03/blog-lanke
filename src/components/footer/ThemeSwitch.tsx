import { themeAtom } from '@/store/theme'
import { useAtom } from 'jotai'
import { useEffect, useState } from 'react'
import { Icon } from '@iconify/react'
import { riComputerLine, riMoonLine, riSunLine } from '@/icons/ri'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'

const modes = [
  { value: 'light', 'aria-label': '浅色', icon: riSunLine },
  { value: 'system', 'aria-label': '跟随系统', icon: riComputerLine },
  { value: 'dark', 'aria-label': '深色', icon: riMoonLine },
] as const
const options = modes.map(({ icon, ...mode }) => ({
  ...mode,
  label: '',
  icon: <Icon icon={icon} aria-hidden="true" />,
}))

export function ThemeSwitch() {
  const [theme, setTheme] = useAtom(themeAtom)
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <GlassTabs
      aria-label="外观主题"
      options={options}
      value={mounted ? theme : null}
      onValueChange={setTheme}
      highlightClassName="bg-primary dark:bg-[rgb(var(--color-border-primary))]"
    />
  )
}
