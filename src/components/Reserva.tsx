import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useCasa } from '../contexto'
import { useConfirmar } from '../hooks/useConfirmar'
import { reais } from '../lib/formato'
import { AMBIENTES, corDe, restantes, textoDisponivel, type Presente } from '../lib/presentes'
import { Bilhete } from './Bilhete'
import { Peca } from './Peca'
import { Quantidade } from './Quantidade'

export function Reserva({ presente, fechar }: { presente: Presente | null; fechar: () => void }) {
  const { bilhetes: meus, lista, porNaLista, aberto: bancoNovo } = useCasa()
  const c = useConfirmar()
  const dialogo = useRef<HTMLDialogElement>(null)
  const [nome, setNome] = useState('')
  const [passo, setPasso] = useState<'peca' | 'resumo'>('peca')
  const [qtd, setQtd] = useState(1)
  const id = presente?.id
  const saldo = presente ? restantes(presente) : 0
  const naLista = id ? lista[id] ?? 0 : 0

  useEffect(() => {
    const d = dialogo.current
    if (id && d && !d.open) { c.recomecar(); setPasso('peca'); setQtd(Math.max(1, naLista)); d.showModal() }
    if (!id && d?.open) d.close()
  }, [id]) // eslint-disable-line
  const pronto = c.bilhetes.length > 0
  useEffect(() => {
    if (passo === 'resumo' || pronto) { dialogo.current?.scrollTo(0, 0); dialogo.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }) }
  }, [passo, pronto])

  const n = c.incerto ? qtd : Math.min(qtd, Math.max(1, saldo))
  const confirmar = (e: FormEvent) => { e.preventDefault(); if (presente) void c.confirmar([{ id: presente.id, nome: presente.nome, qtd: n }], nome) }
  const repetido = presente && !pronto && meus.some(b => b.presenteId === presente.id || b.presenteIds?.includes(presente.id))
  return (
    <dialog ref={dialogo} className={`reserva${pronto ? ' confirmada' : ''}`} aria-labelledby="titulo-reserva"
      onCancel={e => { if (c.enviando) e.preventDefault() }} onClose={fechar}
      onClick={e => { if (e.target === dialogo.current && !c.enviando) dialogo.current?.close() }}>
      {presente && <div className="reserva-corpo">
        <Peca nome={presente.nome} cor={pronto ? 1 : corDe(presente)} className="reserva-peca" />
        <button type="button" className="fechar" disabled={c.enviando} onClick={() => dialogo.current?.close()}>Fechar</button>
        {pronto ? <div className="reserva-lado">
          <Bilhete b={c.bilhetes[0]} idTitulo="titulo-reserva" comLink={bancoNovo === true} />
          {c.bilhetes.length > 1 && <p className="nota">Cada unidade tem seu bilhete. Os outros estão em Presentes, em "Seus bilhetes".</p>}
        </div> : passo === 'resumo' && (saldo > 0 || c.enviando || c.incerto) ? (
          <form className="reserva-lado" onSubmit={confirmar} noValidate>
            <h2 id="titulo-reserva" tabIndex={-1}>Tudo certo?</h2>
            <dl className="resumo">
              <div><dt>Presente</dt><dd>{presente.nome}</dd></div>
              <div><dt>Quantidade</dt><dd>{n === 1 ? '1 unidade' : `${n} unidades`}</dd></div>
            </dl>
            <label className="campo">Seu nome
              <input name="nome" autoComplete="name" maxLength={120} value={nome} disabled={c.enviando || c.incerto} aria-invalid={Boolean(c.erro) && nome.trim().length < 2}
                aria-describedby={c.erro ? 'erro-reserva' : undefined} onChange={e => { setNome(e.target.value); c.setErro('') }} /></label>
            {repetido && <p className="nota">Você já reservou este presente neste aparelho. Confirmar de novo reserva mais.</p>}
            <div className="acoes">
              <button type="submit" className="botao" disabled={c.enviando}>{c.enviando ? 'Reservando…' : 'Confirmar reserva'}</button>
              <button type="button" className="link" disabled={c.enviando || c.incerto} onClick={() => setPasso('peca')}>Voltar</button>
            </div>
            {c.erro && <p className="erro" id="erro-reserva" role="alert">{c.erro}</p>}
          </form>
        ) : (
          <div className="reserva-lado">
            <h2 id="titulo-reserva" tabIndex={-1}>{presente.nome}</h2>
            {presente.descricao && <p>{presente.descricao}</p>}
            <p className="reserva-dados">Categoria: {presente.categoria}{presente.ambiente && <><br />Ambiente: {AMBIENTES[presente.ambiente]}</>}<br /><b role="status">{textoDisponivel(presente)}</b>
              {presente.centavos && <><br />Valor de referência: {reais(presente.centavos)}</>}</p>
            {saldo > 1 && <Quantidade nome={presente.nome} valor={n} max={saldo} mudar={setQtd} />}
            {saldo > 0 && <div className="reserva-escolha">
              <button type="button" className="botao" onClick={() => { c.setErro(''); setPasso('resumo') }}>Presentear</button>
              <button type="button" className="botao vazado" onClick={() => { porNaLista(presente.id, n); dialogo.current?.close() }}>{naLista ? 'Atualizar minha lista' : 'Pôr na minha lista'}</button>
              <p className="miudo">Quer dar mais de um presente? Monte sua lista e reserve tudo de uma vez.</p>
            </div>}
            {naLista > 0 && <button type="button" className="link" onClick={() => { porNaLista(presente.id, 0); dialogo.current?.close() }}>Tirar da lista</button>}
            {c.erro && <p className="erro" role="alert">{c.erro}</p>}
          </div>
        )}
      </div>}
    </dialog>
  )
}
