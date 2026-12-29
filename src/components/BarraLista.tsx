import { useCasa } from '../contexto'

/** Acompanha o convidado enquanto ele escolhe, para a lista nunca ficar esquecida. */
export function BarraLista() {
  const { lista } = useCasa()
  const n = Object.values(lista).reduce((s, q) => s + q, 0)
  if (!n) return null
  return (
    <aside className="barra-lista" aria-label="Minha lista">
      <p role="status">{n === 1 ? '1 peça na sua lista' : `${n} peças na sua lista`}</p>
      <a className="botao" href="#/lista">Conferir e reservar</a>
    </aside>
  )
}
