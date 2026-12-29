import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useCasa } from '../contexto'
import { reservar } from '../lib/api'
import type { DadosBilhete } from '../lib/bilhete'
import { reais } from '../lib/formato'
import { AMBIENTES, corDe, restantes, textoDisponivel, type Presente } from '../lib/presentes'
import { Bilhete } from './Bilhete'
import { Peca } from './Peca'

export function Reserva({ presente, fechar }: { presente: Presente | null; fechar: () => void }) {
  const { bilhetes, guardar, recarregar, aberto: bancoNovo } = useCasa()
  const dialogo = useRef<HTMLDialogElement>(null)
  const emCurso = useRef(false)
  const pedido = useRef('') // o mesmo código em cada tentativa: repetir não duplica
  const [nome, setNome] = useState('')
  const [passo, setPasso] = useState<'nome' | 'resumo'>('nome')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [incerto, setIncerto] = useState(false) // a resposta se perdeu: a última unidade pode já ser desta pessoa
  const [bilhete, setBilhete] = useState<DadosBilhete | null>(null)
  const id = presente?.id

  useEffect(() => {
    const d = dialogo.current
    if (id && d && !d.open) { setErro(''); setIncerto(false); setPasso('nome'); setBilhete(null); pedido.current = crypto.randomUUID(); d.showModal() }
    if (!id && d?.open) d.close()
  }, [id])
  useEffect(() => {
    if (passo === 'resumo' || bilhete) { dialogo.current?.scrollTo(0, 0); dialogo.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }) }
  }, [passo, bilhete])

  function continuar(e: FormEvent) {
    e.preventDefault()
    if (nome.trim().length < 2) { setErro('Escreva seu nome, com pelo menos 2 letras.'); return }
    setErro(''); setPasso('resumo')
  }
  async function confirmar() {
    if (!presente || emCurso.current) return
    emCurso.current = true; setEnviando(true); setErro('')
    const convidado = nome.trim(), r = await reservar(presente.id, convidado, pedido.current)
    emCurso.current = false; setEnviando(false)
    if (r.ok) {
      const data = new Date().toISOString()
      guardar({ id: r.dado, tipo: 'gift', titulo: presente.nome, presenteId: presente.id, convidado, data })
      setBilhete({ tipo: 'gift', id: r.dado, convidado, data, presente: presente.nome })
    } else { setErro(r.mensagem); setIncerto(Boolean(r.semRede)) }
    recarregar()
  }

  const livre = presente ? restantes(presente) > 0 : false
  const repetido = presente && !bilhete && bilhetes.some(b => b.presenteId === presente.id)
  return (
    <dialog ref={dialogo} className={`reserva${bilhete ? ' confirmada' : ''}`} aria-labelledby="titulo-reserva"
      onCancel={e => { if (enviando) e.preventDefault() }} onClose={fechar}
      onClick={e => { if (e.target === dialogo.current && !enviando) dialogo.current?.close() }}>
      {presente && <div className="reserva-corpo">
        <Peca nome={presente.nome} cor={bilhete ? 1 : corDe(presente)} className="reserva-peca" />
        <button type="button" className="fechar" disabled={enviando} onClick={() => dialogo.current?.close()}>Fechar</button>
        {bilhete ? <div className="reserva-lado"><Bilhete b={bilhete} idTitulo="titulo-reserva" comLink={bancoNovo === true} /></div>
          : passo === 'resumo' && (livre || enviando || incerto) ? (
            <div className="reserva-lado">
              <h2 id="titulo-reserva" tabIndex={-1}>Tudo certo?</h2>
              <dl className="resumo">
                <div><dt>Presente</dt><dd>{presente.nome}</dd></div>
                <div><dt>Quantidade</dt><dd>1 unidade</dd></div>
                <div><dt>De</dt><dd>{nome.trim()}</dd></div>
              </dl>
              {repetido && <p className="nota">Você já reservou este presente neste aparelho. Confirmar de novo reserva mais uma unidade.</p>}
              <div className="acoes">
                <button type="button" className="botao" disabled={enviando} onClick={() => void confirmar()}>{enviando ? 'Reservando…' : 'Confirmar reserva'}</button>
                <button type="button" className="link" disabled={enviando} onClick={() => setPasso('nome')}>Voltar</button>
              </div>
              {erro && <p className="erro" role="alert">{erro}</p>}
            </div>
          ) : (
            <form className="reserva-lado" onSubmit={continuar} noValidate>
              <h2 id="titulo-reserva" tabIndex={-1}>{presente.nome}</h2>
              {presente.descricao && <p>{presente.descricao}</p>}
              <p className="reserva-dados">Categoria: {presente.categoria}{presente.ambiente && <><br />Ambiente: {AMBIENTES[presente.ambiente]}</>}<br /><b role="status">{textoDisponivel(presente)}</b>
                {presente.centavos && <><br />Valor de referência: {reais(presente.centavos)}</>}</p>
              {livre && <>
                <label className="campo">Seu nome
                  <input name="nome" autoComplete="name" maxLength={120} value={nome} aria-invalid={Boolean(erro)} aria-describedby={erro ? 'erro-reserva' : undefined}
                    onChange={e => { setNome(e.target.value); setErro('') }} /></label>
                <button className="botao" type="submit">Presentear</button>
              </>}
              {erro && <p className="erro" id="erro-reserva" role="alert">{erro}</p>}
            </form>
          )}
      </div>}
    </dialog>
  )
}
