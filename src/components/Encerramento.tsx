import { useRef } from 'react'
import { dataLonga, hora, useSite } from '../config/site'
import { useProgresso } from '../hooks/movimento'
import { Sala } from './Sala'

/** Uma sala em gesso que se completa com cor conforme a rolagem. */
export function Encerramento() {
  const ref = useRef<HTMLElement>(null)
  const { textos } = useSite()
  useProgresso(ref, 'fixo')
  return (
    <section className="final" ref={ref}>
      <div className="final-quadro">
        <Sala estado="vazia" alt="" lazy />
        <div className="final-pronta"><Sala estado="pronta" lazy alt="Sala mobiliada, com sofá, almofadas verdes, quadros, tapete e mesa posta sob luz de fim de tarde" /></div>
        <p className="final-frase">{textos.encerramento}</p>
      </div>
    </section>
  )
}

export function Rodape() {
  const s = useSite()
  return (
    <footer className="rodape">
      <p className="rodape-convite">Contamos com sua presença!</p>
      <p className="rodape-nomes">Tayanne &amp;&nbsp;Mikael</p>
      <p className="rodape-data"><span>{dataLonga(s.inicio)}, {hora(s.inicio)}</span><span>{s.local}, {s.cidade}</span></p>
    </footer>
  )
}
