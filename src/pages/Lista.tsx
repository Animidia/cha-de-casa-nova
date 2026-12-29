import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bilhete } from '../components/Bilhete'
import { Peca } from '../components/Peca'
import { Quantidade } from '../components/Quantidade'
import { useCasa } from '../contexto'
import { useConfirmar } from '../hooks/useConfirmar'
import { reais } from '../lib/formato'
import { corDe, restantes, textoDisponivel, type Presente } from '../lib/presentes'

/** Minha lista: funciona como um carrinho. Nada é reservado até a confirmação. */
export default function Lista() {
  const { presentes, estado, lista, porNaLista, esvaziar, recarregar, bilhetes, aberto } = useCasa()
  const c = useConfirmar()
  const [nome, setNome] = useState('')
  const topo = useRef<HTMLHeadingElement>(null)
  const pronto = c.bilhetes.length > 0
  const fixo = useRef<{ p: Presente; qtd: number }[]>([])

  useEffect(recarregar, []) // eslint-disable-line
  // Presente que o casal retirou do site sai da lista sozinho.
  useEffect(() => {
    if (estado !== 'pronto') return
    const sumiram = Object.keys(lista).filter(id => !presentes.some(p => p.id === id))
    if (sumiram.length) esvaziar(sumiram)
  }, [estado, presentes, lista]) // eslint-disable-line
  useEffect(() => { if (pronto) { scrollTo({ top: 0 }); topo.current?.focus({ preventScroll: true }) } }, [pronto])

  const itens = presentes.filter(p => lista[p.id]).map(p => ({ p, qtd: lista[p.id] }))
  if (!c.enviando && !pronto) fixo.current = itens
  const faltam = c.incerto ? [] : itens.filter(i => restantes(i.p) < i.qtd)
  const unidades = itens.reduce((s, i) => s + i.qtd, 0)
  const comPreco = itens.filter(i => i.p.centavos), soma = comPreco.reduce((s, i) => s + i.p.centavos! * i.qtd, 0)
  const travado = c.enviando || c.incerto
  const enviar = (e: FormEvent) => { e.preventDefault(); void c.confirmar(itens.map(i => ({ id: i.p.id, nome: i.p.nome, qtd: i.qtd })), nome) }

  if (pronto) return (
    <section className="pagina pagina-bilhete">
      <div className="pagina-bilhete-lado">
        <h1 className="so-leitor" ref={topo} tabIndex={-1}>Lista reservada</h1>
        <Bilhete b={c.bilhetes[0]} comLink={aberto === true} />
        {c.bilhetes.length > 1 && <p className="seus-bilhetes">Outros bilhetes: {c.bilhetes.slice(1).map(b => <a key={b.id} className="link" href={`#/bilhete/${b.id}`}>{b.presentes?.join(', ')}</a>)}</p>}
        <a className="link" href="#/presentes">Voltar aos presentes</a>
      </div>
      <div className={`bilhete-pecas${fixo.current.length > 1 ? ' varias' : ''}`}>{fixo.current.slice(0, 4).map(i => <Peca key={i.p.id} nome={i.p.nome} cor={1} />)}</div>
    </section>
  )
  return (
    <section className="lista pagina" aria-labelledby="titulo-lista">
      <h1 id="titulo-lista">Minha lista</h1>
      {estado === 'carregando' && <p className="aviso" role="status">Carregando sua lista…</p>}
      {(estado === 'erro' || estado === 'desconectado') && <p className="aviso" role="alert">Não foi possível carregar os presentes. Confira sua internet. <button type="button" className="link" onClick={recarregar}>Tentar de novo</button></p>}
      {estado === 'pronto' && !itens.length && <div className="lista-vazia">
        <p>Sua lista está vazia. Escolha uma ou várias peças e reserve todas de uma vez.</p>
        {bilhetes.length > 0 && <p className="seus-bilhetes">Seus bilhetes: {bilhetes.map(b => <a key={b.id} className="link" href={`#/bilhete/${b.id}`}>{b.titulo}</a>)}</p>}
        <div className="acoes"><a className="botao" href="#/presentes">Ver os presentes</a><a className="link" href="#/casa">Explorar a casa</a></div>
      </div>}
      {itens.length > 0 && <div className="lista-corpo">
        <ul className="lista-itens">
          {itens.map(({ p, qtd }) => {
            const saldo = restantes(p), falta = !c.incerto && saldo < qtd
            return (
              <li key={p.id} className={falta ? 'falta' : ''}>
                <Peca nome={p.nome} cor={corDe(p)} />
                <div>
                  <h2>{p.nome}</h2>
                  <p>{p.categoria}{p.centavos && `, ${reais(p.centavos)} cada`}</p>
                  {falta ? <p className="erro" role="alert">{saldo ? `Agora só ${saldo === 1 ? 'resta 1' : `restam ${saldo}`}.` : 'Outra pessoa já escolheu.'}</p> : <p>{textoDisponivel(p)}</p>}
                </div>
                <div className="lista-acoes">
                  {saldo > 0 && falta ? <button type="button" className="link" onClick={() => porNaLista(p.id, saldo)}>Ficar com {saldo}</button>
                    : (saldo > 1 || qtd > 1) && !falta && <Quantidade nome={p.nome} valor={qtd} max={Math.max(saldo, qtd)} travado={travado} mudar={q => { porNaLista(p.id, q); c.setErro('') }} />}
                  <button type="button" className="link" disabled={travado} onClick={() => { porNaLista(p.id, 0); c.setErro('') }} aria-label={`Tirar ${p.nome} da lista`}>Tirar</button>
                </div>
              </li>
            )
          })}
        </ul>
        <form className="papel formulario lista-fecho" onSubmit={enviar} noValidate>
          <p className="lista-total">{unidades === 1 ? '1 peça' : `${unidades} peças`}</p>
          {soma > 0 && <p>Valor de referência: {reais(soma)}{comPreco.length < itens.length && ', só dos presentes com valor informado'}</p>}
          <p>Os presentes só ficam reservados para você depois de confirmar.</p>
          <label className="campo">Seu nome
            <input name="nome" autoComplete="name" maxLength={120} value={nome} disabled={travado} aria-describedby={c.erro ? 'erro-lista' : undefined} onChange={e => { setNome(e.target.value); c.setErro('') }} /></label>
          {faltam.length > 0 && <p className="erro">Ajuste os itens marcados para continuar.</p>}
          {c.erro && <p className="erro" id="erro-lista" role="alert">{c.erro}</p>}
          <button className="botao" disabled={c.enviando || faltam.length > 0}>{c.enviando ? 'Reservando…' : unidades === 1 ? 'Reservar 1 peça' : `Reservar ${unidades} peças`}</button>
          <a className="link" href="#/presentes">Continuar escolhendo</a>
        </form>
      </div>}
    </section>
  )
}
