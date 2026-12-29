import { useState } from 'react'
import { curtir, type Mensagem } from '../lib/api'
import { compartilhar, dataCurta, linkDe } from '../lib/formato'
import { gravarCurtidas, lerCurtidas, visitante } from '../lib/local'

export const CATEGORIAS: Record<string, string> = {
  lembranca: 'Uma lembrança com o casal', desejo: 'Um desejo para a nova casa', conselho: 'Um conselho para a vida a dois',
  carinho: 'Uma mensagem de carinho', engracada: 'Uma história engraçada',
}

export function CartaoMensagem({ m }: { m: Mensagem }) {
  const [curtiu, setCurtiu] = useState(() => lerCurtidas().includes(m.id))
  const [n, setN] = useState(m.hearts)
  const [ocupado, setOcupado] = useState(false)
  const [copiado, setCopiado] = useState(false)
  async function coracao() {
    if (ocupado) return
    setOcupado(true)
    const r = await curtir(m.id, visitante())
    setOcupado(false)
    if (!r.ok) return
    const agora = !curtiu; setN(r.dado); setCurtiu(agora)
    gravarCurtidas(agora ? [...lerCurtidas(), m.id] : lerCurtidas().filter(x => x !== m.id))
  }
  return (
    <article className={`mensagem${m.is_featured ? ' destaque' : ''}`}>
      {m.category && <p className="mensagem-tipo">{CATEGORIAS[m.category]}</p>}
      <p className="mensagem-texto">{m.message}</p>
      {m.memory_story && <p className="mensagem-historia">{m.memory_story}</p>}
      <footer>
        <p><b>{m.guest_name}</b>{m.relationship && <span>{m.relationship}</span>}<time dateTime={m.published_at}>{dataCurta(m.published_at)}</time></p>
        <div className="mensagem-acoes">
          <button type="button" aria-pressed={curtiu} aria-label={`Coração, ${n}`} disabled={ocupado} onClick={() => void coracao()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.8 12 2.8 8.7 2.8 6 4.8 4 7.4 4c1.9 0 3.6 1 4.6 2.8C13 5 14.7 4 16.6 4c2.6 0 4.6 2 4.6 4.7 0 3.3-2.2 6.8-9.2 11.8z" /></svg>{n > 0 && n}</button>
          <button type="button" className="link" onClick={() => void compartilhar(`Mensagem de ${m.guest_name}`, linkDe(`mural/${m.id}`)).then(setCopiado)}>{copiado ? 'Link copiado' : 'Compartilhar'}</button>
        </div>
      </footer>
    </article>
  )
}
