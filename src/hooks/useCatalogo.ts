import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { semMigracao } from '../lib/api'
import { deLinha, type Linha, type Presente } from '../lib/presentes'

export type Estado = 'carregando' | 'pronto' | 'erro' | 'desconectado'

/** Catálogo sempre vindo do banco, com Realtime e nova leitura ao voltar para a aba. */
export function useCatalogo() {
  const [presentes, setPresentes] = useState<Presente[]>([])
  const [estado, setEstado] = useState<Estado>(supabase ? 'carregando' : 'desconectado')
  const [desatualizado, setDesatualizado] = useState(false)
  const pedido = useRef(0)
  const temDados = useRef(false)

  const recarregar = useCallback(async () => {
    if (!supabase) return
    const n = ++pedido.current
    const cliente = supabase
    const ler = (extras: string) => cliente.from('gifts')
      .select(`id,name,description,quantity_total,quantity_reserved,is_active,${extras}category:gift_categories(name,sort_order)`)
      .eq('is_active', true).order('name')
    let { data, error } = await ler('room,price_cents,')
    if (semMigracao(error)) ({ data, error } = await ler('')) // banco ainda sem as colunas novas
    if (n !== pedido.current) return // chegou uma leitura mais nova
    if (error) {
      if (temDados.current) setDesatualizado(true)
      else setEstado('erro')
      return
    }
    temDados.current = true
    setPresentes((data as unknown as Linha[]).map(deLinha)
      .sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR')))
    setEstado('pronto'); setDesatualizado(false)
  }, [])

  useEffect(() => {
    if (!supabase) { console.warn('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.'); return }
    const cliente = supabase
    void recarregar()
    const canal = cliente.channel('public-gifts-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gifts' }, () => void recarregar())
      .subscribe(s => { if (s === 'SUBSCRIBED') void recarregar() })
    const aoVoltar = () => { if (document.visibilityState === 'visible') void recarregar() }
    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('online', aoVoltar)
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('online', aoVoltar)
      void cliente.removeChannel(canal)
    }
  }, [recarregar])

  return { presentes, estado, desatualizado, recarregar }
}
