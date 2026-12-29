import { useRef } from 'react'
import { dataLonga, hora, useSite } from '../config/site'
import { useProgresso } from '../hooks/movimento'
import { CasaImagem } from './Casa'

/** A maquete à frente dos nomes. Ao rolar, a câmera se aproxima da casa. */
export function Abertura() {
  const ref = useRef<HTMLElement>(null)
  const s = useSite()
  useProgresso(ref, 'fixo')
  return (
    <section className="abertura" ref={ref}>
      <div className="abertura-quadro">
        <p className="abertura-nomes"><span><i>Tayanne</i></span> <span><i>&amp;&nbsp;Mikael</i></span></p>
        <h1>A casa que construímos juntos.</h1>
        <div className="abertura-lado">
          <p>{s.textos.frase}</p>
          <p className="abertura-data"><strong>{dataLonga(s.inicio)}, {hora(s.inicio)}</strong><br />{s.local}<br />{s.cidade}</p>
          <a className="botao" href="#/casa">Explore nossa casa</a>
        </div>
        <div className="abertura-casa"><CasaImagem prioridade alt="Maquete da casa em corte, em gesso claro, com quarto, banheiro e lavanderia em cima, sala, jantar e cozinha embaixo" /></div>
      </div>
    </section>
  )
}
