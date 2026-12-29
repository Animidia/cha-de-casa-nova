export type Presente = {
  id: string
  nome: string
  descricao: string | null
  total: number
  reservado: number
  categoria: string
  ordem: number
}
type Linha = {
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

export function deLinha(l: Linha): Presente {
  const categoria = l.category?.name ?? 'Outros'
  return {
    id: l.id, nome: l.name, descricao: l.description, total: l.quantity_total, reservado: l.quantity_reserved,
    categoria: CATEGORIAS[categoria] ?? categoria, ordem: l.category?.sort_order ?? 99,
  }
}

export const restantes = (p: Presente) => Math.max(0, p.total - p.reservado)

export function textoDisponivel(p: Presente): string {
  const r = restantes(p)
  if (r === 0) return p.total > 1 ? 'Todos já escolhidos' : 'Já escolhido'
  return p.total > 1 ? `${r} de ${p.total} disponíveis` : '1 disponível'
}

export function filtrar(lista: Presente[], categoria: string | null, busca: string): Presente[] {
  const b = normalizar(busca)
  return lista.filter(p => (!categoria || p.categoria === categoria) && (!b || normalizar(`${p.nome} ${p.categoria}`).includes(b)))
}
