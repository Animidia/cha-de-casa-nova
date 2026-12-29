import type { CSSProperties } from 'react'
import { useCasa } from '../contexto'
import { reais } from '../lib/formato'
import { corDe, restantes, textoDisponivel, type Presente } from '../lib/presentes'
import { Peca } from './Peca'

export function Cartao({ p, transicao }: { p: Presente; transicao?: boolean }) {
  const { escolher, lista, porNaLista } = useCasa()
  const na = lista[p.id] ?? 0
  const livre = restantes(p) > 0
  return (
    <li className={`presente${livre ? '' : ' escolhido'}`} style={transicao ? { viewTransitionName: `p-${p.id}` } as CSSProperties : undefined}>
      <Peca nome={p.nome} cor={corDe(p)} />
      <div className="presente-texto">
        <h3>{p.nome}</h3>
        <p>{p.categoria}</p>
        <p className="presente-saldo">{textoDisponivel(p)}</p>
        {p.centavos && <p>Valor de referência: {reais(p.centavos)}</p>}
      </div>
      {livre && <div className="presente-acoes">
        <button type="button" className="link reservar" onClick={() => escolher(p)} aria-label={`Presentear com ${p.nome}`}>Presentear</button>
        <button type="button" className="por-lista" aria-pressed={na > 0} onClick={() => porNaLista(p.id, na ? 0 : 1)} aria-label={`${na ? 'Na lista' : 'Pôr na lista'}: ${p.nome}`}>{na ? `Na lista${na > 1 ? ` (${na})` : ''}` : 'Pôr na lista'}</button>
      </div>}
    </li>
  )
}
