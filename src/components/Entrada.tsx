import { useRef } from 'react'
import { evento } from '../config/evento'
import { useProgresso } from '../hooks/movimento'
import { Ramo } from './Ramo'
import { Sala } from './Sala'

/** O convite se abre por um arco; ao rolar, o convidado atravessa o arco e entra na casa. */
export function Entrada() {
  const ref = useRef<HTMLElement>(null)
  useProgresso(ref, 'fixo')
  const [a, b] = evento.anfitrioes
  return (
    <section id="inicio" className="entrada" ref={ref}>
      <div className="entrada-quadro">
        <Ramo className="entrada-ramo" />
        <div className="arco"><Sala estado="vazia" alt="Sala clara com mesa redonda, duas cadeiras e um vaso com ramos, vista em maquete" /></div>
        <h1 className="nomes" aria-label={`${evento.titulo} de ${a} e ${b}`}>
          <span className="nome nome-a" aria-hidden="true"><i>{a}</i></span>
          <span className="nome nome-b" aria-hidden="true"><i>&amp; {b}</i></span>
        </h1>
        <p className="entrada-dados"><span>{evento.titulo}</span><span>{evento.dataLonga}</span><span>{evento.cidade}</span></p>
        <div className="entrada-frase">
          <p>Um novo lar,<br />uma nova história.</p>
          <a className="botao" href="#presentes">Escolher um presente</a>
        </div>
      </div>
    </section>
  )
}
