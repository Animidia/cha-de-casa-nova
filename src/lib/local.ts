/** O que fica guardado só no aparelho do convidado. Tudo aqui pode falhar sem quebrar o site. */
export type BilheteLocal = { id: string; tipo: 'gift' | 'money'; titulo: string; presenteId?: string; presenteIds?: string[]; convidado?: string; data?: string }
const CHAVE = 'cha-tm-bilhetes-2', ANTIGA = 'cha-tm-bilhetes'

/** Identificador compatível com Safari/iOS antigos, sem exigir randomUUID(). */
export function gerarId(): string {
  const c = globalThis.crypto
  if (c?.randomUUID) return c.randomUUID()
  if (c?.getRandomValues) {
    const bytes = new Uint8Array(16)
    c.getRandomValues(bytes)
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const h = [...bytes].map(x => x.toString(16).padStart(2, '0'))
    return `${h.slice(0, 4).join('')}-${h.slice(4, 6).join('')}-${h.slice(6, 8).join('')}-${h.slice(8, 10).join('')}-${h.slice(10).join('')}`
  }
  return `visitante-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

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
  const n = gerarId(); gravar('cha-tm-visitante', n); return n
}
export const lerCurtidas = () => ler<string[]>('cha-tm-curtidas', [])
export const gravarCurtidas = (l: string[]) => gravar('cha-tm-curtidas', l)
