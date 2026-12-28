import { useState } from 'react'
import { ArrowRight, Heart, Search, X } from 'lucide-react'
import './styles.css'

const items = [
  ['Airfryer tipo forno','Eletrodomésticos','Para nossas receitas.'],
  ['Liquidificador','Eletrodomésticos','Um essencial para a cozinha.'],
  ['Chaleira elétrica','Eletrodomésticos','Para nossos momentos de café.'],
  ['Sanduicheira','Eletrodomésticos','Praticidade para o dia a dia.'],
  ['Micro-ondas','Eletrodomésticos','Mais praticidade para a rotina.'],
  ['Jogo de panelas','Cozinha','Para preparar muitas histórias.'],
  ['Utensílios de cozinha','Cozinha','Conchas, espátulas e similares.'],
  ['Pratos brancos','Mesa posta','Conjunto ou unidades.'],
  ['Talheres sem cabo','Mesa posta','Para servir com carinho.'],
  ['Xícaras brancas','Mesa posta','Para compartilhar um café.'],
  ['Copos de vidro','Mesa posta','Conjunto ou unidades.'],
  ['Jarra de suco','Mesa posta','Para receber com carinho.'],
  ['Roupa de cama de casal','Quarto & banho','Conforto para nosso cantinho.'],
  ['Travesseiro','Quarto & banho','Um toque a mais de aconchego.'],
  ['Almofadas de sofá','Sala','Para deixar a sala acolhedora.'],
  ['Tapete','Sala','Para completar nosso espaço.'],
  ['Ventilador','Conforto','Para os dias mais quentes.'],
  ['Kit de limpeza','Organização','Vassoura, rodo, balde e panos.'],
  ['Varal de roupas','Lavanderia','Para organizar a lavanderia.'],
  ['Ferro de passar','Lavanderia','Um aliado na rotina.']
] as const

export default function App() {
  const [filter,setFilter] = useState('Todos')
  const [search,setSearch] = useState('')
  const [chosen,setChosen] = useState<string | null>(null)
  const [name,setName] = useState('')
  const [ticket,setTicket] = useState<{name:string;gift:string}|null>(null)
  const categories = ['Todos',...Array.from(new Set(items.map(x=>x[1])))]
  const visible = items.filter(x=>(filter==='Todos'||x[1]===filter)&&x[0].toLowerCase().includes(search.toLowerCase()))
  return <main>
    <nav><a className="brand" href="#"><span className="monogram">T<span>&</span>M</span> TAYANNE & MIKAEL</a><a href="#presentes">Lista de presentes <ArrowRight size={15}/></a></nav>
    <header className="hero">
      <div><small className="eyebrow">UM NOVO CAPÍTULO, UM LAR PARA CHAMAR DE NOSSO</small><h1>Nosso novo lar,<br/><em>novas histórias.</em></h1>
      <p>Cada detalhe ganha significado quando compartilhado com pessoas especiais. Queremos celebrar esse começo ao lado de quem faz parte da nossa história.</p>
      <a className="cta" href="#presentes">Escolher um presente <ArrowRight size={16}/></a>
      <div className="details"><span><small>DATA</small>08 janeiro 2027</span><span><small>LOCAL</small>Condomínio Ferrazzi · São Luís/MA</span></div></div>
      <div className="art"><div className="sun"></div><div className="vase">✳</div><i>um cantinho feito de afeto</i></div>
    </header>
    <section className="note"><Heart size={17}/><p>Cada pessoa foi escolhida a dedo para fazer parte da construção do nosso cantinho. Será uma alegria celebrar esse momento com você!</p><small>Com carinho, Tayanne & Mikael</small></section>
    <section id="presentes" className="catalog"><div className="heading"><div><small className="eyebrow">COMO VOCÊ PODE PARTICIPAR</small><h2>Lista de <em>presentes</em></h2><p>Escolha um mimo para fazer parte do nosso novo lar.</p></div><strong>20 <small>ideias para nosso lar</small></strong></div>
    <div className="filters"><label><Search size={16}/><input placeholder="Buscar presente..." value={search} onChange={e=>setSearch(e.target.value)}/></label><div>{categories.map(c=><button className={filter===c?'active':''} key={c} onClick={()=>setFilter(c)}>{c}</button>)}</div></div>
    <div className="grid">{visible.map((x,i)=><article key={x[0]}><div className="visual"><span>{['✳','◌','♨','▤','▦','◉','⌁','◯'][i%8]}</span><small>{x[1]}</small></div><section><h3>{x[0]}</h3><p>{x[2]}</p><button onClick={()=>setChosen(x[0])}>Escolher <ArrowRight size={14}/></button></section></article>)}</div></section>
    <footer><div className="monogram">T<span>&</span>M</div><p>Um lar se constrói com amor — e com pessoas especiais.</p><small>TAYANNE & MIKAEL · 08.01.2027</small></footer>
    {chosen&&<div className="overlay" onClick={()=>setChosen(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setChosen(null)}><X/></button><small className="eyebrow">UMA ESCOLHA CHEIA DE CARINHO</small><h2>{chosen}</h2><p>Informe seu nome para gerar um bilhete de compromisso.</p><input value={name} onChange={e=>setName(e.target.value)} placeholder="Seu nome"/><button className="cta full" disabled={!name.trim()} onClick={()=>{setTicket({name:name.trim(),gift:chosen});setChosen(null);setName('')}}>Confirmar escolha <ArrowRight size={15}/></button><small className="disclaimer">Demonstração visual: reservas ainda não estão conectadas ao banco.</small></div></div>}
    {ticket&&<div className="overlay" onClick={()=>setTicket(null)}><div className="modal ticket" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setTicket(null)}><X/></button><Heart/><small className="eyebrow">UM PRESENTE, UM GESTO DE AFETO</small><h2>Combinado,<br/><em>{ticket.name}!</em></h2><p>Você escolheu presentear Tayanne & Mikael com:</p><h3>{ticket.gift}</h3><p>Chá de Casa Nova · 08 de janeiro de 2027</p><button className="cta full" onClick={()=>window.print()}>Imprimir / salvar bilhete</button></div></div>}
  </main>
}