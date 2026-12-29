import { useEffect, useRef, useState } from 'react'
import { useCasa } from '../contexto'
import type { Pagina } from '../hooks/rota'

const LINKS: [Pagina, string][] = [['inicio', 'Início'], ['casa', 'Nossa Casa'], ['presentes', 'Presentes'], ['cofrinho', 'Cofrinho dos Sonhos'], ['mural', 'Mural de Carinho']]

export function Cabecalho({ pagina }: { pagina: Pagina }) {
  const [oculto, setOculto] = useState(false)
  const { lista } = useCasa()
  const n = Object.values(lista).reduce((s, q) => s + q, 0)
  const menu = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    let antes = scrollY
    const f = () => { const y = scrollY; if (Math.abs(y - antes) > 6) { setOculto(y > antes && y > 200); antes = y } }
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  // Repetir o clique na mesma rota não muda o #, então a rolagem é feita aqui.
  const ir = (p: Pagina) => { menu.current?.close(); if (p === pagina) { if (p === 'casa') document.getElementById('casa')?.scrollIntoView(); else scrollTo({ top: 0 }) } }
  const links = LINKS.map(([p, t]) => <a key={p} href={`#/${p}`} aria-current={p === pagina ? 'page' : undefined} onClick={() => ir(p)}>{t}</a>)
  return (
    <header className={`cabecalho${oculto ? ' oculto' : ''}`}>
      <a className="pular" href="#/presentes">Ir para os presentes</a>
      <a className="marca" href="#/inicio" title="Voltar ao início" onClick={() => ir('inicio')}>T&thinsp;&amp;&thinsp;M</a>
      <nav className="nav" aria-label="Principal">{links}</nav>
      <a className="ver-lista" href="#/lista" aria-current={pagina === 'lista' ? 'page' : undefined}>Minha lista{n > 0 && <span aria-label={`${n} ${n === 1 ? 'peça' : 'peças'}`}>{n}</span>}</a>
      <button className="abrir-menu" type="button" onClick={() => menu.current?.showModal()}>Menu</button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" className="abrir-menu" onClick={() => menu.current?.close()}>Fechar</button>
        <nav aria-label="Menu">{links}</nav>
      </dialog>
    </header>
  )
}
