import { useEffect, useState, type FormEvent } from 'react'
import { Bilhete } from '../components/Bilhete'
import { Peca } from '../components/Peca'
import { useSite } from '../config/site'
import { useCasa } from '../contexto'
import { buscarBilhete, type BilheteRemoto } from '../lib/api'
import { comQtd, type DadosBilhete } from '../lib/bilhete'
import { reais } from '../lib/formato'

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
type Estado = 'lendo' | 'nada' | { erro: string } | BilheteRemoto

export default function PaginaBilhete({ id }: { id: string }) {
  const { bilhetes, aberto } = useCasa()
  const { pixChave } = useSite()
  const [e, setE] = useState<Estado>('lendo')
  const [vez, setVez] = useState(0)
  useEffect(() => {
    if (!UUID.test(id)) { setE('nada'); return }
    if (aberto === null) return
    let vivo = true; setE('lendo')
    const local = bilhetes.find(b => b.id === id && b.tipo === 'gift' && b.convidado)
    if (!aberto) { setE(local ? { kind: 'gift', id, guest: local.convidado!, gift: local.titulo, status: 'confirmed', date: local.data ?? new Date().toISOString() } : 'nada'); return }
    void buscarBilhete(id).then(r => { if (vivo) setE(!r.ok ? { erro: r.mensagem } : r.dado ?? 'nada') })
    return () => { vivo = false }
  }, [id, aberto, vez, bilhetes])

  if (e === 'lendo') return <p className="aviso-pagina" role="status">Buscando seu bilhete…</p>
  if (e !== 'nada' && 'erro' in e) return <div className="aviso-pagina"><p role="alert">{e.erro}</p><button type="button" className="link" onClick={() => setVez(v => v + 1)}>Tentar de novo</button></div>
  if (e === 'nada') return <Procurar tentou={Boolean(id)} />
  if (e.status === 'cancelled') return <div className="aviso-pagina"><h1>Este bilhete não vale mais.</h1><p>A {e.kind === 'gift' ? 'reserva' : 'contribuição'} foi cancelada. Se não foi você quem pediu, fale com Tayanne e Mikael.</p></div>
  if (e.kind === 'money' && e.status === 'pending') return (
    <div className="aviso-pagina">
      <h1>Seu bilhete está quase pronto.</h1>
      <p>{e.guest}, sua contribuição de {reais(e.amount_cents)} está registrada{e.informed ? ' e o casal já foi avisado do Pix' : ''}. O bilhete é liberado quando Tayanne ou Mikael confirmar o recebimento.</p>
      {!e.informed && <p>Se ainda não fez o Pix, a chave é <b>{pixChave}</b>.</p>}
      <div className="acoes"><button type="button" className="botao" onClick={() => setVez(v => v + 1)}>Verificar de novo</button></div>
    </div>
  )
  const b: DadosBilhete = e.kind === 'gift' ? { tipo: 'gift', id: e.id, convidado: e.guest, data: e.date, presentes: e.gifts?.map(g => comQtd(g.name, g.quantity)) ?? [e.gift] } : { tipo: 'money', id: e.id, convidado: e.guest, data: e.date, centavos: e.amount_cents }
  const pecas = e.kind === 'gift' ? (e.gifts?.map(g => g.name) ?? [e.gift]).slice(0, 4) : []
  return (
    <section className="pagina pagina-bilhete">
      <div className="pagina-bilhete-lado"><Bilhete titulo="h1" b={b} comLink={aberto === true} /></div>
      {b.tipo === 'gift' ? <div className={`bilhete-pecas${pecas.length > 1 ? ' varias' : ''}`}>{pecas.map(n => <Peca key={n} nome={n} cor={1} />)}</div> : <img src="/img/porquinho-salvia.webp" width={770} height={610} alt="" />}
    </section>
  )
}

function Procurar({ tentou }: { tentou: boolean }) {
  const { bilhetes } = useCasa()
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState(tentou ? 'Bilhete não encontrado. Confira o link.' : '')
  const ir = (e: FormEvent) => { e.preventDefault(); const m = texto.match(UUID); if (m) location.hash = `/bilhete/${m[0]}`; else setErro('Cole o link completo do bilhete.') }
  return (
    <div className="aviso-pagina">
      <h1>Encontre seu bilhete</h1>
      {bilhetes.length > 0 && <p className="seus-bilhetes">Neste aparelho: {bilhetes.map(b => <a key={b.id} className="link" href={`#/bilhete/${b.id}`}>{b.titulo}</a>)}</p>}
      <form onSubmit={ir} className="formulario" noValidate>
        <label className="campo">Link do bilhete<input value={texto} onChange={e => { setTexto(e.target.value); setErro('') }} /></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="botao">Abrir bilhete</button>
      </form>
    </div>
  )
}
