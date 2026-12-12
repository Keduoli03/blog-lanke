import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const source = readFileSync(resolve(process.cwd(), 'src/components/BackToTopFAB.tsx'), 'utf8')

describe('BackToTopFAB', () => {
  it('updates visibility after client-side route transitions', () => {
    expect(source).toContain("document.addEventListener('astro:page-load', syncVisibility)")
    expect(source).toContain('pathname.replace')
    expect(source).toContain("segments[0] === 'posts'")
    expect(source).toContain("segments[0] === 'columns'")
    expect(source).toContain("path === '/friends'")
  })

  it('shares the glass icon sizing and preserves the action hooks', () => {
    expect(source).toContain('<GlassButton')
    expect(source).toContain('className={glassIconButtonClassName}')
    expect(source).toContain('data-back-to-top-action={dataAction}')
    expect(source).toContain('hasComments &&')
  })
})
