import { createContext, useContext } from 'react'
import type { Estado } from './hooks/useCatalogo'
import type { BilheteLocal } from './lib/local'
import type { Presente } from './lib/presentes'

export type Contexto = {
  presentes: Presente[]; estado: Estado; desatualizado: boolean; recarregar: () => void
  /** nulo enquanto não sabemos se o banco já tem cofrinho, mural e bilhetes */
  aberto: boolean | null
  bilhetes: BilheteLocal[]; guardar: (b: BilheteLocal) => void
  escolher: (p: Presente) => void
  /** Minha lista: ainda não reserva nada, só guarda a escolha neste aparelho */
  lista: Record<string, number>; porNaLista: (id: string, qtd: number) => void; esvaziar: (ids: string[]) => void
}
export const Ctx = createContext<Contexto | null>(null)
export const useCasa = () => useContext(Ctx)!
