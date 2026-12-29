import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import maquete from '../config/maquete.json'
import { arquivoAgenda, dataLonga, diaSemana, hora, PADRAO } from '../config/site'
import { montarPdf } from './bilhete'
import { calcular } from './contagem'
import { centavosDe, reais } from './formato'
import { corDe, deLinha, filtrar, imagemDe, pecaDe, restantes, textoDisponivel } from './presentes'

const ler = (f: string) => readFileSync(`supabase/migrations/${f}`, 'utf8')
const base = [...ler('202612280002_transactional_reservations.sql').matchAll(/^\s+\('([^']+)','([^']+)','([^']+)',(\d+)\)/gm)].map(([, c, n, d, q]) => ({ c, n, d, q: +q }))
const novos = [...ler('202612280003_the_living_home.sql').matchAll(/^\s+\('([^']+)', '([^']+)', '([^']+)', '[a-z]+'\)/gm)].map(([, c, n, d]) => ({ c, n, d, q: 1 }))
const mudanca = ler('202612280004_minha_lista.sql')
const totais = new Map([...mudanca.matchAll(/\('([^']+)', (\d+)\)/g)].map(([, n, q]) => [n, +q]))
const RETIRADOS = ['Chaleira elétrica', 'Escova para vaso sanitário', 'Pregadores', 'Vassoura', 'Rodo']
const seed = [...base, ...novos, { c: 'Quarto & banho', n: 'Toalha de banho', d: '', q: 1 }].filter(p => !RETIRADOS.includes(p.n)).map(p => ({ ...p, q: totais.get(p.n) ?? p.q })).map((p, i) => deLinha({ id: String(i), name: p.n, description: p.d, quantity_total: p.q, quantity_reserved: 0, category: { name: p.c, sort_order: i } }))

describe('catálogo', () => {
  it('tem os 35 presentes, com imagem própria e lugar na maquete', () => {
    expect(seed).toHaveLength(35)
    expect(new Set(seed.map(p => pecaDe(p.nome))).size).toBe(35)
    for (const p of seed) {
      const s = pecaDe(p.nome)!
      for (const cor of ['gesso', 'salvia'] as const) expect(existsSync(`public${imagemDe(s, cor)}`), s).toBe(true)
      expect(existsSync(`public/img/casa/${s}.webp`), s).toBe(true)
      expect((maquete.pecas as Record<string, { ambiente: string }>)[s]?.ambiente, s).toBe(p.ambiente)
    }
  })
  it('o ambiente gravado na migração é o mesmo da maquete', () => {
    for (const [, nome, sala] of ler('202612280003_the_living_home.sql').matchAll(/\('([^']+)','([a-z]+)'\)/g)) if (!RETIRADOS.includes(nome)) expect((maquete.pecas as Record<string, { ambiente: string }>)[pecaDe(nome)!].ambiente, nome).toBe(sala)
  })
  it('segue as quantidades pedidas e não mostra na maquete o que foi retirado', () => {
    const q = Object.fromEntries(seed.map(p => [p.nome, p.total]))
    expect(q).toMatchObject({ 'Lençol': 2, 'Roupa de cama de casal': 2, 'Cabides': 4, 'Tapete': 2, 'Potes': 4, 'Jarra de suco': 3, 'Talheres sem cabo': 1, 'Lixeira': 2, 'Toalha de banho': 1 })
    for (const n of RETIRADOS) { expect(mudanca).toContain(`'${n}'`); expect((maquete.pecas as object), n).not.toHaveProperty([pecaDe(n)!]) }
    expect(pecaDe('Jarra de suco com tampa')).toBe('jarra')
  })
  it('distingue nomes parecidos e aceita nome desconhecido', () => {
    expect(pecaDe('Panela de pressão')).toBe('panela-de-pressao'); expect(pecaDe('Panelas')).toBe('panela')
    expect(pecaDe('Televisão (TV)')).toBe('televisao'); expect(pecaDe('Luminária')).toBeNull()
  })
  it('busca sem acento e filtra por categoria ou ambiente', () => {
    expect(filtrar(seed, null, 'xicara').map(p => p.nome)).toEqual(['Xícaras brancas'])
    expect(filtrar(seed, 'Mesa', '')).toHaveLength(7); expect(filtrar(seed, 'sala', '', 'ambiente')).toHaveLength(4)
  })
  it('só mostra a cor inteira quando tudo foi reservado', () => {
    const p = { ...seed[0], total: 6, reservado: 5 }
    expect(textoDisponivel(p)).toBe('1 de 6 disponíveis'); expect(corDe(p)).toBeLessThan(.6); expect(corDe({ ...p, reservado: 0 })).toBe(0)
    expect(corDe({ ...p, reservado: 6 })).toBe(1); expect(restantes({ ...p, reservado: 6 })).toBe(0)
  })
})
describe('evento', () => {
  it('15 de janeiro de 2027, sexta-feira, 19h', () => {
    expect([diaSemana(PADRAO.inicio), dataLonga(PADRAO.inicio), hora(PADRAO.inicio)]).toEqual(['Sexta-feira', '15 de janeiro de 2027', '19h'])
    expect(arquivoAgenda(PADRAO)).toContain('DTSTART:20270115T220000Z'); expect(ler('202612280003_the_living_home.sql')).toContain("'2027-01-15 19:00:00-03'")
  })
  it('conta até as 19h', () => {
    expect(calcular(PADRAO.inicio, new Date('2027-01-14T17:58:57-03:00'))).toMatchObject({ dias: 1, horas: 1, minutos: 1, segundos: 3, fase: 'antes' })
    expect(calcular(PADRAO.inicio, new Date('2027-01-15T21:00:00-03:00')).fase).toBe('hoje')
  })
  it('não resta menção à data antiga', () => {
    for (const f of [...readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(f => /\.tsx?$/.test(f) && !f.includes('.test.')).map(f => `src/${f}`), 'index.html', 'README.md']) expect(readFileSync(f, 'utf8'), f).not.toMatch(/0?8\/01\/2027|0?8 de janeiro/)
  })
})
describe('dinheiro e Pix', () => {
  it('a chave é exata', () => { expect(PADRAO.pixChave).toBe('tayanne205@hotmail.com'); expect(ler('202612280003_the_living_home.sql')).toContain("default 'tayanne205@hotmail.com'") })
  it('lê valores em reais sem erro de casa decimal', () => {
    expect(['80', '80,50', '80.5', '1.500', '1.500,00', 'R$ 30', '0,1'].map(centavosDe)).toEqual([8000, 8050, 8050, 150000, 150000, 3000, 10])
    expect(['', 'abc', '1,234', '-5', '1e3'].map(centavosDe)).toEqual([null, null, null, null, null]); expect(reais(8050)).toBe('R$ 80,50')
  })
  it('gera um PDF com índice correto', async () => {
    const t = new TextDecoder('latin1').decode(await montarPdf(new Uint8Array([255, 216, 255, 217]), 10, 14).arrayBuffer())
    for (const [i, m] of [...t.matchAll(/^(\d{10}) 00000 n/gm)].entries()) expect(t.slice(+m[1]).startsWith(`${i + 1} 0 obj`)).toBe(true)
    expect(t.slice(+t.match(/startxref\n(\d+)/)![1]).startsWith('xref')).toBe(true)
  })
})
