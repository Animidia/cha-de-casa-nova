import { useMemo, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import type { Estado } from '../hooks/useCatalogo'
import { comTransicao } from '../hooks/movimento'
import type { Bilhete } from '../lib/bilhete'
import { filtrar, restantes, textoDisponivel, type Presente } from '../lib/presentes'
import { Peca } from './Peca'

type Props = {
  presentes: Presente[]; estado: Estado; desatualizado: boolean; bilhetes: Bilhete[]
  recarregar: () => void; escolher: (p: Presente) => void; abrirBilhete: (b: Bilhete) => void
}

export function Catalogo({ presentes, estado, desatualizado, bilhetes, recarregar, escolher, abrirBilhete }: Props) {
  const [categoria, setCategoria] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const categorias = useMemo(() => [...new Set(presentes.map(p => p.categoria))], [presentes])
  const visiveis = useMemo(() => filtrar(presentes, categoria, busca), [presentes, categoria, busca])
  const total = presentes.reduce((s, p) => s + p.total, 0)
  const escolhidos = presentes.reduce((s, p) => s + p.reservado, 0)
  const trocar = (c: string | null) => comTransicao(() => flushSync(() => setCategoria(c)))

  return (
    <section id="presentes" className="catalogo" aria-labelledby="titulo-presentes">
      <div className="catalogo-topo">
        <h2 id="titulo-presentes">Lista de presentes</h2>
        <div>
          <p>Nossa casa ainda está em gesso. Cada presente escolhido ganha cor, e aos poucos ela vira lar.</p>
          {estado === 'pronto' && total > 0 && (
            <p className="catalogo-soma" style={{ '--parte': escolhidos / total } as CSSProperties}>
              {escolhidos === 0 ? 'Nenhuma peça ganhou cor ainda. A primeira pode ser sua.' : `${escolhidos} de ${total} peças já ganharam cor.`}
            </p>
          )}
        </div>
      </div>

      {bilhetes.length > 0 && (
        <p className="seus-bilhetes">Seus bilhetes: {bilhetes.map(b => <button key={b.reservaId} type="button" className="link" onClick={() => abrirBilhete(b)}>{b.presente}</button>)}</p>
      )}

      {estado === 'carregando' && <p className="aviso" role="status">Carregando os presentes…</p>}
      {estado === 'desconectado' && <p className="aviso">A lista de presentes ainda não está no ar. Volte em breve.</p>}
      {estado === 'erro' && <p className="aviso" role="alert">Não foi possível carregar os presentes. Confira sua internet. <button type="button" className="link" onClick={recarregar}>Tentar de novo</button></p>}
      {estado === 'pronto' && presentes.length === 0 && <p className="aviso">Os presentes ainda estão sendo escolhidos. Volte em breve.</p>}

      {presentes.length > 0 && <>
        <div className="filtros">
          <div className="filtros-lista" role="group" aria-label="Filtrar por categoria">
            <button type="button" aria-pressed={!categoria} onClick={() => trocar(null)}>Tudo</button>
            {categorias.map(c => <button type="button" key={c} aria-pressed={categoria === c} onClick={() => trocar(c)}>{c}</button>)}
          </div>
          <label className="busca"><span className="so-leitor">Buscar presente</span>
            <input type="search" placeholder="Buscar presente" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>
        {desatualizado && <p className="aviso" role="status">Sem conexão agora: a disponibilidade pode ter mudado. <button type="button" className="link" onClick={recarregar}>Atualizar</button></p>}
        <p className="so-leitor" role="status">{visiveis.length === 1 ? '1 presente' : `${visiveis.length} presentes`}</p>
        <ul className="grade">
          {visiveis.map(p => {
            const livre = restantes(p) > 0
            return (
              <li key={p.id} className={`presente${livre ? '' : ' escolhido'}`} style={{ viewTransitionName: `p-${p.id}` } as CSSProperties}>
                <Peca nome={p.nome} colorida={!livre} />
                <div className="presente-texto">
                  <h3>{p.nome}</h3>
                  <p>{p.categoria}</p>
                  <p className="presente-saldo">{textoDisponivel(p)}</p>
                </div>
                {livre && <button type="button" className="link reservar" onClick={() => escolher(p)} aria-label={`Reservar ${p.nome}`}>Reservar</button>}
              </li>
            )
          })}
        </ul>
        {visiveis.length === 0 && <p className="aviso">Nenhum presente com esse nome. <button type="button" className="link" onClick={() => { setBusca(''); trocar(null) }}>Ver todos</button></p>}
      </>}
    </section>
  )
}
