/** O que fica guardado só no aparelho do convidado. Tudo aqui pode falhar sem quebrar o site. */
export type BilheteLocal = { id: string; tipo: 'gift' | 'money'; titulo: string; presenteId?: string; presenteIds?: string[]; convidado?: string; data?: string }
const CHAVE = 'cha-tm-bilhetes-2', ANTIGA = 'cha-tm-bilhetes'

function ler<T>(k: string, padrao: T): T { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? padrao } catch { return padrao } }
function gravar(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* navegação privada */ } }

export function lerBilhetes(): BilheteLocal[] {
  const novos = ler<BilheteLocal[]>(CHAVE, [])
  const antigos = ler<{ reservaId: string; presente: string; presenteId: string; convidado: string }[]>(ANTIGA, [])
    .map(a => ({ id: a.reservaId, tipo: 'gift' as const, titulo: a.presente, presenteId: a.presenteId, convidado: a.convidado }))
  return [...antigos.filter(a => !novos.some(n => n.id === a.id)), ...novos]
}
export function guardarBilhete(b: BilheteLocal): BilheteLocal[] {
  const lista = [...lerBilhetes().filter(x => x.id !== b.id), b]; gravar(CHAVE, lista); return lista
}
/** Minha lista: quantidade escolhida de cada presente, por identificador. */
export const lerLista = () => ler<Record<string, number>>('cha-tm-lista', {})
export const gravarLista = (l: Record<string, number>) => gravar('cha-tm-lista', l)
export function visitante(): string {
  const v = ler<string>('cha-tm-visitante', ''); if (v) return v
  const n = crypto.randomUUID(); gravar('cha-tm-visitante', n); return n
}
export const lerCurtidas = () => ler<string[]>('cha-tm-curtidas', [])
export const gravarCurtidas = (l: string[]) => gravar('cha-tm-curtidas', l)
