import { useRef, useState } from 'react'
import { useCasa } from '../contexto'
import { reservar, type ItemReserva } from '../lib/api'
import { comQtd, type DadosBilhete } from '../lib/bilhete'

/** Confirmação de reserva, usada pela lista e pelo presente avulso. */
export function useConfirmar() {
  const { guardar, recarregar, esvaziar } = useCasa()
  const pedido = useRef(crypto.randomUUID()) // o mesmo em cada tentativa: repetir não duplica
  const emCurso = useRef(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [incerto, setIncerto] = useState(false) // a resposta se perdeu: a reserva pode já existir
  const [bilhetes, setBilhetes] = useState<DadosBilhete[]>([])

  async function confirmar(itens: ItemReserva[], nome: string) {
    const convidado = nome.trim().replace(/\s+/g, ' ')
    if (emCurso.current || !itens.length) return
    if (convidado.length < 2) { setErro('Escreva seu nome, com pelo menos 2 letras.'); return }
    emCurso.current = true; setEnviando(true); setErro('')
    const r = await reservar(itens, convidado, pedido.current)
    emCurso.current = false; setEnviando(false)
    const data = new Date().toISOString()
    for (const f of r.feitos) {
      const presentes = f.itens.map(i => comQtd(i.nome, i.qtd))
      guardar({ id: f.id, tipo: 'gift', titulo: presentes.join(', '), presenteIds: f.itens.map(i => i.id), convidado, data })
    }
    if (r.ok) {
      setBilhetes(r.feitos.map(f => ({ tipo: 'gift', id: f.id, convidado, data, presentes: f.itens.map(i => comQtd(i.nome, i.qtd)) })))
      esvaziar(itens.map(i => i.id)); setIncerto(false)
    } else {
      const prontos = [...new Set(r.feitos.flatMap(f => f.itens.map(i => i.nome)))]
      setErro(prontos.length ? `${r.mensagem} Já ficaram reservados: ${prontos.join(', ')}.` : r.mensagem)
      if (prontos.length && !r.semRede) { esvaziar(r.feitos.flatMap(f => f.itens.map(i => i.id))); pedido.current = crypto.randomUUID() }
      setIncerto(Boolean(r.semRede))
    }
    recarregar()
  }
  const recomecar = () => { pedido.current = crypto.randomUUID(); setErro(''); setIncerto(false); setBilhetes([]) }
  return { confirmar, enviando, erro, setErro, incerto, bilhetes, recomecar }
}
