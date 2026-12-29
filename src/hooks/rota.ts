import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/** Rotas com # funcionam em qualquer hospedagem, sem configurar o servidor. */
export type Pagina = 'inicio' | 'casa' | 'presentes' | 'cofrinho' | 'mural' | 'lista' | 'bilhete' | 'painel'
const PAGINAS: Pagina[] = ['inicio', 'casa', 'presentes', 'cofrinho', 'mural', 'lista', 'bilhete', 'painel']

const ler = () => location.hash.replace(/^#\/?/, '')
let atual = ler()
const ouvintes = new Set<() => void>()
const casaOuInicio = (r: string) => ['', 'inicio', 'casa'].includes(r.split('/')[0])

addEventListener('hashchange', () => {
  const nova = ler(); if (nova === atual) return
  const mesma = nova.split('/')[0] === atual.split('/')[0] || (casaOuInicio(nova) && casaOuInicio(atual))
  const mudar = () => { atual = nova; flushSync(() => ouvintes.forEach(f => f())); if (!mesma) scrollTo({ top: 0, behavior: 'instant' }) }
  const d = document as Document & { startViewTransition?: (f: () => void) => { ready: Promise<void> } }
  if (!mesma && d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(mudar).ready.catch(() => {})
  else mudar()
})
export function useRota(): { pagina: Pagina; parte: string } {
  const r = useSyncExternalStore(f => { ouvintes.add(f); return () => { ouvintes.delete(f) } }, () => atual)
  const [p, parte = ''] = r.split('/')
  return { pagina: PAGINAS.includes(p as Pagina) ? p as Pagina : 'inicio', parte }
}
