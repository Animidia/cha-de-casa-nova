import { useSyncExternalStore } from 'react'

export type Textos = { frase: string; historia: string; presentes: string; cofrinho: string; mural: string; encerramento: string }
export type Site = {
  pixTitular: string; pixBanco: string; pixChave: string; mostrarTotal: boolean
  inicio: Date; local: string; cidade: string; mapa: string
  textos: Textos; luz: 'manha' | 'tarde'; marcadores: boolean
}

/** Valores oficiais. Depois da migração, o que o casal salvar no painel vale mais do que isto. */
export const TEXTOS: Textos = {
  frase: 'Um novo capítulo começa. E queremos compartilhar esse momento com você.',
  historia: 'Cada pessoa foi escolhida a dedo para fazer parte da construção do nosso cantinho. Será uma alegria celebrar esse momento com você!',
  presentes: 'Cada cantinho da nossa casa está sendo pensado com carinho. Escolha uma peça para fazer parte dessa história.',
  cofrinho: 'Você também pode contribuir com qualquer valor para ajudar a construir nosso novo lar. Cada contribuição faz parte dessa história.',
  mural: 'Cada pessoa que faz parte da nossa história tem uma lembrança, uma palavra ou um desejo especial. Este espaço é para guardar um pouquinho de tudo isso.',
  encerramento: 'Estamos preparando tudo com muito carinho para receber você.',
}
const MAPA = 'https://www.google.com/maps/search/?api=1&query=Condom%C3%ADnio%20Ferrazzi%2C%20S%C3%A3o%20Lu%C3%ADs%20-%20MA&query_place_id=ChIJ2xAPZgCR9gcRLTonVdRe9Vk'
export const PADRAO: Site = {
  pixTitular: 'Tayanne', pixBanco: 'Banco do Brasil', pixChave: 'tayanne205@hotmail.com', mostrarTotal: false,
  inicio: new Date('2027-01-15T19:00:00-03:00'), local: 'Condomínio Ferrazzi', cidade: 'São Luís/MA', mapa: MAPA,
  textos: TEXTOS, luz: 'manha', marcadores: true,
}

let atual = PADRAO
const ouvintes = new Set<() => void>()
export const definirSite = (s: Site) => { atual = s; ouvintes.forEach(f => f()) }
export const siteAtual = () => atual
export const useSite = () => useSyncExternalStore(f => { ouvintes.add(f); return () => { ouvintes.delete(f) } }, siteAtual)

const fuso = { timeZone: 'America/Fortaleza' } as const // São Luís: UTC−3, sem horário de verão
export const dataLonga = (d: Date) => new Intl.DateTimeFormat('pt-BR', { ...fuso, day: 'numeric', month: 'long', year: 'numeric' }).format(d)
export const diaSemana = (d: Date) => { const t = new Intl.DateTimeFormat('pt-BR', { ...fuso, weekday: 'long' }).format(d); return t[0].toUpperCase() + t.slice(1) }
/** Sempre no formato 19h (ou 19h30). */
export const hora = (d: Date) => { const [h, m] = new Intl.DateTimeFormat('pt-BR', { ...fuso, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).split(':'); return `${Number(h)}h${m === '00' ? '' : m}` }

export function arquivoAgenda(s: Site): string {
  const t = s.inicio.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const e = (x: string) => x.replace(/([,;\\])/g, '\\$1')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tayanne e Mikael//Cha de casa nova//PT', 'BEGIN:VEVENT',
    'UID:cha-de-casa-nova-tayanne-mikael', 'DTSTAMP:20261228T000000Z', `DTSTART:${t}`,
    'SUMMARY:Chá de casa nova de Tayanne & Mikael', `LOCATION:${e(`${s.local}, ${s.cidade}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}
