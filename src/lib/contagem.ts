export type Restante = { dias: number; horas: number; minutos: number; segundos: number; fase: 'antes' | 'hoje' | 'depois' }

export function calcular(inicio: Date, agora: Date): Restante {
  const ms = inicio.getTime() - agora.getTime()
  if (ms <= 0) return { dias: 0, horas: 0, minutos: 0, segundos: 0, fase: ms > -86_400_000 ? 'hoje' : 'depois' }
  const s = Math.floor(ms / 1000)
  return { dias: Math.floor(s / 86400), horas: Math.floor(s / 3600) % 24, minutos: Math.floor(s / 60) % 60, segundos: s % 60, fase: 'antes' }
}
