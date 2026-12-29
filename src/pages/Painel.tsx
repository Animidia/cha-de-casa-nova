import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { CATEGORIAS } from '../components/CartaoMensagem'
import { TEXTOS } from '../config/site'
import { semMigracao } from '../lib/api'
import { centavosDe, codigo, linkDe, reais } from '../lib/formato'
import { AMBIENTES, normalizar } from '../lib/presentes'
import { supabase } from '../lib/supabase'
import '../styles/painel.css'

/** A tela só organiza: quem permite ou nega cada ação é o banco (RLS e funções). */
type Aba = 'presentes' | 'reservas' | 'cofrinho' | 'mural' | 'ajustes'
const ABAS: [Aba, string][] = [['presentes', 'Presentes'], ['reservas', 'Reservas'], ['cofrinho', 'Cofrinho'], ['mural', 'Mural'], ['ajustes', 'Configurações']]
const quando = (d: string | null) => d ? new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Fortaleza', dateStyle: 'short', timeStyle: 'short' }) : ''
const db = supabase!
const motivo = (e: { code?: string; message: string }) => e.code === 'P0001' ? e.message : e.code === '23514' ? 'Valor fora do permitido. A quantidade não pode ser menor que o total já reservado.' : e.code === '42501' ? 'Sua conta não tem permissão para isso.' : 'Não foi possível salvar. Confira a internet e tente de novo.'

export default function Painel() {
  const [acesso, setAcesso] = useState<'lendo' | 'fora' | 'negado' | 'sem-migracao' | 'ok'>('lendo')
  const [aba, setAba] = useState<Aba>('presentes')
  const conferir = useCallback(async () => {
    if (!supabase) { setAcesso('sem-migracao'); return }
    const { data } = await db.auth.getSession()
    if (!data.session) { setAcesso('fora'); return }
    const r = await db.rpc('is_admin')
    setAcesso(r.error ? semMigracao(r.error) ? 'sem-migracao' : 'negado' : r.data === true ? 'ok' : 'negado')
  }, [])
  useEffect(() => { void conferir() }, [conferir])
  const sair = async () => { await db.auth.signOut(); setAcesso('fora') }

  return (
    <main className="painel">
      <header><a href="#/inicio" className="marca">T&thinsp;&amp;&thinsp;M</a><h1>Painel</h1>{(acesso === 'ok' || acesso === 'negado') && <button type="button" className="link" onClick={() => void sair()}>Sair</button>}</header>
      {acesso === 'lendo' && <p role="status">Conferindo acesso…</p>}
      {acesso === 'fora' && <Entrar aoEntrar={conferir} />}
      {acesso === 'negado' && <p role="alert">Esta conta não administra o site. Saia e entre com a conta do casal.</p>}
      {acesso === 'sem-migracao' && <p role="alert">O painel depende da migração 202612280003 no Supabase. O passo a passo está no README do projeto.</p>}
      {acesso === 'ok' && <>
        <nav aria-label="Seções do painel">{ABAS.map(([a, t]) => <button key={a} type="button" aria-pressed={aba === a} onClick={() => setAba(a)}>{t}</button>)}</nav>
        {aba === 'presentes' ? <AbaPresentes /> : aba === 'reservas' ? <AbaReservas /> : aba === 'cofrinho' ? <AbaCofrinho /> : aba === 'mural' ? <AbaMural /> : <AbaAjustes />}
      </>}
    </main>
  )
}

function Entrar({ aoEntrar }: { aoEntrar: () => Promise<void> }) {
  const [erro, setErro] = useState('')
  const [indo, setIndo] = useState(false)
  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget); setIndo(true); setErro('')
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('senha')) })
    setIndo(false)
    if (error) setErro(error.status === 400 ? 'E-mail ou senha incorretos.' : 'Não foi possível entrar agora. Tente de novo.')
    else await aoEntrar()
  }
  return (
    <form className="formulario entrar" onSubmit={entrar}>
      <p>Área de Tayanne e Mikael.</p>
      <label className="campo">E-mail<input name="email" type="email" autoComplete="username" required /></label>
      <label className="campo">Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="botao" disabled={indo}>{indo ? 'Entrando…' : 'Entrar'}</button>
    </form>
  )
}

