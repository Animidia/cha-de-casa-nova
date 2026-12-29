import { useRef } from 'react'
import { evento } from '../config/evento'
import { useProgresso } from '../hooks/movimento'
import { Sala } from './Sala'

/** A mesma sala da entrada, agora pronta: a cor chega com a rolagem. */
export function Encerramento() {
  const ref = useRef<HTMLElement>(null)
  useProgresso(ref, 'fixo')
  return <>
    <section className="final" ref={ref}>
      <div className="final-quadro">
        <Sala estado="vazia" alt="" lazy />
        <div className="final-pronta"><Sala estado="pronta" lazy alt="A mesma sala, agora mobiliada: sofá, almofadas verdes, quadros, tapete e mesa posta sob luz de fim de tarde" /></div>
        <p className="final-frase">Estamos preparando tudo com muito carinho para receber você.</p>
      </div>
    </section>
    <div className="rodape">
      <p className="rodape-convite">Contamos com sua presença!</p>
      <p className="rodape-nomes">Tayanne &amp;&nbsp;Mikael</p>
      <p className="rodape-data"><span>{evento.dataLonga}</span><span>{evento.local}, {evento.cidade}</span></p>
    </div>
  </>
}
