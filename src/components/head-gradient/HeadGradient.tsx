export function HeadGradient() {
  return (
    <div
      className="pointer-events-none absolute top-0 inset-x-0 h-[350px] bg-gradient-to-r from-accent/5 to-accent/15 motion-safe:animate-head-gradient"
      style={{
        maskImage: 'linear-gradient(black, transparent)',
        zIndex: -1,
      }}
      aria-hidden
    />
  )
}
