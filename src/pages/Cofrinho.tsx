import { useRef, useState, type FormEvent } from 'react'
import { SomaCofre } from '../components/Chamadas'
import { Porquinho, usePorquinho } from '../components/Porquinho'
import { useSite } from '../config/site'
import { useCasa } from '../contexto'
import { avisarPix, criarContribuicao } from '../lib/api'
import { centavosDe, copiar, reais } from '../lib/formato'

const VALORES = [3000, 5000, 10000, 15000]
type Registro = { id: string; centavos: number }

export default function Cofrinho() {
  const { aberto, guardar } = useCasa()
  const { textos } = useSite()
  const estado = usePorquinho(aberto)
  const pedido = useRef(crypto.randomUUID())
  const [valor, setValor] = useState<number | 'outro' | null>(null)
  const [outro, setOutro] = useState('')
  const [nome, setNome] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [registro, setRegistro] = useState<Registro | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const centavos = valor === 'outro' ? centavosDe(outro) : valor
    if (!centavos || centavos < 100 || centavos > 10_000_000) { setErro(valor === 'outro' ? 'Escreva um valor a partir de R$ 1, como 80 ou 80,50.' : 'Escolha um valor.'); return }
    if (nome.trim().length < 2) { setErro('Escreva seu nome, com pelo menos 2 letras.'); return }
    if (enviando) return
    setEnviando(true); setErro('')
    const r = await criarContribuicao(nome.trim(), centavos, mensagem.trim(), pedido.current)
    setEnviando(false)
    if (!r.ok) { setErro(r.mensagem); return }
    guardar({ id: r.dado, tipo: 'money', titulo: `Cofrinho, ${reais(centavos)}` })
    setRegistro({ id: r.dado, centavos })
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <section className="cofre pagina" aria-labelledby="titulo-cofrinho">
      <div className="cofre-porco"><Porquinho estado={estado} /></div>
      <div className="cofre-lado">
        {registro ? <Pix r={registro} outra={() => { pedido.current = crypto.randomUUID(); setRegistro(null); setValor(null); setOutro(''); setMensagem('') }} /> : <>
          <h1 id="titulo-cofrinho">Não sabe o que dar?</h1>
          <p className="cofre-sub">Presenteie com dinheiro.</p>
          <p>{textos.cofrinho}</p>
          <SomaCofre estado={estado} />
          {aberto === false && <p className="abre-breve">O Cofrinho dos Sonhos abre em breve.</p>}
          {aberto && <form onSubmit={enviar} noValidate className="formulario">
            <fieldset className="valores">
              <legend>Valor</legend>
              {VALORES.map(v => <label key={v}><input type="radio" name="valor" checked={valor === v} onChange={() => { setValor(v); setErro('') }} /><span>{reais(v)}</span></label>)}
              <label><input type="radio" name="valor" checked={valor === 'outro'} onChange={() => { setValor('outro'); setErro('') }} /><span>Outro valor</span></label>
            </fieldset>
            {valor === 'outro' && <label className="campo">Quanto? (R$)<input inputMode="decimal" autoFocus value={outro} onChange={e => { setOutro(e.target.value); setErro('') }} /></label>}
            <label className="campo">Seu nome<input autoComplete="name" maxLength={120} value={nome} onChange={e => { setNome(e.target.value); setErro('') }} /></label>
            <label className="campo">Recado para o casal (opcional)<textarea rows={2} maxLength={500} value={mensagem} onChange={e => setMensagem(e.target.value)} /></label>
            {erro && <p className="erro" role="alert">{erro}</p>}
            <button className="botao" disabled={enviando}>{enviando ? 'Registrando…' : 'Continuar para o Pix'}</button>
            <p className="miudo">O pagamento é feito no aplicativo do seu banco. O site não recebe dinheiro nem pede dados bancários.</p>
          </form>}
        </>}
      </div>
    </section>
  )
}

function Pix({ r, outra }: { r: Registro; outra: () => void }) {
  const s = useSite()
  const [copiado, setCopiado] = useState<boolean | null>(null)
  const [avisado, setAvisado] = useState(false)
  const [erro, setErro] = useState('')
  return <>
    <h1 id="titulo-cofrinho">Contribua com nosso lar.</h1>
    <dl className="resumo pix">
      <div><dt>Valor</dt><dd>{reais(r.centavos)}</dd></div>
      <div><dt>Titular</dt><dd>{s.pixTitular}</dd></div>
      <div><dt>Banco</dt><dd>{s.pixBanco}</dd></div>
      <div><dt>Chave Pix</dt><dd className="pix-chave">{s.pixChave}</dd></div>
    </dl>
    <button type="button" className="botao" onClick={() => void copiar(s.pixChave).then(setCopiado)}>Copiar chave Pix</button>
    <p role="status" className="pix-aviso">{copiado ? 'Chave Pix copiada! Agora é só abrir o aplicativo do seu banco e realizar a transferência.' : copiado === false ? 'Não foi possível copiar. Selecione a chave acima e copie.' : ''}</p>
    <ol className="passos">
      <li>Abra o aplicativo do seu banco e escolha Pix.</li>
      <li>Escolha pagar por chave e cole o e-mail.</li>
      <li>Digite o valor: {reais(r.centavos)}.</li>
      <li>Confira se o destinatário é {s.pixTitular}, {s.pixBanco}, e conclua a transferência.</li>
    </ol>
    {avisado ? <div className="nota" role="status">
      <p>Aviso enviado. Tayanne e Mikael vão conferir o extrato e, depois da confirmação, o porquinho cresce e seu bilhete é liberado.</p>
      <a className="link" href={`#/bilhete/${r.id}`}>Acompanhar meu bilhete</a>
    </div> : <button type="button" className="link" onClick={() => void avisarPix(r.id).then(x => x.ok ? (setErro(''), setAvisado(true)) : setErro(x.mensagem))}>Já fiz o Pix</button>}
    {erro && <p className="erro" role="alert">{erro}</p>}
    <button type="button" className="link" onClick={outra}>Registrar outra contribuição</button>
  </>
}
