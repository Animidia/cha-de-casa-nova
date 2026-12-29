import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { evento } from '../config/evento'
import { calcular } from './contagem'
import { deLinha, filtrar, imagemDe, pecaDe, restantes, textoDisponivel } from './presentes'

const sql = readFileSync('supabase/migrations/202612280002_transactional_reservations.sql', 'utf8')
const seed = [...sql.matchAll(/^\s+\('([^']+)','([^']+)','([^']+)',(\d+)\)/gm)].map(([, c, n, d, q], i) =>
  deLinha({ id: String(i), name: n, description: d, quantity_total: +q, quantity_reserved: 0, category: { name: c, sort_order: i } }))

describe('catálogo', () => {
  it('tem os 35 presentes, cada um com sua própria imagem nas duas cores', () => {
    expect(seed).toHaveLength(35)
    expect(new Set(seed.map(p => pecaDe(p.nome))).size).toBe(35)
    for (const p of seed) for (const cor of ['gesso', 'salvia'] as const) expect(existsSync(`public${imagemDe(pecaDe(p.nome)!, cor)}`), p.nome).toBe(true)
  })
  it('não confunde panela com panela de pressão, e aceita nome desconhecido', () => {
    expect(pecaDe('Panela de pressão')).toBe('panela-de-pressao')
    expect(pecaDe('Panelas')).toBe('panela')
    expect(pecaDe('Luminária')).toBeNull()
  })
  it('busca sem acento e filtra por categoria', () => {
    expect(filtrar(seed, null, 'xicara').map(p => p.nome)).toEqual(['Xícaras brancas'])
    expect(filtrar(seed, 'Mesa', '')).toHaveLength(7)
    expect(filtrar(seed, 'Mesa', 'balde')).toHaveLength(0)
  })
  it('mostra o saldo do banco', () => {
    const p = { ...seed[0], total: 6, reservado: 4 }
    expect(textoDisponivel(p)).toBe('2 de 6 disponíveis')
    expect(restantes({ ...p, reservado: 6 })).toBe(0)
  })
})

describe('evento', () => {
  it('conta até 15/01/2027 em São Luís', () => {
    expect(calcular(evento.inicio, new Date('2027-01-13T22:58:57-03:00'))).toMatchObject({ dias: 1, horas: 1, minutos: 1, segundos: 3, fase: 'antes' })
    expect(calcular(evento.inicio, new Date('2027-01-15T18:00:00-03:00')).fase).toBe('hoje')
    expect(calcular(evento.inicio, new Date('2027-01-16T00:00:01-03:00')).fase).toBe('depois')
  })
  it('não resta nenhuma menção à data antiga no site', () => {
    const arquivos = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(f => /\.(tsx?|css)$/.test(f) && !f.includes('.test.')).map(f => `src/${f}`)
    for (const f of [...arquivos, 'index.html', 'README.md']) expect(readFileSync(f, 'utf8'), f).not.toMatch(/0?8\/01\/2027|0?8 de janeiro/)
  })
})
