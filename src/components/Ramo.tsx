/** Ramo de oliveira que cresce conforme --p do elemento pai. */
const N = 17
const folhas = Array.from({ length: N }, (_, i) => {
  const t = .1 + .88 * i / (N - 1), lado = i % 2 ? 1 : -1
  return { x: 150 + 52 * Math.sin(t * 2.6) * t, y: 590 - 560 * t, g: -90 + lado * (62 - 34 * t), s: 1.15 - .5 * t, i }
})
export function Ramo({ className }: { className?: string }) {
  return (
    <svg className={`ramo ${className ?? ''}`} viewBox="0 0 330 600" aria-hidden="true">
      <path className="ramo-haste" pathLength={1} d="M150 598 C151 500 190 400 197 300 C203 200 200 110 178 28" />
      {folhas.map(f => (
        <g key={f.i} transform={`translate(${f.x} ${f.y}) rotate(${f.g}) scale(${f.s})`}>
          <path className="ramo-folha" style={{ '--i': f.i / N } as React.CSSProperties} d="M0 0 C22 -17 66 -18 98 0 C66 13 22 13 0 0Z" />
        </g>
      ))}
    </svg>
  )
}
