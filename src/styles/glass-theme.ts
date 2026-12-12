import type { GlassLayerProps } from '@/components/liquid-glass/glass-layer'

export const glassButtonSurfaceClassName =
  'glass-button-surface border border-primary bg-primary text-primary dark:bg-secondary'

export const glassIconButtonClassName = `w-10 px-0! ${glassButtonSurfaceClassName}`

export const memoSweep = { gather: 280 } as const

export const contentCardGlass = {
  tint: 0.48,
  blur: 12,
  optics: {
    light: 0.38,
    refraction: 0.32,
    shadow: 0.22,
    dark: { tint: 0.65 },
  },
} satisfies GlassLayerProps

export const socialIconClassName =
  'size-5! text-[color-mix(in_srgb,var(--social-color)_80%,currentColor)] dark:text-[color-mix(in_srgb,var(--social-color)_35%,currentColor)]'

export const copyToast = { offset: 80, tint: 0.82, duration: 3000 }

export const navigationSlide = { duration: 0.25, ease: 'easeOut' } as const

export const navigationDrag = {
  threshold: 4,
  verticalTolerance: 0.5,
  glass: {
    tint: 0.12,
    optics: { magnify: 0.1, refraction: 0.35, shadow: 0.3, light: 0.65 },
  } satisfies GlassLayerProps,
}

export const navigationGlass = {
  tint: 0.32,
  blur: 9,
  optics: {
    light: 0.06,
    refraction: 0.18,
    shadow: 0.05,
    saturation: 1.15,
    dark: { tint: 0.91 },
  },
} satisfies GlassLayerProps

export const floatingNavigationGlass = {
  tint: 0.84,
  blur: 12,
  optics: {
    light: 0.34,
    refraction: 0.42,
    shadow: 0.6,
    dark: { tint: 0.95 },
  },
} satisfies GlassLayerProps

export const navigationDropdownGlass = {
  tint: 0.85,
  blur: 5,
  restHeight: 48,
  optics: { light: 0.25, refraction: 0.35, shadow: 0.35 },
} satisfies GlassLayerProps

export const sharePanelGlass = {
  tint: 0.82,
  blur: 5,
  restHeight: 160,
  optics: { light: 0.2, refraction: 0.3, shadow: 0.3 },
} satisfies GlassLayerProps

export const drawerGlass = {
  tint: 0.72,
  blur: 5,
  restHeight: 192,
  optics: { light: 0.25, refraction: 0.35, shadow: 0.35 },
} satisfies GlassLayerProps
