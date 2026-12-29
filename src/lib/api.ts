import { definirSite, PADRAO, TEXTOS } from '../config/site'
import { supabase } from './supabase'
import { gerarId } from './local'

export type Resposta<T> = { ok: true; dado: T } | { ok: false; mensagem: string; semRede?: boolean }
type ErroBanco = { code?: string; message: string }

/** A função ou tabela ainda não existe: a migração 003 não foi aplicada. */
export const semMigracao = (e: ErroBanco | null) => ['PGRST202', 'PGRST204', 'PGRST205', '42P01', '42703', '42883'].includes(e?.code ?? '')

function falha(e: ErroBanco): { ok: false; mensagem: string; semRede?: boolean } {
  if (e.code === 'P0001') return { ok: false, mensagem: e.message }
  if (semMigracao(e)) return { ok: false, mensagem: 'Este espaço ainda não está aberto. Volte em breve.' }
  if (!e.code) return { ok: false, semRede: true, mensagem: 'A conexão caiu. Confira sua internet e tente de novo: nada será duplicado.' }
  return { ok: false, mensagem: 'Não foi possível concluir agora. Tente de novo em instantes.' }
}
const SEM_BANCO = { ok: false as const, mensagem: 'O site ainda não está conectado. Tente mais tarde.' }

async function rpc<T>(nome: string, args: Record<string, unknown>): Promise<Resposta<T>> {
  if (!supabase) return SEM_BANCO
  const { data, error } = await supabase.rpc(nome, args)
  return error ? falha(error) : { ok: true, dado: data as T }
}

/** Lê as configurações do casal. Devolve se as áreas novas (cofrinho, mural, bilhetes) já existem no banco. */
export async function carregarSite(): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.from('site_settings')
    .select('pix_holder,pix_bank,pix_key,show_total,event_at,event_place,event_city,map_url,texts,decor').maybeSingle()
  if (error) return !semMigracao(error)
  if (data) {
    const textos = { ...TEXTOS }
    for (const k of Object.keys(TEXTOS) as (keyof typeof TEXTOS)[]) if (typeof data.texts?.[k] === 'string' && data.texts[k].trim()) textos[k] = data.texts[k]
    const mudouLocal = data.event_place !== PADRAO.local
    definirSite({
      pixTitular: data.pix_holder, pixBanco: data.pix_bank, pixChave: data.pix_key, mostrarTotal: data.show_total,
      inicio: new Date(data.event_at), local: data.event_place, cidade: data.event_city,
      mapa: data.map_url?.startsWith('https://') ? data.map_url : mudouLocal
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${data.event_place}, ${data.event_city}`)}` : PADRAO.mapa,
      textos, luz: data.decor?.luz === 'tarde' ? 'tarde' : 'manha', marcadores: data.decor?.marcadores !== false,
    })
  }
  return true
}

export type ItemReserva = { id: string; nome: string; qtd: number }
export type Feito = { id: string; itens: ItemReserva[] }
type ResultadoReserva = { ok: true; feitos: Feito[] } | { ok: false; mensagem: string; semRede?: boolean; feitos: Feito[] }

/** Repete quando a resposta se perde no caminho. Só é usado em funções que reconhecem o mesmo pedido. */
async function insistir(nome: string, args: Record<string, unknown>) {
  let r = await supabase!.rpc(nome, args)
  for (const espera of [600, 1800]) {
    if (!r.error || r.error.code) break
    await new Promise(ok => setTimeout(ok, espera))
    r = await supabase!.rpc(nome, args)
  }
  return r
}

/**
 * Reserva um ou vários presentes de uma vez: ou todos, ou nenhum.
 * `pedido` identifica a confirmação, então repetir após queda de internet não duplica.
 */
export async function reservar(itens: ItemReserva[], convidado: string, pedido: string): Promise<ResultadoReserva> {
  if (!supabase) return { ...SEM_BANCO, feitos: [] }
  const { data, error } = await insistir('reserve_gifts', { p_items: itens.map(i => ({ gift_id: i.id, quantity: i.qtd })), p_guest_name: convidado, p_request_id: pedido })
  if (!error) return { ok: true, feitos: [{ id: String(data), itens }] }
  if (error.code === 'PGRST202') return umPorUm(itens, convidado, pedido)
  return { ...falha(error), feitos: [] }
}

