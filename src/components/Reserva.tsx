import { useEffect, useRef, useState, type FormEvent } from 'react'
import { evento } from '../config/evento'
import { codigo, salvarBilhete, type Bilhete } from '../lib/bilhete'
import { restantes, textoDisponivel, type Presente } from '../lib/presentes'
import { reservar } from '../lib/reserva'
import { Peca } from './Peca'

type Props = {
  presente: Presente | null; bilhete: Bilhete | null; bilhetes: Bilhete[]
  confirmar: (b: Bilhete) => void; atualizar: () => void; fechar: () => void
}

export function Reserva({ presente, bilhete, bilhetes, confirmar, atualizar, fechar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const emCurso = useRef(false)
  const [nome, setNome] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const aberto = Boolean(presente || bilhete)

  useEffect(() => {
    const d = dialogo.current
    if (aberto && d && !d.open) { setErro(''); d.showModal() }
    if (!aberto && d?.open) d.close()
  }, [aberto])
  useEffect(() => { if (bilhete) { titulo.current?.focus(); dialogo.current?.scrollTo(0, 0) } }, [bilhete])

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const convidado = nome.trim()
    if (!presente || emCurso.current) return
    if (convidado.length < 2) { setErro('Escreva seu nome, com pelo menos 2 letras.'); return }
    emCurso.current = true; setEnviando(true); setErro('')
    const r = await reservar(presente.id, convidado)
    emCurso.current = false; setEnviando(false)
    if (r.ok) confirmar({ reservaId: r.id, convidado, presenteId: presente.id, presente: presente.nome })
    else setErro(r.mensagem)
    atualizar()
  }

  const nomePresente = bilhete?.presente ?? presente?.nome ?? ''
  const livre = presente ? restantes(presente) > 0 : false
  const repetido = presente && bilhetes.some(b => b.presenteId === presente.id)

  return (
    <dialog ref={dialogo} className={`reserva${bilhete ? ' confirmada' : ''}`} aria-labelledby="titulo-reserva"
      onCancel={e => { if (enviando) e.preventDefault() }} onClose={fechar}
      onClick={e => { if (e.target === dialogo.current && !enviando) dialogo.current?.close() }}>
      {aberto && <div className="reserva-corpo">
        <Peca nome={nomePresente} colorida={Boolean(bilhete)} className="reserva-peca" />
        <button type="button" className="fechar" disabled={enviando} onClick={() => dialogo.current?.close()}>Fechar</button>
        {bilhete ? (
          <div className="reserva-lado">
            <div className="bilhete">
              <h2 id="titulo-reserva" ref={titulo} tabIndex={-1}>Obrigado, {bilhete.convidado}!</h2>
              <p>Esta peça ganhou cor por sua causa.</p>
              <dl>
                <div><dt>Presente</dt><dd>{bilhete.presente}</dd></div>
                <div><dt>Data</dt><dd>{evento.dataLonga}</dd></div>
                <div><dt>Local</dt><dd>{evento.local}, {evento.cidade}</dd></div>
                <div><dt>Reserva</dt><dd>{codigo(bilhete)}</dd></div>
              </dl>
              <p className="bilhete-assina">Tayanne &amp; Mikael</p>
            </div>
            <div className="acoes">
              <button type="button" className="botao" onClick={() => void salvarBilhete(bilhete).catch(() => window.print())}>Salvar bilhete</button>
              <button type="button" className="link" onClick={() => window.print()}>Imprimir</button>
            </div>
          </div>
        ) : presente && (
          <form className="reserva-lado" onSubmit={enviar} noValidate>
            <h2 id="titulo-reserva">{presente.nome}</h2>
            {presente.descricao && <p>{presente.descricao}</p>}
            <p className="presente-saldo" role="status">{textoDisponivel(presente)}</p>
            {repetido && <p className="nota">Você já reservou este presente neste aparelho. Confirmar de novo reserva mais uma unidade.</p>}
            {livre && <>
              <label className="campo">Seu nome
                <input name="nome" autoComplete="name" maxLength={120} value={nome} disabled={enviando}
                  aria-invalid={Boolean(erro)} aria-describedby={erro ? 'erro-reserva' : undefined} onChange={e => { setNome(e.target.value); setErro('') }} /></label>
              <button className="botao" type="submit" disabled={enviando}>{enviando ? 'Reservando…' : 'Reservar presente'}</button>
            </>}
            {erro && <p className="erro" id="erro-reserva" role="alert">{erro}</p>}
          </form>
        )}
      </div>}
    </dialog>
  )
}
