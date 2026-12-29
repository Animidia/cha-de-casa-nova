import { codigo, dataCurta, reais } from './formato'

export type DadosBilhete = { tipo: 'gift' | 'money'; id: string; convidado: string; data: string; presentes?: string[]; centavos?: number }

export const TEXTO = {
  gift: { titulo: 'Um pedacinho do nosso lar.', corpo: ['Obrigado por fazer parte dessa história!', 'Sua escolha foi recebida com muito carinho. Em breve, esse presente fará parte de um cantinho especial do nosso novo lar.'] },
  varios: { titulo: 'Um pedacinho do nosso lar.', corpo: ['Obrigado por fazer parte dessa história!', 'Suas escolhas foram recebidas com muito carinho. Em breve, esses presentes farão parte de cantinhos especiais do nosso novo lar.'] },
  money: { titulo: 'Você ajudou a construir nosso sonho.', corpo: ['Obrigado por contribuir com um pedacinho do nosso novo lar. Seu carinho fará parte dessa nova etapa e estará presente em cada cantinho da nossa história.'] },
}
export const textoDo = (b: DadosBilhete) => TEXTO[b.tipo === 'gift' && (b.presentes?.length ?? 0) > 1 ? 'varios' : b.tipo]
export const comQtd = (nome: string, qtd: number) => qtd > 1 ? `${nome} (${qtd})` : nome
export const linhasDo = (b: DadosBilhete): [string, string][] => [
  ['Nome', b.convidado],
  b.tipo === 'gift' ? [(b.presentes?.length ?? 0) > 1 ? 'Presentes' : 'Presente', (b.presentes ?? []).join(', ')] : ['Valor confirmado', reais(b.centavos ?? 0)],
  ['Data', dataCurta(b.data)],
  [b.tipo === 'gift' ? 'Código da reserva' : 'Código da contribuição', codigo(b.id)],
]

const L = 1240, A = 1754 // proporção de uma folha A5
async function desenhar(b: DadosBilhete): Promise<HTMLCanvasElement> {
  const S = '"Instrument Serif", serif', N = '"Manrope Variable", sans-serif'
  await Promise.all([document.fonts.load(`80px ${S}`), document.fonts.load(`italic 60px ${S}`), document.fonts.load(`500 30px ${N}`)])
  const c = document.createElement('canvas'); c.width = L; c.height = A
  const x = c.getContext('2d')!, M = 130
  x.fillStyle = '#f8f3e8'; x.fillRect(0, 0, L, A)
  x.globalAlpha = .05; x.fillStyle = '#7a6a4a'
  for (let i = 0; i < 9000; i++) x.fillRect((i * 7919) % L, (i * 104729) % A, 2 + i % 3, 1)
  x.globalAlpha = 1; x.strokeStyle = '#a4b29a'; x.lineWidth = 2; x.strokeRect(54, 54, L - 108, A - 108)
  const casa = new Image(); casa.src = '/img/casa.webp'
  try { await casa.decode(); const w = 760; x.drawImage(casa, (L - w) / 2, 110, w, w * casa.height / casa.width) } catch { /* segue sem a ilustração */ }
  let y = 700
  const texto = (t: string, fonte: string, alt: number, cor: string) => {
    x.font = fonte; x.fillStyle = cor; let l = ''
    for (const p of t.split(' ')) { const n = l ? `${l} ${p}` : p; if (l && x.measureText(n).width > L - 2 * M) { x.fillText(l, M, y); y += alt; l = p } else l = n }
    x.fillText(l, M, y); y += alt
  }
  texto(textoDo(b).titulo, `92px ${S}`, 90, '#263b32'); y += 14
  for (const p of textoDo(b).corpo) { texto(p, `450 32px ${N}`, 50, '#263b32'); y += 14 }
  // Lista longa de presentes: letra menor e até seis linhas
  const larg = L - 2 * M - 380
  const quebrar = (t: string, fonte: string, max: number) => {
    x.font = fonte; const saida: string[] = []; let l = ''
    for (const p of t.split(' ')) { const n = l ? `${l} ${p}` : p; if (l && x.measureText(n).width > larg) { saida.push(l); l = p } else l = n }
    saida.push(l); if (saida.length > max) { saida.length = max; saida[max - 1] += '…' }
    return saida
  }
  const linhas = linhasDo(b).map(([k, v]) => { const g = quebrar(v, `46px ${S}`, 9); return g.length < 2 ? { k, l: g, t: 46, a: 46 } : { k, l: quebrar(v, `36px ${S}`, 6), t: 36, a: 40 } })
  const altura = linhas.reduce((s, r) => s + 30 + r.a * r.l.length, 0)
  y = Math.max(y + 24, Math.min(1130, A - 280 - altura))
  for (const { k, l, t, a } of linhas) {
    x.fillStyle = '#d8c9b2'; x.fillRect(M, y - 42, L - 2 * M, 2)
    x.font = `450 28px ${N}`; x.fillStyle = '#525e47'; x.fillText(k, M, y + 4)
    x.font = `${t}px ${S}`; x.fillStyle = '#263b32'
    l.forEach((linha, i) => x.fillText(linha, M + 380, y + 8 + i * a)); y += 30 + a * l.length
  }
  x.font = `italic 66px ${S}`; x.fillText('Tayanne & Mikael', M, A - 190)
  x.font = `450 28px ${N}`; x.fillStyle = '#525e47'; x.fillText('A casa que construímos juntos.', M, A - 138)
  return c
}
const blob = (c: HTMLCanvasElement, tipo: string) => new Promise<Blob>((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('imagem')), tipo, .93))

/** Um PDF mínimo de uma página A5, com o bilhete como imagem. Dispensa biblioteca externa. */
export function montarPdf(jpeg: Uint8Array, larg: number, alt: number): Blob {
  const pw = 419.53, ph = 595.28, enc = new TextEncoder()
  const partes: Uint8Array[] = [], pos: number[] = []; let n = 0
  const por = (t: string | Uint8Array) => { const b = typeof t === 'string' ? enc.encode(t) : t; partes.push(b); n += b.length }
  const obj = (i: number, t: string) => { pos[i] = n; por(`${i} 0 obj\n${t}\nendobj\n`) }
  por('%PDF-1.4\n')
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>')
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`)
  pos[4] = n; por(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${larg}/Height ${alt}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>\nstream\n`); por(jpeg); por('\nendstream\nendobj\n')
  const s = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`; obj(5, `<</Length ${s.length}>>\nstream\n${s}\nendstream`)
  const x = n
  por(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(i => `${String(pos[i]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`)
  return new Blob(partes as BlobPart[], { type: 'application/pdf' })
}

export async function baixarBilhete(b: DadosBilhete, formato: 'pdf' | 'png'): Promise<void> {
  const c = await desenhar(b)
  const conteudo = formato === 'png' ? await blob(c, 'image/png') : montarPdf(new Uint8Array(await (await blob(c, 'image/jpeg')).arrayBuffer()), L, A)
  const nome = `bilhete-${codigo(b.id)}.${formato}`, arquivo = new File([conteudo], nome, { type: conteudo.type })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [arquivo] })) {
    try { await navigator.share({ files: [arquivo] }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(arquivo); a.download = nome; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
