import maquete from '../config/maquete.json'

export const AMBIENTES = { sala: 'Sala de estar', cozinha: 'Cozinha', jantar: 'Sala de jantar', quarto: 'Quarto', banheiro: 'Banheiro', lavanderia: 'Lavanderia' } as const
export type Ambiente = keyof typeof AMBIENTES

export type Presente = {
  id: string
  nome: string
  descricao: string | null
  total: number
  reservado: number
  categoria: string
  ambiente: Ambiente | null
  centavos: number | null
  ordem: number
}
export type Linha = {
  room?: string | null; price_cents?: number | null
  id: string; name: string; description: string | null
  quantity_total: number; quantity_reserved: number
  category: { name: string; sort_order: number } | null
}

/** Nome exibido no site para cada categoria gravada no banco (o banco não muda). */
const CATEGORIAS: Record<string, string> = {
  'Mesa posta': 'Mesa', 'Quarto & banho': 'Quarto e banho', 'Organização': 'Organização e limpeza',
}

/** Liga o começo do nome do presente à peça da maquete. Do mais específico ao mais geral. */
const PECAS: [string, string][] = [
  ['tv', 'televisao'], ['televis', 'televisao'], ['cuscuzeira', 'cuscuzeira'], ['concha', 'conchas'], ['espatula', 'espatulas'], ['toalha', 'toalha'],
  ['airfryer', 'airfryer'], ['liquidificador', 'liquidificador'], ['chaleira', 'chaleira'], ['sanduicheira', 'sanduicheira'],
  ['micro', 'micro-ondas'], ['bebedouro', 'bebedouro'], ['panela de pressao', 'panela-de-pressao'], ['panela', 'panela'],
  ['utensilio', 'utensilios'], ['tabua', 'tabua'], ['pote', 'potes'], ['prato', 'pratos'], ['talher', 'talheres'],
  ['xicara', 'xicaras'], ['copo', 'copos'], ['jarra', 'jarra'], ['garrafa', 'garrafa-termica'], ['escorredor', 'escorredor'],
  ['roupa de cama', 'roupa-de-cama'], ['lencol', 'lencol'], ['fronha', 'fronha'], ['travesseiro', 'travesseiro'],
  ['almofada', 'almofadas'], ['tapete', 'tapete'], ['ventilador', 'ventilador'], ['vassoura', 'vassoura'], ['rodo', 'rodo'],
  ['balde', 'balde'], ['pano de prato', 'pano-de-prato'], ['lixeira', 'lixeira'], ['escova', 'escova-sanitaria'],
  ['varal', 'varal'], ['pregador', 'pregadores'], ['ferro', 'ferro'], ['cabide', 'cabides'],
]

export const normalizar = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export function pecaDe(nome: string): string | null {
  const n = normalizar(nome)
  return PECAS.find(([inicio]) => n.startsWith(inicio))?.[1] ?? null
}
export const imagemDe = (peca: string, cor: 'gesso' | 'salvia') => `/img/presentes/${peca}-${cor}.webp`

/** Ambiente de cada peça da maquete; o banco pode definir outro. */
const ONDE = maquete.pecas as Record<string, { ambiente: string }>

export function deLinha(l: Linha): Presente {
  const categoria = l.category?.name ?? 'Outros'
  return {
    id: l.id, nome: l.name, descricao: l.description, total: l.quantity_total, reservado: l.quantity_reserved,
    categoria: CATEGORIAS[categoria] ?? categoria,
    ambiente: (l.room ?? ONDE[pecaDe(l.name) ?? '']?.ambiente ?? null) as Ambiente | null, centavos: l.price_cents ?? null, ordem: l.category?.sort_order ?? 99,
  }
}

export const restantes = (p: Presente) => Math.max(0, p.total - p.reservado)

export function textoDisponivel(p: Presente): string {
  const r = restantes(p)
  if (r === 0) return p.total > 1 ? 'Todos já escolhidos' : 'Já escolhido'
  return p.total > 1 ? `${r} de ${p.total} disponíveis` : '1 disponível'
}

export function filtrar(lista: Presente[], grupo: string | null, busca: string, por: 'categoria' | 'ambiente' = 'categoria'): Presente[] {
  const b = normalizar(busca)
  return lista.filter(p => (!grupo || p[por] === grupo) && (!b || normalizar(`${p.nome} ${p.categoria}`).includes(b)))
}

/** Quanto da cor sálvia a peça mostra: aos poucos quando há várias unidades, inteira só quando todas foram reservadas. */
export const corDe = (p: Presente) => restantes(p) === 0 ? 1 : p.reservado === 0 ? 0 : .15 + .4 * p.reservado / p.total
