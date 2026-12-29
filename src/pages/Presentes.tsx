import { useMemo, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { Cartao } from '../components/Cartao'
import { useSite } from '../config/site'
import { useCasa } from '../contexto'
import { comTransicao } from '../hooks/movimento'
import { AMBIENTES, filtrar, type Ambiente } from '../lib/presentes'

export default function Presentes() {
  const { presentes, estado, desatualizado, bilhetes, recarregar } = useCasa()
  const { textos } = useSite()
  const [por, setPor] = useState<'categoria' | 'ambiente'>('categoria')
  const [grupo, setGrupo] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const grupos = useMemo(() => por === 'categoria' ? [...new Set(presentes.map(p => p.categoria))]
    : (Object.keys(AMBIENTES) as Ambiente[]).filter(a => presentes.some(p => p.ambiente === a)), [presentes, por])
  const visiveis = useMemo(() => filtrar(presentes, grupo, busca, por), [presentes, grupo, busca, por])
  const total = presentes.reduce((s, p) => s + p.total, 0), escolhidos = presentes.reduce((s, p) => s + p.reservado, 0)
  const trocar = (f: () => void) => comTransicao(() => flushSync(f))

  return (
    <section className="catalogo pagina" aria-labelledby="titulo-presentes">
      <div className="secao-topo">
        <h1 id="titulo-presentes">Presentes para nosso novo lar</h1>
        <div>
          <p>{textos.presentes}</p>
          {estado === 'pronto' && total > 0 && <p className="catalogo-soma" style={{ '--parte': escolhidos / total } as CSSProperties}>
            {escolhidos === 0 ? 'Nenhum presente escolhido ainda. O primeiro pode ser seu.' : `${escolhidos} de ${total} unidades já escolhidas.`}</p>}
        </div>
      </div>
      {bilhetes.length > 0 && <p className="seus-bilhetes">Seus bilhetes: {bilhetes.map(b => <a key={b.id} className="link" href={`#/bilhete/${b.id}`}>{b.titulo}</a>)}</p>}
      {estado === 'carregando' && <p className="aviso" role="status">Carregando os presentes…</p>}
      {estado === 'desconectado' && <p className="aviso">A lista de presentes ainda não está no ar. Volte em breve.</p>}
      {estado === 'erro' && <p className="aviso" role="alert">Não foi possível carregar os presentes. Confira sua internet. <button type="button" className="link" onClick={recarregar}>Tentar de novo</button></p>}
      {estado === 'pronto' && !presentes.length && <p className="aviso">Os presentes ainda estão sendo escolhidos. Volte em breve.</p>}
      {presentes.length > 0 && <>
        <p className="agrupar">Organizar por {(['categoria', 'ambiente'] as const).map(x =>
          <button key={x} type="button" aria-pressed={por === x} onClick={() => trocar(() => { setPor(x); setGrupo(null) })}>{x}</button>)}</p>
        <div className="filtros">
          <div className="filtros-lista" role="group" aria-label={`Filtrar por ${por}`}>
            <button type="button" aria-pressed={!grupo} onClick={() => trocar(() => setGrupo(null))}>Tudo</button>
            {grupos.map(c => <button type="button" key={c} aria-pressed={grupo === c} onClick={() => trocar(() => setGrupo(c))}>{AMBIENTES[c as Ambiente] ?? c}</button>)}
          </div>
          <label className="busca"><span className="so-leitor">Buscar presente</span>
            <input type="search" placeholder="Buscar presente" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>
        {desatualizado && <p className="aviso" role="status">Sem conexão agora: a disponibilidade pode ter mudado. <button type="button" className="link" onClick={recarregar}>Atualizar</button></p>}
        <p className="so-leitor" role="status">{visiveis.length === 1 ? '1 presente' : `${visiveis.length} presentes`}</p>
        <h2 className="so-leitor">Lista de presentes</h2>
        <ul className="grade">{visiveis.map(p => <Cartao key={p.id} p={p} transicao />)}</ul>
        {!visiveis.length && <p className="aviso">Nenhum presente com esse nome. <button type="button" className="link" onClick={() => trocar(() => { setBusca(''); setGrupo(null) })}>Ver todos</button></p>}
      </>}
      <aside className="cofre-nota"><p>Não sabe o que dar?</p><a className="link" href="#/cofrinho">Contribua com o Cofrinho dos Sonhos</a></aside>
    </section>
  )
}