/** Lê uma consulta, guarda erro e permite recarregar. */
function useLista<T>(ler: () => PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const [lista, setLista] = useState<T[] | null>(null)
  const [erro, setErro] = useState('')
  const recarregar = useCallback(async () => {
    const { data, error } = await ler()
    if (error) setErro('Não foi possível carregar.'); else { setErro(''); setLista(data as T[]) }
  }, []) // eslint-disable-line
  useEffect(() => { void recarregar() }, [recarregar])
  return { lista, erro, setErro, recarregar }
}
const Aviso = ({ erro, lista, vazio }: { erro: string; lista: unknown[] | null; vazio: string }) =>
  erro ? <p className="erro" role="alert">{erro}</p> : !lista ? <p role="status">Carregando…</p> : lista.length ? null : <p>{vazio}</p>
const Tabela = ({ colunas, children }: { colunas: string[]; children: ReactNode }) =>
  <div className="tabela" tabIndex={0} role="region" aria-label="Lista"><table><thead><tr>{colunas.map(c => <th key={c} scope="col">{c || <span className="so-leitor">Ações</span>}</th>)}</tr></thead><tbody>{children}</tbody></table></div>

type Item = { id: string; name: string; description: string | null; category_id: string | null; room: string | null; quantity_total: number; quantity_reserved: number; price_cents: number | null; is_active: boolean }
function AbaPresentes() {
  const { lista, erro, recarregar } = useLista<Item>(() => db.from('gifts').select('id,name,description,category_id,room,quantity_total,quantity_reserved,price_cents,is_active').order('name'))
  const cats = useLista<{ id: string; name: string }>(() => db.from('gift_categories').select('id,name').order('sort_order'))
  const [editando, setEditando] = useState<Item | 'novo' | null>(null)
  const [busca, setBusca] = useState('')
  const [falha, setFalha] = useState('')
  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget), t = (k: string) => String(f.get(k) ?? '').trim()
    const preco = t('preco') ? centavosDe(t('preco')) : null
    if (t('nome').length < 2) { setFalha('Informe o nome.'); return }
    if (t('preco') && !preco) { setFalha('Escreva o preço como 150 ou 150,90.'); return }
    const dados = { name: t('nome'), description: t('descricao') || null, category_id: t('categoria') || null, room: t('ambiente') || null, quantity_total: Number(t('quantidade')), price_cents: preco, is_active: f.get('ativo') === 'on' }
    const { error } = editando === 'novo' ? await db.from('gifts').insert(dados) : await db.from('gifts').update({ ...dados, updated_at: new Date().toISOString() }).eq('id', (editando as Item).id)
    if (error) { setFalha(motivo(error)); return }
    setFalha(''); setEditando(null); void recarregar()
  }
  if (editando) {
    const g = editando === 'novo' ? null : editando
    return (
      <form className="formulario editor" onSubmit={salvar}>
        <h2>{g ? g.name : 'Novo presente'}</h2>
        <label className="campo">Nome<input name="nome" defaultValue={g?.name} maxLength={120} required /></label>
        <label className="campo">Descrição<input name="descricao" defaultValue={g?.description ?? ''} maxLength={300} /></label>
        <label className="campo">Categoria<select name="categoria" defaultValue={g?.category_id ?? ''}><option value="">Sem categoria</option>{cats.lista?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="campo">Ambiente<select name="ambiente" defaultValue={g?.room ?? ''}><option value="">Sem ambiente</option>{Object.entries(AMBIENTES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="campo">Quantidade total<input name="quantidade" type="number" min={Math.max(1, g?.quantity_reserved ?? 1)} max={999} defaultValue={g?.quantity_total ?? 1} required /></label>
        {g && g.quantity_reserved > 0 && <p className="miudo">{g.quantity_reserved} já reservada(s). Para liberar, cancele a reserva na aba Reservas.</p>}
        <label className="campo">Preço de referência em R$ (opcional)<input name="preco" inputMode="decimal" defaultValue={g?.price_cents ? (g.price_cents / 100).toFixed(2).replace('.', ',') : ''} /></label>
        <label className="marcar"><input name="ativo" type="checkbox" defaultChecked={g?.is_active ?? true} /> Mostrar no site</label>
        {falha && <p className="erro" role="alert">{falha}</p>}
        <div className="acoes"><button className="botao">Salvar presente</button><button type="button" className="link" onClick={() => { setEditando(null); setFalha('') }}>Cancelar</button></div>
      </form>
    )
  }
  const v = lista?.filter(g => normalizar(g.name).includes(normalizar(busca)))
  return <section>
    <div className="barra"><label className="campo">Buscar<input type="search" value={busca} onChange={e => setBusca(e.target.value)} /></label><button type="button" className="botao" onClick={() => setEditando('novo')}>Cadastrar presente</button></div>
    <Aviso erro={erro} lista={lista} vazio="Nenhum presente cadastrado." />
    {v && v.length > 0 && <Tabela colunas={['Presente', 'Ambiente', 'Reservados', 'Preço', 'No site', '']}>
      {v.map(g => <tr key={g.id} className={g.is_active ? '' : 'apagado'}><th scope="row">{g.name}</th><td>{AMBIENTES[g.room as keyof typeof AMBIENTES] ?? ''}</td><td>{g.quantity_reserved} de {g.quantity_total}</td><td>{g.price_cents ? reais(g.price_cents) : ''}</td><td>{g.is_active ? 'Sim' : 'Não'}</td>
        <td><button type="button" className="link" onClick={() => setEditando(g)} aria-label={`Editar ${g.name}`}>Editar</button></td></tr>)}
    </Tabela>}
  </section>
}

type LinhaReserva = { id: string; guest_name: string; quantity: number; status: string; created_at: string; gift: { name: string } | null }
/** Filtro de período em comum: datas no fuso de São Luís. */
const noPeriodo = (iso: string, de: string, ate: string) => { const d = new Date(new Date(iso).getTime() - 3 * 3600e3).toISOString().slice(0, 10); return (!de || d >= de) && (!ate || d <= ate) }
function Periodo({ de, ate, setDe, setAte }: { de: string; ate: string; setDe: (v: string) => void; setAte: (v: string) => void }) {
  return <><label className="campo">De<input type="date" value={de} onChange={e => setDe(e.target.value)} /></label><label className="campo">Até<input type="date" value={ate} onChange={e => setAte(e.target.value)} /></label></>
}
function AbaReservas() {
  const { lista, erro, setErro, recarregar } = useLista<LinhaReserva>(() => db.from('reservations').select('id,guest_name,quantity,status,created_at,gift:gifts(name)').order('created_at', { ascending: false }).limit(1000))
  const [busca, setBusca] = useState(''), [produto, setProduto] = useState(''), [status, setStatus] = useState(''), [de, setDe] = useState(''), [ate, setAte] = useState('')
  const produtos = [...new Set(lista?.map(r => r.gift?.name ?? '') ?? [])].sort()
  const v = lista?.filter(r => normalizar(r.guest_name).includes(normalizar(busca)) && (!produto || r.gift?.name === produto) && (!status || r.status === status) && noPeriodo(r.created_at, de, ate))
  async function cancelar(r: LinhaReserva) {
    if (!confirm(`Cancelar a reserva de ${r.guest_name} (${r.gift?.name})? O presente volta a ficar disponível.`)) return
    const { error } = await db.rpc('admin_cancel_reservation', { p_id: r.id })
    if (error) setErro(motivo(error)); else void recarregar()
  }
  return <section>
    <div className="barra">
      <label className="campo">Convidado<input type="search" value={busca} onChange={e => setBusca(e.target.value)} /></label>
      <label className="campo">Presente<select value={produto} onChange={e => setProduto(e.target.value)}><option value="">Todos</option>{produtos.map(p => <option key={p}>{p}</option>)}</select></label>
      <label className="campo">Status<select value={status} onChange={e => setStatus(e.target.value)}><option value="">Todos</option><option value="confirmed">Confirmada</option><option value="cancelled">Cancelada</option></select></label>
      <Periodo {...{ de, ate, setDe, setAte }} />
    </div>
    <Aviso erro={erro} lista={lista} vazio="Nenhuma reserva ainda." />
    {v && lista!.length > 0 && <p>{v.length} de {lista!.length} reservas</p>}
    {v && v.length > 0 && <Tabela colunas={['Convidado', 'Presente', 'Qtd.', 'Quando', 'Código', 'Status', '']}>
      {v.map(r => <tr key={r.id} className={r.status === 'cancelled' ? 'apagado' : ''}><th scope="row">{r.guest_name}</th><td>{r.gift?.name}</td><td>{r.quantity}</td><td>{quando(r.created_at)}</td><td><a href={linkDe(`bilhete/${r.id}`)}>{codigo(r.id)}</a></td><td>{r.status === 'confirmed' ? 'Confirmada' : 'Cancelada'}</td>
        <td>{r.status === 'confirmed' && <button type="button" className="link" onClick={() => void cancelar(r)} aria-label={`Cancelar reserva de ${r.guest_name}`}>Cancelar</button>}</td></tr>)}
    </Tabela>}
  </section>
}

type Contribuicao = { id: string; guest_name: string; amount_cents: number; message: string | null; status: 'pending' | 'confirmed' | 'cancelled'; created_at: string; informed_at: string | null; confirmed_at: string | null }
function AbaCofrinho() {
  const { lista, erro, setErro, recarregar } = useLista<Contribuicao>(() => db.from('financial_contributions').select('id,guest_name,amount_cents,message,status,created_at,informed_at,confirmed_at').order('created_at', { ascending: false }).limit(1000))
  const [status, setStatus] = useState(''), [de, setDe] = useState(''), [ate, setAte] = useState('')
  const periodo = lista?.filter(c => noPeriodo(c.created_at, de, ate)), v = periodo?.filter(c => !status || c.status === status)
  const soma = (s: string) => periodo?.filter(c => c.status === s).reduce((t, c) => t + c.amount_cents, 0) ?? 0
  async function mudar(c: Contribuicao, novo: Contribuicao['status']) {
    let centavos: number | null = null
    if (novo === 'confirmed') {
      const t = prompt(`Confirme só depois de ver o Pix de ${c.guest_name} no extrato.\nValor recebido em R$:`, (c.amount_cents / 100).toFixed(2).replace('.', ','))
      if (t === null) return
      centavos = centavosDe(t); if (!centavos) { setErro('Valor inválido. Nada foi confirmado.'); return }
    } else if (!confirm(novo === 'cancelled' ? `Cancelar a contribuição de ${c.guest_name}?` : `Voltar a contribuição de ${c.guest_name} para pendente? Ela deixa de contar no cofrinho.`)) return
    const { error } = await db.rpc('admin_review_contribution', { p_id: c.id, p_status: novo, p_amount_cents: centavos })
    if (error) setErro(motivo(error)); else void recarregar()
  }
  return <section>
    <dl className="totais"><div><dt>Confirmado</dt><dd>{reais(soma('confirmed'))}</dd></div><div><dt>Aguardando conferência</dt><dd>{reais(soma('pending'))}</dd></div></dl>
    <div className="barra"><label className="campo">Status<select value={status} onChange={e => setStatus(e.target.value)}><option value="">Todos</option><option value="pending">Pendente</option><option value="confirmed">Confirmada</option><option value="cancelled">Cancelada</option></select></label><Periodo {...{ de, ate, setDe, setAte }} /></div>
    <Aviso erro={erro} lista={lista} vazio="Nenhuma contribuição ainda." />
    {v && v.length > 0 && <Tabela colunas={['Convidado', 'Valor', 'Registro', 'Situação', 'Recado', '']}>
      {v.map(c => <tr key={c.id} className={c.status === 'cancelled' ? 'apagado' : ''}><th scope="row">{c.guest_name}</th><td>{reais(c.amount_cents)}</td><td>{quando(c.created_at)}</td>
        <td>{c.status === 'confirmed' ? `Confirmada em ${quando(c.confirmed_at)}` : c.status === 'cancelled' ? 'Cancelada' : c.informed_at ? <b>Convidado avisou que pagou</b> : 'Pendente'}</td><td className="longo">{c.message}</td>
        <td className="botoes">{c.status === 'pending' && <button type="button" className="link" onClick={() => void mudar(c, 'confirmed')} aria-label={`Confirmar recebimento de ${c.guest_name}`}>Confirmar recebimento</button>}
          {c.status !== 'cancelled' ? c.status === 'pending' && <button type="button" className="link" onClick={() => void mudar(c, 'cancelled')} aria-label={`Cancelar contribuição de ${c.guest_name}`}>Cancelar</button> : null}
          {c.status !== 'pending' && <button type="button" className="link" onClick={() => void mudar(c, 'pending')} aria-label={`Voltar contribuição de ${c.guest_name} para pendente`}>Voltar para pendente</button>}</td></tr>)}
    </Tabela>}
  </section>
}

type Recado = { id: string; guest_name: string; relationship: string | null; message: string; memory_story: string | null; category: string | null; status: 'pending' | 'approved' | 'hidden'; is_featured: boolean; created_at: string }
function AbaMural() {
  const { lista, erro, setErro, recarregar } = useLista<Recado>(() => db.from('guest_messages').select('id,guest_name,relationship,message,memory_story,category,status,is_featured,created_at').order('created_at', { ascending: false }).limit(1000))
  const [status, setStatus] = useState('pending'), [cat, setCat] = useState('')
  const v = lista?.filter(m => (!status || m.status === status) && (!cat || m.category === cat))
  async function mudar(m: Recado, d: Partial<Pick<Recado, 'status' | 'is_featured'>>) { const { error } = await db.from('guest_messages').update(d).eq('id', m.id); if (error) setErro(motivo(error)); else void recarregar() }
  async function remover(m: Recado) { if (!confirm(`Remover para sempre a mensagem de ${m.guest_name}? Para só tirar do mural, use Ocultar.`)) return; const { error } = await db.from('guest_messages').delete().eq('id', m.id); if (error) setErro(motivo(error)); else void recarregar() }
  return <section>
    <div className="barra">
      <label className="campo">Situação<select value={status} onChange={e => setStatus(e.target.value)}><option value="pending">Aguardando revisão</option><option value="approved">No mural</option><option value="hidden">Ocultas</option><option value="">Todas</option></select></label>
      <label className="campo">Categoria<select value={cat} onChange={e => setCat(e.target.value)}><option value="">Todas</option>{Object.entries(CATEGORIAS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
    </div>
    <Aviso erro={erro} lista={v ?? null} vazio="Nenhuma mensagem nesta situação." />
    <ul className="recados">{v?.map(m => <li key={m.id}>
      <p><b>{m.guest_name}</b>{m.relationship && `, ${m.relationship}`}<br /><small>{quando(m.created_at)}{m.category && `, ${CATEGORIAS[m.category].toLowerCase()}`}{m.is_featured && ', em destaque'}</small></p>
      <p className="recado-texto">{m.message}</p>{m.memory_story && <p className="recado-texto">{m.memory_story}</p>}
      <div className="acoes">
        {m.status !== 'approved' && <button type="button" className="link" onClick={() => void mudar(m, { status: 'approved' })}>Aprovar</button>}
        {m.status === 'approved' && <button type="button" className="link" onClick={() => void mudar(m, { is_featured: !m.is_featured })}>{m.is_featured ? 'Tirar destaque' : 'Destacar'}</button>}
        {m.status !== 'hidden' && <button type="button" className="link" onClick={() => void mudar(m, { status: 'hidden' })}>Ocultar</button>}
        <button type="button" className="link" onClick={() => void remover(m)}>Remover</button>
      </div></li>)}</ul>
  </section>
}

type Ajustes = { pix_holder: string; pix_bank: string; pix_key: string; show_total: boolean; event_at: string; event_place: string; event_city: string; map_url: string | null; texts: Record<string, string>; decor: { luz?: string; marcadores?: boolean }; piggy_full_cents: number }
const NOMES: Record<keyof typeof TEXTOS, string> = { frase: 'Frase de abertura', historia: 'Nossa história', presentes: 'Texto dos presentes', cofrinho: 'Texto do cofrinho', mural: 'Texto do mural', encerramento: 'Frase de encerramento' }
function AbaAjustes() {
  const { lista, erro } = useLista<Ajustes>(() => db.from('site_settings').select('pix_holder,pix_bank,pix_key,show_total,event_at,event_place,event_city,map_url,texts,decor,piggy_full_cents'))
  const [aviso, setAviso] = useState(''), [falha, setFalha] = useState('')
  const s = lista?.[0]
  if (!s) return <Aviso erro={erro} lista={lista} vazio="Configurações não encontradas." />
  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget), t = (k: string) => String(f.get(k) ?? '').trim()
    const cheio = centavosDe(t('cheio')); setAviso(''); setFalha('')
    if (!cheio) { setFalha('Escreva o valor do cofrinho cheio como 3000.'); return }
    if (t('mapa') && !t('mapa').startsWith('https://')) { setFalha('O link do mapa precisa começar com https://.'); return }
    if (t('chave') !== s!.pix_key && !confirm(`Trocar a chave Pix para ${t('chave')}? Os convidados passarão a transferir para ela.`)) return
    const { error } = await db.from('site_settings').update({
      pix_holder: t('titular'), pix_bank: t('banco'), pix_key: t('chave'), show_total: f.get('total') === 'on', event_at: `${t('data')}:00-03:00`, event_place: t('local'), event_city: t('cidade'), map_url: t('mapa') || null,
      texts: Object.fromEntries(Object.keys(TEXTOS).map(k => [k, t(k)]).filter(([k, x]) => x && x !== TEXTOS[k as keyof typeof TEXTOS])),
      decor: { luz: t('luz'), marcadores: f.get('marcadores') === 'on' }, piggy_full_cents: cheio, updated_at: new Date().toISOString(),
    }).eq('id', true)
    if (error) setFalha(motivo(error)); else { s!.pix_key = t('chave'); setAviso('Configurações salvas.') }
  }
  return (
    <form className="formulario ajustes" onSubmit={salvar}>
      <fieldset><legend>Pix</legend>
        <label className="campo">Titular<input name="titular" defaultValue={s.pix_holder} required /></label><label className="campo">Banco<input name="banco" defaultValue={s.pix_bank} required /></label><label className="campo">Chave Pix<input name="chave" defaultValue={s.pix_key} required /></label></fieldset>
      <fieldset><legend>Cofrinho</legend>
        <label className="marcar"><input type="checkbox" name="total" defaultChecked={s.show_total} /> Mostrar o total arrecadado no site</label>
        <label className="campo">Porquinho no tamanho máximo com (R$)<input name="cheio" inputMode="decimal" defaultValue={String(s.piggy_full_cents / 100).replace('.', ',')} required /></label></fieldset>
      <fieldset><legend>Evento</legend>
        <label className="campo">Data e horário (São Luís)<input name="data" type="datetime-local" defaultValue={new Date(new Date(s.event_at).getTime() - 3 * 3600e3).toISOString().slice(0, 16)} required /></label>
        <label className="campo">Local<input name="local" defaultValue={s.event_place} required /></label><label className="campo">Cidade<input name="cidade" defaultValue={s.event_city} required /></label><label className="campo">Link do mapa (opcional)<input name="mapa" type="url" defaultValue={s.map_url ?? ''} /></label></fieldset>
      <fieldset><legend>Maquete</legend>
        <label className="campo">Luz<select name="luz" defaultValue={s.decor.luz ?? 'manha'}><option value="manha">Manhã</option><option value="tarde">Fim de tarde</option></select></label>
        <label className="marcar"><input type="checkbox" name="marcadores" defaultChecked={s.decor.marcadores !== false} /> Mostrar pontos sobre as peças</label></fieldset>
      <fieldset><legend>Textos</legend>{(Object.keys(TEXTOS) as (keyof typeof TEXTOS)[]).map(k => <label className="campo" key={k}>{NOMES[k]}<textarea name={k} rows={3} maxLength={600} defaultValue={s.texts[k] || TEXTOS[k]} /></label>)}</fieldset>
      {falha && <p className="erro" role="alert">{falha}</p>}
      <div className="acoes"><button className="botao">Salvar configurações</button><span role="status">{aviso}</span></div>
    </form>
  )
}
