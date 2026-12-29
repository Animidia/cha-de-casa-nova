import { useRef, type CSSProperties } from 'react'
import { useSite } from '../config/site'
import { useProgresso } from '../hooks/movimento'
import { Ramo } from './Ramo'

export function Carta() {
  const ref = useRef<HTMLElement>(null)
  useProgresso(ref, 'passagem')
  const palavras = useSite().textos.historia.split(/\s+/)
  return (
    <section className="carta" ref={ref} aria-labelledby="titulo-historia">
      <Ramo className="carta-ramo" />
      <div className="folha">
        <h2 id="titulo-historia" className="carta-titulo">Nossa história</h2>
        <p className="carta-texto">{palavras.map((p, i) => <span key={i} style={{ '--i': i / palavras.length } as CSSProperties}>{p} </span>)}</p>
        <p className="carta-assina">Tayanne &amp; Mikael</p>
      </div>
    </section>
  )
}
