export function getMarkdownAnchorOffset(navigation: Iterable<Element>) {
  let bottom = 64
  for (const element of navigation) {
    bottom = Math.max(bottom, element.getBoundingClientRect().bottom)
  }
  return bottom + 32
}