/** Banco ainda sem a migração 004: reserva unidade por unidade, com um bilhete para cada. */
const pedidos = new Map<string, string>()
async function umPorUm(itens: ItemReserva[], convidado: string, pedido: string): Promise<ResultadoReserva> {
  const feitos: Feito[] = []
  for (const [n, item] of itens.flatMap(i => Array<ItemReserva>(i.qtd).fill({ ...i, qtd: 1 })).entries()) {
    const chave = `${pedido}:${n}`
    if (!pedidos.has(chave)) pedidos.set(chave, gerarId())
    const base = { p_gift_id: item.id, p_guest_name: convidado, p_quantity: 1 }
    let { data, error } = await insistir('reserve_gift', { ...base, p_request_id: pedidos.get(chave) })
    const antiga = error?.code === 'PGRST202'
    if (antiga) ({ data, error } = await supabase!.rpc('reserve_gift', base)) // banco ainda na versão 002
    if (error) {
      const f = error.code === 'P0001' && error.message.includes('unidades') ? { ok: false as const, mensagem: `Outra pessoa acabou de escolher: ${item.nome}. A lista já foi atualizada.` }
        : antiga && !error.code ? { ok: false as const, mensagem: `A conexão caiu, e a reserva de ${item.nome} pode ter sido registrada. Fale com Tayanne ou Mikael antes de tentar de novo.` } : falha(error)
      return { ...f, feitos }
    }
    feitos.push({ id: String(data), itens: [item] })
  }
  return { ok: true, feitos }
}

export type BilheteRemoto =
  | { kind: 'gift'; id: string; guest: string; gift: string; gifts?: { name: string; quantity: number }[]; status: 'confirmed' | 'cancelled'; date: string }
  | { kind: 'money'; id: string; guest: string; amount_cents: number; status: 'pending' | 'confirmed' | 'cancelled'; informed: boolean; date: string }
export const buscarBilhete = (id: string) => rpc<BilheteRemoto | null>('get_ticket', { p_id: id })

export const criarContribuicao = (nome: string, centavos: number, mensagem: string, pedido: string) =>
  rpc<string>('create_contribution', { p_guest_name: nome, p_amount_cents: centavos, p_message: mensagem || null, p_request_id: pedido })
export const avisarPix = (id: string) => rpc<null>('inform_pix', { p_id: id })

export type Porquinho = { growth: number; confirmed_count: number; total_cents: number | null }
export async function lerPorquinho(): Promise<Porquinho | null> {
  const r = await supabase?.from('piggy_state').select('growth,confirmed_count,total_cents').maybeSingle()
  return (r?.data as Porquinho | null) ?? null
}

export type Mensagem = {
  id: string; guest_name: string; relationship: string | null; message: string; memory_story: string | null
  category: string | null; is_featured: boolean; hearts: number; published_at: string
}
const COLUNAS = 'id,guest_name,relationship,message,memory_story,category,is_featured,hearts,published_at'
export async function lerMensagens(o: { pagina: number; porPagina: number; antigas?: boolean; categoria?: string | null }): Promise<Resposta<{ lista: Mensagem[]; total: number }>> {
  if (!supabase) return SEM_BANCO
  let q = supabase.from('guest_messages').select(COLUNAS, { count: 'exact' }).eq('status', 'approved')
  if (o.categoria) q = q.eq('category', o.categoria)
  const { data, error, count } = await q.order('is_featured', { ascending: false }).order('published_at', { ascending: Boolean(o.antigas) }).order('id')
    .range(o.pagina * o.porPagina, (o.pagina + 1) * o.porPagina - 1)
  return error ? falha(error) : { ok: true, dado: { lista: data as Mensagem[], total: count ?? 0 } }
}
export async function lerMensagem(id: string): Promise<Mensagem | null> {
  const r = await supabase?.from('guest_messages').select(COLUNAS).eq('status', 'approved').eq('id', id).maybeSingle()
  return (r?.data as Mensagem | null) ?? null
}
export const enviarMensagem = (m: { nome: string; mensagem: string; relacao: string; historia: string; categoria: string }, pedido: string) =>
  rpc<null>('send_message', { p_guest_name: m.nome, p_message: m.mensagem, p_relationship: m.relacao || null, p_story: m.historia || null, p_category: m.categoria || null, p_request_id: pedido })
export const curtir = (id: string, visitante: string) => rpc<number>('toggle_heart', { p_message_id: id, p_visitor_id: visitante })
