import { useEffect, useRef, useState } from 'react'

const LINKS = [['#convite', 'Convite'], ['#local', 'Local'], ['#presentes', 'Presentes']] as const

export function Cabecalho() {
  const [oculto, setOculto] = useState(false)
  const [solido, setSolido] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    let antes = scrollY
    const f = () => {
      const y = scrollY
      setSolido(y > innerHeight * 1.3)
      if (Math.abs(y - antes) > 6) { setOculto(y > antes && y > innerHeight * 1.3); antes = y }
    }
    addEventListener('scroll', f, { passive: true }); f()
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <header className={`cabecalho${oculto ? ' oculto' : ''}${solido ? ' solido' : ''}`}>
      <a className="marca" href="#inicio" title="Voltar ao início">T&thinsp;&amp;&thinsp;M</a>
      <nav className="nav" aria-label="Principal">{LINKS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
      <button className="abrir-menu" type="button" onClick={() => menu.current?.showModal()}>Menu</button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" className="abrir-menu" onClick={() => menu.current?.close()}>Fechar</button>
        <nav aria-label="Menu">{[['#inicio', 'Início'], ...LINKS].map(([h, t]) => <a key={h} href={h} onClick={() => menu.current?.close()}>{t}</a>)}</nav>
      </dialog>
    </header>
  )
}
