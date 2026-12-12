import { menus } from '@/config.json'
import { createContext, useContext, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { Icon } from '@iconify/react'
import { GlassLayer } from '@/components/liquid-glass/glass-layer'
import { drawerGlass } from '@/styles/glass-theme'
import {
  riArchiveLine,
  riChat1Line,
  riFilmLine,
  riFlaskLine,
  riGhostLine,
  riHeart2Line,
  riLinksLine,
  riMenuLine,
  riPantoneLine,
} from '@/icons/ri'
import { HeaderGlassButton } from './HeaderGlassButton'
import { StaticIcon } from './StaticIcon'

const contentVariants: Variants = {
  hidden: {
    x: '100%',
    transition: {
      duration: 0.2,
      ease: [0, 0, 0.2, 1],
    },
  },
  visible: {
    x: 0,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
      duration: 0.2,
      ease: [0, 0, 0.2, 1],
    },
  },
}

const menuItemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: '100%',
  },
  visible: {
    opacity: 1,
    x: 0,
  },
}

export function HeaderDrawer({ zIndex = 999 }: { zIndex?: number }) {
  const [isOpen, setIsOpen] = useState(false)
  const overlayZIndex = zIndex - 1
  const contentZIndex = zIndex

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <HeaderGlassButton aria-label="打开菜单" icon={<StaticIcon icon={riMenuLine} />} />
      </Dialog.Trigger>

      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 bg-gray-800/40 data-[state=closed]:pointer-events-none"
                style={{ zIndex: overlayZIndex }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { delay: 0.1 } }}
              ></motion.div>
            </Dialog.Overlay>

            <Dialog.Content asChild aria-describedby={undefined}>
              <motion.div
                data-glass-host=""
                className="fixed inset-y-0 right-0 flex w-48 max-w-4/5 flex-col justify-center rounded-l-2xl border-l border-primary bg-primary/75 p-4 text-primary backdrop-blur-md [--glass-tint:rgb(var(--color-bg-primary))] data-[state=closed]:pointer-events-none"
                style={{ zIndex: contentZIndex }}
                variants={contentVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                <GlassLayer swell={false} {...drawerGlass} />
                <Dialog.Title className="sr-only">站点导航</Dialog.Title>
                <DrawerContext.Provider
                  value={{
                    dismiss() {
                      setIsOpen(false)
                    },
                  }}
                >
                  <DrawerContentImpl />
                </DrawerContext.Provider>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

function DrawerContentImpl() {
  const { dismiss } = useContext(DrawerContext)
  const menuIconMap = {
    'icon-pantone': riPantoneLine,
    'icon-archive': riArchiveLine,
    'icon-flask': riFlaskLine,
    'icon-ghost': riGhostLine,
    'icon-hearts': riHeart2Line,
    'icon-film': riFilmLine,
    'icon-chat': riChat1Line,
  }

  return (
    <ul className="relative my-8 min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain">
      {menus.map((menu) => (
        <motion.li key={menu.name} variants={menuItemVariants}>
          <a
            className="flex min-h-11 items-center gap-3 rounded-lg p-2 hover:bg-accent/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
            href={menu.link}
            onClick={dismiss}
          >
            <Icon
              icon={menuIconMap[menu.icon as keyof typeof menuIconMap] ?? riLinksLine}
              aria-hidden="true"
              className="shrink-0 leading-none"
            />
            <span className="min-w-0 wrap-anywhere">{menu.name}</span>
          </a>
        </motion.li>
      ))}
    </ul>
  )
}

const DrawerContext = createContext<{ dismiss(): void }>(null!)
