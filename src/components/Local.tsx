import { useRef } from 'react'
import { arquivoAgenda, dataLonga, diaSemana, hora, useSite } from '../config/site'
import { useProgresso } from '../hooks/movimento'

export function Local() {
  const ref = useRef<HTMLElement>(null)
  const s = useSite()
  useProgresso(ref, 'passagem')
  return (
    <section className="local" ref={ref} aria-labelledby="titulo-local">
      <div className="local-texto">
        <h2 id="titulo-local">{s.local}</h2>
        <dl>
          <div><dt>Data</dt><dd>{diaSemana(s.inicio)}, {dataLonga(s.inicio)}</dd></div>
          <div><dt>Horário</dt><dd>{hora(s.inicio)}</dd></div>
          <div><dt>Local</dt><dd>{s.local}, {s.cidade}</dd></div>
        </dl>
        <div className="acoes">
          <a className="botao" href={s.mapa} target="_blank" rel="noreferrer">Abrir no mapa</a>
          <a className="link" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(arquivoAgenda(s))}`} download="cha-de-casa-nova.ics">Salvar na agenda</a>
        </div>
      </div>
      <div className="local-porta"><img src="/img/porta.webp" width={800} height={1000} loading="lazy" decoding="async" alt="Porta em arco entreaberta, com plantas dos dois lados e luz vindo de dentro" /></div>
    </section>
  )
}
