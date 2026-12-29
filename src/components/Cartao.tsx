import type { CSSProperties } from 'react'
import { useCasa } from '../contexto'
import { reais } from '../lib/formato'
import { corDe, restantes, textoDisponivel, type Presente } from '../lib/presentes'
import { Peca } from './Peca'

export function Cartao({ p, transicao }: { p: Presente; transicao?: boolean }) {
  const { escolher } = useCasa()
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
      {livre && <button type="button" className="link reservar" onClick={() => escolher(p)} aria-label={`Presentear com ${p.nome}`}>Presentear</button>}
    </li>
  )
}
