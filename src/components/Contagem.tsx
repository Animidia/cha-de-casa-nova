import { useEffect, useState } from 'react'
import { dataLonga, hora, useSite } from '../config/site'
import { calcular } from '../lib/contagem'

function Numero({ valor, casas = 2 }: { valor: number; casas?: number }) {
  return (
    <span className="numero" aria-hidden="true">
      {String(valor).padStart(casas, '0').split('').map((d, i, t) => <span className="digito" key={t.length - i}><b key={d}>{d}</b></span>)}
    </span>
  )
}

export function Contagem() {
  const { inicio } = useSite()
  const [r, setR] = useState(() => calcular(inicio, new Date()))
  useEffect(() => {
    let t = 0
    const tique = () => { setR(calcular(inicio, new Date())); t = window.setTimeout(tique, 1000 - Date.now() % 1000 + 5) }
    tique()
    return () => clearTimeout(t)
  }, [inicio])
  if (r.fase !== 'antes') {
    return <section className="contagem contagem-fim"><p>{r.fase === 'hoje' ? 'É hoje. Esperamos você!' : 'Obrigado por fazer parte da nossa história.'}</p></section>
  }
  return (
    <section className="contagem" aria-label="Contagem regressiva">
      <p className="so-leitor">{`Faltam ${r.dias} dias para ${dataLonga(inicio)}, às ${hora(inicio)}.`}</p>
      <div className="contagem-dias"><Numero valor={r.dias} casas={1} /><span aria-hidden="true">{r.dias === 1 ? 'dia' : 'dias'}</span></div>
      <div className="contagem-resto">
        <p>até abrirmos a porta para você, às {hora(inicio)}.</p>
        <div className="contagem-horas" aria-hidden="true">
          <div><Numero valor={r.horas} />horas</div><div><Numero valor={r.minutos} />minutos</div><div><Numero valor={r.segundos} />segundos</div>
        </div>
      </div>
    </section>
  )
}
