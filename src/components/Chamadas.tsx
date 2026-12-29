import { useEffect, useMemo, useState } from 'react'
import { useSite } from '../config/site'
import { useCasa } from '../contexto'
import { lerMensagens, type Mensagem } from '../lib/api'
import { reais } from '../lib/formato'
import { restantes } from '../lib/presentes'
import { Cartao } from './Cartao'
import { CartaoMensagem } from './CartaoMensagem'
import { Porquinho, usePorquinho } from './Porquinho'

export function Vitrine() {
  const { presentes } = useCasa()
  const { textos } = useSite()
  // Uma peça disponível de cada ambiente, para mostrar a casa toda em quatro presentes.
  const quatro = useMemo(() => {
    const livres = presentes.filter(p => restantes(p) > 0), um = livres.filter((p, i) => livres.findIndex(q => q.ambiente === p.ambiente) === i)
    return [...um, ...livres.filter(p => !um.includes(p))].slice(0, 4)
  }, [presentes])
  return (
    <section className="vitrine" aria-labelledby="titulo-vitrine">
      <div className="secao-topo"><h2 id="titulo-vitrine">Presentes</h2><p>{textos.presentes}</p></div>
      {quatro.length > 0 && <ul className="vitrine-grade">{quatro.map(p => <Cartao key={p.id} p={p} />)}</ul>}
      <a className="botao" href="#/presentes">{presentes.length ? `Ver os ${presentes.length} presentes` : 'Ver os presentes'}</a>
    </section>
  )
}

export function ChamadaCofrinho() {
  const { aberto } = useCasa()
  const { textos } = useSite()
  const estado = usePorquinho(aberto)
  return (
    <section className="cofre-chamada" aria-labelledby="titulo-cofre">
      <Porquinho estado={estado} />
      <div>
        <h2 id="titulo-cofre">Não sabe o que dar?</h2>
        <p className="cofre-sub">Presenteie com dinheiro.</p>
        <p>{textos.cofrinho}</p>
        <SomaCofre estado={estado} />
        {aberto === false ? <p className="abre-breve">O Cofrinho dos Sonhos abre em breve.</p> : <a className="botao" href="#/cofrinho">Contribuir com o cofrinho</a>}
      </div>
    </section>
  )
}
export function SomaCofre({ estado }: { estado: ReturnType<typeof usePorquinho> }) {
  if (!estado?.confirmed_count) return null
  const n = estado.confirmed_count
  return <p className="cofre-soma">{n === 1 ? '1 contribuição confirmada' : `${n} contribuições confirmadas`}{estado.total_cents ? `, ${reais(estado.total_cents)} no total` : ''}.</p>
}

export function ChamadaMural() {
  const { aberto } = useCasa()
  const { textos } = useSite()
  const [lista, setLista] = useState<Mensagem[]>([])
  useEffect(() => { if (aberto) void lerMensagens({ pagina: 0, porPagina: 3 }).then(r => r.ok && setLista(r.dado.lista)) }, [aberto])
  return (
    <section className="mural-chamada" aria-labelledby="titulo-mural-home">
      <div className="secao-topo"><h2 id="titulo-mural-home">Palavras que ficam.</h2><p>{textos.mural}</p></div>
      {lista.length > 0 && <div className="mural-lista">{lista.map(m => <CartaoMensagem key={m.id} m={m} />)}</div>}
      {aberto === false ? <p className="abre-breve">O Mural de Carinho abre em breve.</p>
        : <a className="botao" href="#/mural">{lista.length ? 'Ver o Mural de Carinho' : 'Deixar a primeira mensagem'}</a>}
    </section>
  )
}
