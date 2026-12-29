import { useRef, type CSSProperties } from 'react'
import { evento } from '../config/evento'
import { useProgresso } from '../hooks/movimento'
import { Ramo } from './Ramo'

export function Carta() {
  const ref = useRef<HTMLElement>(null)
  useProgresso(ref, 'passagem')
  const palavras = evento.convite.split(' ')
  return (
    <section id="convite" className="carta" ref={ref} aria-label="Convite">
      <Ramo className="carta-ramo" />
      <div className="folha">
        <p className="carta-texto">
          {palavras.map((p, i) => <span key={i} style={{ '--i': i / palavras.length } as CSSProperties}>{p} </span>)}
        </p>
        <p className="carta-assina">Tayanne &amp; Mikael</p>
      </div>
    </section>
  )
}
