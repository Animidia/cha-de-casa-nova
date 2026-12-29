import { evento } from '../config/evento'
import { imagemDe, pecaDe } from './presentes'

export type Bilhete = { reservaId: string; convidado: string; presenteId: string; presente: string }
const CHAVE = 'cha-tm-bilhetes'

export const codigo = (b: Bilhete) => b.reservaId.slice(0, 8).toUpperCase()

/** Guarda os bilhetes só neste aparelho, para o convidado poder reabri-los. */
export function lerBilhetes(): Bilhete[] {
  try { const v = JSON.parse(localStorage.getItem(CHAVE) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
}
export function guardarBilhete(b: Bilhete): Bilhete[] {
  const lista = [...lerBilhetes().filter(x => x.reservaId !== b.reservaId), b]
  try { localStorage.setItem(CHAVE, JSON.stringify(lista)) } catch { /* navegação privada: segue sem guardar */ }
  return lista
}

function quebrar(ctx: CanvasRenderingContext2D, texto: string, max: number): string[] {
  const linhas: string[] = []; let atual = ''
  for (const p of texto.split(' ')) {
    const t = atual ? `${atual} ${p}` : p
    if (ctx.measureText(t).width > max && atual) { linhas.push(atual); atual = p } else atual = t
  }
  return [...linhas, atual]
}

/** Desenha o bilhete como imagem PNG. */
export async function imagemDoBilhete(b: Bilhete): Promise<Blob> {
  const S = '"Instrument Serif", serif', N = '"Manrope Variable", sans-serif'
  await Promise.all([document.fonts.load(`80px ${S}`), document.fonts.load(`500 30px ${N}`)])
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1620
  const x = c.getContext('2d')!
  x.fillStyle = '#f7f4ec'; x.fillRect(0, 0, 1080, 1620)
  const peca = pecaDe(b.presente)
  x.fillStyle = '#b8b79c'; x.fillRect(0, 0, 1080, 760)
  if (peca) {
    const im = new Image(); im.src = imagemDe(peca, 'salvia')
    try { await im.decode(); const h = im.width * 760 / 1080; x.drawImage(im, 0, (im.height - h) / 2, im.width, h, 0, 0, 1080, 760) } catch { /* fica a cor */ }
  }
  x.fillStyle = '#25372d'; x.textBaseline = 'alphabetic'
  let y = 880
  const bloco = (rotulo: string, valor: string, tam: number) => {
    x.font = `500 28px ${N}`; x.fillStyle = '#5d6549'; x.fillText(rotulo, 80, y); y += tam * .98
    x.font = `${tam}px ${S}`; x.fillStyle = '#25372d'
    for (const l of quebrar(x, valor, 920).slice(0, 2)) { x.fillText(l, 80, y); y += tam }
    y += 26
  }
  bloco('Presente', b.presente, 96); bloco('Com carinho, de', b.convidado, 72)
  x.strokeStyle = '#b8b79c'; x.lineWidth = 2; x.beginPath(); x.moveTo(80, 1380); x.lineTo(1000, 1380); x.stroke()
  x.font = `48px ${S}`; x.fillText('Tayanne & Mikael', 80, 1450)
  x.font = `500 28px ${N}`; x.fillText(`${evento.dataLonga}, ${evento.local}`, 80, 1500)
  x.fillStyle = '#5d6549'; x.fillText(`Reserva ${codigo(b)}`, 80, 1548)
  return new Promise((ok, erro) => c.toBlob(r => r ? ok(r) : erro(new Error('canvas')), 'image/png'))
}

export async function salvarBilhete(b: Bilhete): Promise<void> {
  const arquivo = new File([await imagemDoBilhete(b)], `bilhete-${codigo(b)}.png`, { type: 'image/png' })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [arquivo] })) {
    try { await navigator.share({ files: [arquivo] }); return } catch (e) { if ((e as Error).name === 'AbortError') return }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(arquivo); a.download = arquivo.name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
