import { useEffect, type RefObject } from 'react'

export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Escreve em --p (0 a 1) o avanço da rolagem sobre o elemento; o CSS faz o resto.
 * 'fixo': trecho em que o conteúdo fica preso na tela. 'passagem': da entrada na tela até o centro.
 */
export function useProgresso(ref: RefObject<HTMLElement | null>, modo: 'fixo' | 'passagem') {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (semMovimento()) { el.style.setProperty('--p', modo === 'fixo' ? '0' : '1'); return }
    let quadro = 0, visivel = false
    const medir = () => {
      quadro = 0
      const r = el.getBoundingClientRect(), vh = innerHeight
      const p = modo === 'fixo' ? -r.top / Math.max(1, r.height - vh) : (vh * .88 - r.top) / (r.height * .55 + vh * .3)
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
      el.toggleAttribute('data-chegou', p > .62)
    }
    const pedir = () => { if (visivel && !quadro) quadro = requestAnimationFrame(medir) }
    const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (!quadro) quadro = requestAnimationFrame(medir) })
    io.observe(el); medir()
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir)
    return () => { io.disconnect(); cancelAnimationFrame(quadro); removeEventListener('scroll', pedir); removeEventListener('resize', pedir) }
  }, [ref, modo])
}

/** Troca de estado com View Transitions quando o navegador oferece; senão, troca direta. */
export function comTransicao(mudar: () => void) {
  const d = document as Document & { startViewTransition?: (f: () => void) => { ready: Promise<void> } }
  // Uma transição interrompida (tela girada, por exemplo) não é erro: a mudança já aconteceu.
  if (d.startViewTransition && !semMovimento()) d.startViewTransition(mudar).ready.catch(() => {})
  else mudar()
}
