import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Heart, Search, X, RefreshCw } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

type Gift = { id:string; name:string; description:string|null; quantity_total:number; quantity_reserved:number; is_active:boolean; category: { name:string } | null }
type Ticket = { guest:string; gift:string; reservationId:string }

export default function App() {
  const [gifts,setGifts] = useState<Gift[]>([])
  const [filter,setFilter] = useState('Todos')
  const [search,setSearch] = useState('')
  const [selected,setSelected] = useState<Gift|null>(null)
  const [guest,setGuest] = useState('')
  const [ticket,setTicket] = useState<Ticket|null>(null)
  const [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')

  async function loadGifts() {
    const client = supabase
    if (!client) { setLoading(false); return }
    const { data, error: loadError } = await client.from('gifts')
      .select('id,name,description,quantity_total,quantity_reserved,is_active,category:gift_categories(name)')
      .eq('is_active',true).order('name')
    if (loadError) setError('Não foi possível carregar os presentes. Confira se a migração BUILD 002 já foi aplicada.')
    else { setGifts((data ?? []) as unknown as Gift[]); setError('') }
    setLoading(false)
  }

  useEffect(() => {
    const client = supabase
    void loadGifts()
    if (!client) return
    const channel = client.channel('public-gifts-live')
      .on('postgres_changes',{event:'*',schema:'public',table:'gifts'},()=>{ void loadGifts() })
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [])

  const categories = useMemo(()=>['Todos',...Array.from(new Set(gifts.map(g=>g.category?.name).filter((x):x is string=>Boolean(x))))],[gifts])
  const visible = gifts.filter(g=>(filter==='Todos'||g.category?.name===filter)&&g.name.toLowerCase().includes(search.toLowerCase()))
  const availableTotal = gifts.reduce((sum,g)=>sum+g.quantity_total-g.quantity_reserved,0)

  async function reserve() {
    const client = supabase
    if (!client || !selected || guest.trim().length<2) return
    setSaving(true); setError(''); setNotice('')
    const { data, error: reserveError } = await client.rpc('reserve_gift',{p_gift_id:selected.id,p_guest_name:guest.trim(),p_quantity:1})
    setSaving(false)
    if (reserveError) { setError(reserveError.message.includes('unidades') ? 'Esse presente acabou de ser reservado por outra pessoa. Atualizamos a lista.' : reserveError.message); await loadGifts(); return }
    setTicket({guest:guest.trim(),gift:selected.name,reservationId:String(data)})
    setSelected(null); setGuest('')
    setNotice('Reserva confirmada! Seu bilhete está pronto.')
    await loadGifts()
  }

  return <main>
    <nav><a className="brand" href="#"><span className="monogram">T<span>&</span>M</span> TAYANNE & MIKAEL</a><a href="#presentes">Lista de presentes <ArrowRight size={15}/></a></nav>
    <header className="hero"><div><small className="eyebrow">UM NOVO CAPÍTULO, UM LAR PARA CHAMAR DE NOSSO</small><h1>Nosso novo lar,<br/><em>novas histórias.</em></h1><p>Cada detalhe ganha significado quando compartilhado com pessoas especiais. Queremos celebrar esse começo ao lado de quem faz parte da nossa história.</p><a className="cta" href="#presentes">Escolher um presente <ArrowRight size={16}/></a><div className="details"><span><small>DATA</small>15 janeiro 2027</span><span><small>LOCAL</small>Condomínio Ferrazzi · São Luís/MA</span></div></div><div className="art"><div className="sun"/><div className="vase">✳</div><i>um cantinho feito de afeto</i></div></header>
    <section className="note"><Heart size={17}/><p>Cada pessoa foi escolhida a dedo para fazer parte da construção do nosso cantinho. Será uma alegria celebrar esse momento com você!</p><small>Com carinho, Tayanne & Mikael</small></section>
    <section id="presentes" className="catalog"><div className="heading"><div><small className="eyebrow">COMO VOCÊ PODE PARTICIPAR</small><h2>Lista de <em>presentes</em></h2><p>Escolha um mimo para fazer parte do nosso novo lar.</p></div><strong>{availableTotal}<small>unidades disponíveis</small></strong></div>
    <div className="filters"><label><Search size={16}/><input placeholder="Buscar presente..." value={search} onChange={e=>setSearch(e.target.value)}/></label><div>{categories.map(c=><button className={filter===c?'active':''} key={c} onClick={()=>setFilter(c)}>{c}</button>)}</div></div>
    {!isSupabaseConfigured&&<div className="status">A conexão com o catálogo está aguardando as variáveis do Supabase no Cloudflare Pages.</div>}
    {loading&&<div className="status"><RefreshCw size={15}/> Carregando presentes…</div>}
    {!loading&&isSupabaseConfigured&&gifts.length===0&&!error&&<div className="status">O catálogo ainda está vazio. Aplique as migrações e os dados iniciais da BUILD 002.</div>}
    {error&&<div className="status error">{error}</div>}{notice&&<div className="status">{notice}</div>}
    <div className="grid">{visible.map((g,i)=>{const left=g.quantity_total-g.quantity_reserved;return <article key={g.id}><div className="visual"><span>{['✳','◌','♨','▤','▦','◉','⌁','◯'][i%8]}</span><small>{g.category?.name??'Casa'}</small></div><section><h3>{g.name}</h3><p>{g.description??'Um presente para nosso novo lar.'}</p><div className="gift-action"><small className={left?'stock':'sold'}>{left?g.quantity_total>1?left+' de '+g.quantity_total+' disponíveis':'Disponível':'Já escolhido ♡'}</small><button disabled={left<1} onClick={()=>setSelected(g)}>{left?'Escolher':'Esgotado'} <ArrowRight size={14}/></button></div></section></article>})}</div>
    {!loading&&visible.length===0&&gifts.length>0&&<div className="status">Nenhum presente encontrado nessa busca.</div>}
    </section>
    <footer><div className="monogram">T<span>&</span>M</div><p>Um lar se constrói com amor — e com pessoas especiais.</p><small>TAYANNE & MIKAEL · 15.01.2027</small></footer>
    {selected&&<div className="overlay" onClick={()=>!saving&&setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)} disabled={saving}><X/></button><small className="eyebrow">UMA ESCOLHA CHEIA DE CARINHO</small><h2>{selected.name}</h2><p>{selected.description??'Informe seu nome para reservar este presente.'}</p><label className="field-label">Seu nome</label><input value={guest} onChange={e=>setGuest(e.target.value)} placeholder="Como podemos te chamar?"/>{error&&<div className="inline-error">{error}</div>}<button className="cta full" disabled={saving||guest.trim().length<2} onClick={()=>void reserve()}>{saving?'Confirmando…':'Confirmar presente'} <ArrowRight size={15}/></button><small className="disclaimer">A reserva é confirmada pelo banco de dados e a disponibilidade é atualizada para todos.</small></div></div>}
    {ticket&&<div className="overlay" onClick={()=>setTicket(null)}><div className="modal ticket" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setTicket(null)}><X/></button><Heart/><small className="eyebrow">UM PRESENTE, UM GESTO DE AFETO</small><h2>Combinado,<br/><em>{ticket.guest}!</em></h2><p>Você escolheu presentear Tayanne & Mikael com:</p><h3>{ticket.gift}</h3><p>Chá de Casa Nova · 15 de janeiro de 2027</p><small className="receipt">Comprovante {ticket.reservationId.slice(0,8).toUpperCase()}</small><button className="cta full" onClick={()=>window.print()}>Imprimir / salvar bilhete</button></div></div>}
  </main>
}