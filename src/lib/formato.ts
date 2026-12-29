export const reais = (centavos: number) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: centavos % 100 ? 2 : 0 }).replace(/\u00a0/g, ' ')

/** Lê "150", "150,50" ou "1.500,00" e devolve centavos; nulo se não for um valor. */
export function centavosDe(texto: string): number | null {
  const t = texto.replace(/[R$\s]/g, '')
  if (!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(t)) return null
  const limpo = /^\d{1,3}(\.\d{3})+/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(',', '.')
  return Math.round(Number(limpo) * 100)
}
export const dataCurta = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Fortaleza', day: 'numeric', month: 'long', year: 'numeric' })
export const codigo = (id: string) => id.slice(0, 8).toUpperCase()

export async function copiar(texto: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(texto); return true } catch {
    const t = document.createElement('textarea'); t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0'
    const pai = document.querySelector('dialog[open]') ?? document.body
    pai.append(t); t.select(); let ok = false
    try { ok = document.execCommand('copy') } catch { /* sem permissão */ }
    t.remove(); return ok
  }
}
/** Compartilha pelo aparelho ou, se não der, copia o link. Devolve true quando copiou. */
export async function compartilhar(titulo: string, url: string): Promise<boolean> {
  if (navigator.share) { try { await navigator.share({ title: titulo, url }); return false } catch (e) { if ((e as Error).name === 'AbortError') return false } }
  return copiar(url)
}
export const linkDe = (rota: string) => `${location.origin}${location.pathname}#/${rota}`
