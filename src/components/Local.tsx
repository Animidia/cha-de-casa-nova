import { useRef } from 'react'
import { arquivoAgenda, evento } from '../config/evento'
import { useProgresso } from '../hooks/movimento'

export function Local() {
  const ref = useRef<HTMLElement>(null)
  useProgresso(ref, 'passagem')
  const agenda = `data:text/calendar;charset=utf-8,${encodeURIComponent(arquivoAgenda())}`
  return (
    <section id="local" className="local" ref={ref} aria-labelledby="titulo-local">
      <div className="local-texto">
        <h2 id="titulo-local">{evento.local}</h2>
        <dl>
          <div><dt>Quando</dt><dd>{evento.diaSemana}, {evento.dataLonga}</dd></div>
          <div><dt>Onde</dt><dd>{evento.local}, {evento.cidade}</dd></div>
        </dl>
        <div className="acoes">
          <a className="botao" href={evento.mapa} target="_blank" rel="noreferrer">Abrir no mapa</a>
          <a className="link" href={agenda} download="cha-de-casa-nova.ics">Salvar na agenda</a>
        </div>
      </div>
      <div className="local-porta"><img src="/img/porta.webp" width={960} height={1200} loading="lazy" decoding="async" alt="Porta em arco entreaberta, com plantas dos dois lados e luz vindo de dentro" /></div>
    </section>
  )
}
