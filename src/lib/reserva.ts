import { supabase } from './supabase'

export type Resultado = { ok: true; id: string } | { ok: false; mensagem: string }

/** Única escrita do site: a RPC transacional já existente, que trava a linha do presente no banco. */
export async function reservar(presenteId: string, nome: string): Promise<Resultado> {
  if (!supabase) return { ok: false, mensagem: 'A lista ainda não está conectada. Tente mais tarde.' }
  const { data, error } = await supabase.rpc('reserve_gift', { p_gift_id: presenteId, p_guest_name: nome, p_quantity: 1 })
  if (!error) return { ok: true, id: String(data) }
  if (error.code === 'P0001') {
    return { ok: false, mensagem: error.message.includes('unidades')
      ? 'Outra pessoa acabou de escolher este presente. A lista já foi atualizada: escolha outra peça.'
      : error.message }
  }
  // Sem código do banco, a resposta se perdeu no caminho: a reserva pode ou não ter sido gravada.
  if (!error.code) {
    return { ok: false, mensagem: 'A conexão caiu antes da resposta, e a reserva pode ter sido registrada. Fale com Tayanne ou Mikael antes de tentar de novo, para não reservar em dobro.' }
  }
  return { ok: false, mensagem: 'A reserva não foi registrada. Tente de novo em instantes.' }
}
