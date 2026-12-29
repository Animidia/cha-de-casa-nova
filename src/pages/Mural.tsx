import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { CartaoMensagem, CATEGORIAS } from '../components/CartaoMensagem'
import { useSite } from '../config/site'
import { useCasa } from '../contexto'
import { enviarMensagem, lerMensagem, lerMensagens, type Mensagem } from '../lib/api'

const POR = 9
const CONVITES: [string, string, string][] = [
  ['Como você conheceu o casal?', 'lembranca', 'Conheci a Tayanne e o Mikael quando…'],
  ['Qual lembrança marcou vocês?', 'lembranca', 'Nunca esqueci o dia em que…'],
  ['Tem uma história engraçada?', 'engracada', 'Até hoje rimos daquela vez em que…'],
  ['Qual foi um momento especial?', 'lembranca', 'Um momento que guardo com carinho é…'],
  ['O que você deseja para o futuro deles?', 'desejo', 'Que nesta casa nunca falte…'],
]
const VAZIO = { nome: '', mensagem: '', relacao: '', historia: '', categoria: '' }

export default function Mural({ parte }: { parte: string }) {
  const { aberto } = useCasa()
  const { textos } = useSite()
  const [lista, setLista] = useState<Mensagem[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [pagina, setPagina] = useState(0)
  const [antigas, setAntigas] = useState(false)
  const [erro, setErro] = useState('')
  const [unica, setUnica] = useState<Mensagem | null>(null)
  const [f, setF] = useState(VAZIO)
  const [dica, setDica] = useState('')
  const [estado, setEstado] = useState<'pronto' | 'enviando' | 'enviado'>('pronto')
  const [erroForm, setErroForm] = useState('')
  const pedido = useRef(crypto.randomUUID())
  const caixa = useRef<HTMLFormElement>(null)
  const topo = useRef<HTMLDivElement>(null)

  const carregar = useCallback(async () => {
    const r = await lerMensagens({ pagina, porPagina: POR, antigas })
    if (r.ok) { setLista(r.dado.lista); setTotal(r.dado.total); setErro('') } else setErro(r.mensagem)
  }, [pagina, antigas])
  useEffect(() => { if (aberto) void carregar() }, [aberto, carregar])
  useEffect(() => { setUnica(null); if (aberto && /^[0-9a-f-]{36}$/i.test(parte)) void lerMensagem(parte).then(setUnica) }, [aberto, parte])

  const mudar = (k: keyof typeof VAZIO) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setErroForm('') }
  function convidar([, categoria, texto]: typeof CONVITES[number]) {
    setEstado('pronto'); setF(x => ({ ...x, categoria })); setDica(texto)
    requestAnimationFrame(() => { caixa.current?.scrollIntoView({ block: 'center' }); caixa.current?.querySelector<HTMLElement>('[name=historia]')?.focus({ preventScroll: true }) })
  }
  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (estado === 'enviando') return
    if (f.nome.trim().length < 2) { setErroForm('Escreva seu nome, com pelo menos 2 letras.'); return }
    if (f.mensagem.trim().length < 2) { setErroForm('Escreva sua mensagem.'); return }
    setEstado('enviando'); setErroForm('')
    const r = await enviarMensagem(f, pedido.current)
    if (r.ok) { setEstado('enviado'); setF(VAZIO); pedido.current = crypto.randomUUID() } else { setEstado('pronto'); setErroForm(r.mensagem) }
  }
  const paginas = Math.ceil((total ?? 0) / POR)
  const ir = (n: number) => { setPagina(n); topo.current?.scrollIntoView() }

  return (
    <section className="mural pagina" aria-labelledby="titulo-mural">
      <div className="secao-topo"><h1 id="titulo-mural">Palavras que ficam.</h1><p>{textos.mural}</p></div>
      {aberto === false && <p className="abre-breve">O Mural de Carinho abre em breve.</p>}
      {unica && <div className="mural-unica"><CartaoMensagem m={unica} /><a className="link" href="#/mural">Ver todas as mensagens</a></div>}
      {aberto && <>
        <div className="mural-escrever">
          <div>
            <h2>Memórias que queremos guardar</h2>
            <ul className="convites">{CONVITES.map(c => <li key={c[0]}><button type="button" onClick={() => convidar(c)}>{c[0]}</button></li>)}</ul>
          </div>
          {estado === 'enviado' ? <div className="papel" role="status">
            <p className="obrigado">Obrigado por deixar um pedacinho da sua história com a gente!</p>
            <p>Tayanne e Mikael vão ler sua mensagem antes de ela aparecer no mural.</p>
            <button type="button" className="link" onClick={() => setEstado('pronto')}>Escrever outra mensagem</button>
          </div> : <form className="papel formulario" ref={caixa} onSubmit={enviar} noValidate>
            <label className="campo">Seu nome<input autoComplete="name" maxLength={120} value={f.nome} onChange={mudar('nome')} /></label>
            <label className="campo">Sua mensagem<textarea rows={3} maxLength={1000} value={f.mensagem} onChange={mudar('mensagem')} /></label>
            <label className="campo">Sua relação com o casal (opcional)<input maxLength={80} placeholder="Prima, colega de trabalho, vizinho…" value={f.relacao} onChange={mudar('relacao')} /></label>
            <label className="campo">Uma história ou lembrança (opcional)<textarea name="historia" rows={3} maxLength={3000} placeholder={dica} value={f.historia} onChange={mudar('historia')} /></label>
            <label className="campo">Categoria (opcional)<select value={f.categoria} onChange={mudar('categoria')}><option value="">Sem categoria</option>{Object.entries(CATEGORIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            {erroForm && <p className="erro" role="alert">{erroForm}</p>}
            <button className="botao" disabled={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Compartilhar minha mensagem'}</button>
          </form>}
        </div>
        <div className="mural-topo" ref={topo}>
          <h2>Mensagens</h2>
          {(total ?? 0) > 1 && <label>Ordenar <select value={antigas ? 'a' : 'r'} onChange={e => { setAntigas(e.target.value === 'a'); setPagina(0) }}><option value="r">Mais recentes</option><option value="a">Mais antigas</option></select></label>}
        </div>
        {erro && <p className="aviso" role="alert">{erro} <button type="button" className="link" onClick={() => void carregar()}>Tentar de novo</button></p>}
        {total === 0 && <p className="aviso">Este livro ainda está em branco. A primeira página pode ser sua.</p>}
        <div className="mural-lista">{lista.map(m => <CartaoMensagem key={m.id} m={m} />)}</div>
        {paginas > 1 && <nav className="paginas" aria-label="Páginas do mural">
          <button type="button" className="link" disabled={!pagina} onClick={() => ir(pagina - 1)}>Anterior</button>
          <span>Página {pagina + 1} de {paginas}</span>
          <button type="button" className="link" disabled={pagina + 1 >= paginas} onClick={() => ir(pagina + 1)}>Próxima</button>
        </nav>}
      </>}
    </section>
  )
}
