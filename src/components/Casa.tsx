import { useEffect, useRef, useState, type CSSProperties } from 'react'
import maquete from '../config/maquete.json'
import { useSite } from '../config/site'
import { useCasa } from '../contexto'
import { semMovimento } from '../hooks/movimento'
import { AMBIENTES, corDe, pecaDe, restantes, textoDisponivel, type Ambiente, type Presente } from '../lib/presentes'

type Caixa = [number, number, number, number]
const PECAS = maquete.pecas as unknown as Record<string, { ambiente: Ambiente; caixa: Caixa; ponto: [number, number] }>
const SALAS = maquete.ambientes as unknown as Record<Ambiente, Caixa>
const ORDEM: Ambiente[] = ['sala', 'cozinha', 'jantar', 'quarto', 'banheiro', 'lavanderia']
const pct = (n: number) => `${(n * 100).toFixed(3)}%`

/** Posição de uma caixa dentro de outra, em porcentagem. */
function dentro([a, b, c, d]: Caixa, [x0, y0, x1, y1]: Caixa = [0, 0, 1, 1]): CSSProperties {
  const w = x1 - x0, h = y1 - y0
  return { left: pct((a - x0) / w), top: pct((b - y0) / h), width: pct((c - a) / w), height: pct((d - b) / h) }
}
const lugar = (slug: string, sala: Caixa) => ({ ...dentro(PECAS[slug].caixa, sala), '--x': pct(PECAS[slug].ponto[0]), '--y': pct(PECAS[slug].ponto[1]) }) as CSSProperties
function Cor({ slug, cor, sala }: { slug: string; cor: number; sala?: Caixa }) {
  return <img className="casa-cor" src={`/img/casa/${slug}.webp`} alt="" style={{ ...dentro(PECAS[slug].caixa, sala), opacity: cor }} decoding="async" />
}

/** A casa inteira, já com a cor das peças reservadas no banco. */
export function CasaImagem({ alt, prioridade }: { alt: string; prioridade?: boolean }) {
  const { presentes } = useCasa()
  const { luz } = useSite()
  return (
    <div className={`casa-imagem luz-${luz}`}>
      <img src="/img/casa.webp" width={1600} height={Math.round(1600 / maquete.proporcao)} alt={alt} loading={prioridade ? 'eager' : 'lazy'} decoding="async" />
      {presentes.map(p => { const s = pecaDe(p.nome), c = corDe(p); return s && PECAS[s] && c > 0 ? <Cor key={p.id} slug={s} cor={c} /> : null })}
    </div>
  )
}

export function Casa() {
  const { presentes, estado } = useCasa()
  const [sala, setSala] = useState<Ambiente | null>(null)
  const palco = useRef<HTMLDivElement>(null)
  const usou = useRef(false)
  const doAmbiente = (a: Ambiente) => presentes.filter(p => p.ambiente === a)
  const ir = (a: Ambiente | null) => { usou.current = true; setSala(a) }

  useEffect(() => {
    if (!usou.current || !palco.current) return
    const r = palco.current.getBoundingClientRect()
    if (r.top < 0 || r.top > innerHeight * .16) palco.current.scrollIntoView({ behavior: semMovimento() ? 'auto' : 'smooth', block: 'start' })
  }, [sala])

  const c = sala ? SALAS[sala] : null
  const aproximar = c ? { transformOrigin: `${pct((c[0] + c[2]) / 2)} ${pct((c[1] + c[3]) / 2)}` } : undefined
  return (
    <section id="casa" className="casa" aria-labelledby="titulo-casa">
      <div className="casa-topo">
        <h2 id="titulo-casa">Nossa casa</h2>
        <p>Entre em um ambiente e toque em uma peça. O que ainda está em gesso espera por alguém; o que já foi presenteado aparece em verde-sálvia.</p>
      </div>
      <div className="casa-ambientes" role="group" aria-label="Ambientes">
        <button type="button" aria-pressed={!sala} onClick={() => ir(null)}>Casa inteira</button>
        {ORDEM.map(a => <button type="button" key={a} aria-pressed={sala === a} onClick={() => ir(a)}>{AMBIENTES[a]}</button>)}
      </div>
      <div className={`palco${sala ? ' perto' : ''}`} ref={palco}>
        <div className="palco-casa" style={aproximar}>
          <CasaImagem alt="Casa em corte, com seis ambientes" />
          {ORDEM.map(a => {
            const livres = doAmbiente(a).filter(p => restantes(p) > 0).length
            return (
              <button type="button" key={a} className="ambiente" style={dentro(SALAS[a])} onClick={() => ir(a)}
                aria-label={`${AMBIENTES[a]}${estado === 'pronto' ? `, ${livres} ${livres === 1 ? 'presente disponível' : 'presentes disponíveis'}` : ''}`}><span>{AMBIENTES[a]}</span></button>
            )
          })}
        </div>
        {sala && <Ambiente key={sala} sala={sala} lista={doAmbiente(sala)} />}
      </div>
      {estado === 'carregando' && <p className="aviso" role="status">Carregando as peças…</p>}
      {(estado === 'erro' || estado === 'desconectado') && <p className="aviso">As peças não puderam ser carregadas agora. Você ainda pode passear pelos ambientes.</p>}
    </section>
  )
}

function Ambiente({ sala, lista }: { sala: Ambiente; lista: Presente[] }) {
  const { escolher, lista: minha } = useCasa()
  const { luz, marcadores } = useSite()
  const c = SALAS[sala]
  const rolo = useRef<HTMLDivElement>(null)
  useEffect(() => { const r = rolo.current; if (r) r.scrollLeft = (r.scrollWidth - r.clientWidth) / 2 }, [])
  const proporcao = (c[2] - c[0]) / (c[3] - c[1]) * maquete.proporcao
  const comPeca = lista.map(p => ({ p, slug: pecaDe(p.nome) })).filter((x): x is { p: Presente; slug: string } => Boolean(x.slug && PECAS[x.slug]?.ambiente === sala))
  return (
    <div className="ambiente-perto">
      <div className="ambiente-rolo" ref={rolo} tabIndex={-1}>
        <div className={`ambiente-cena luz-${luz}`} style={{ '--prop': proporcao } as CSSProperties}>
          <img src={`/img/casa/sala-${sala}.webp`} alt={`${AMBIENTES[sala]} em maquete`} decoding="async" />
          {comPeca.map(({ p, slug }) => corDe(p) > 0 && <Cor key={p.id} slug={slug} cor={corDe(p)} sala={c} />)}
          {comPeca.map(({ p, slug }) => (
            <button type="button" key={p.id} className={`objeto${restantes(p) ? '' : ' reservado'}${minha[p.id] ? ' na-lista' : ''}${marcadores ? '' : ' sem-marca'}`} style={lugar(slug, c)} onClick={() => escolher(p)}
              aria-label={`${p.nome}, ${textoDisponivel(p).toLowerCase()}${minha[p.id] ? ', na sua lista' : ''}`}><span>{p.nome}</span></button>
          ))}
          {sala === 'sala' && <a className="objeto cofre" href="#/cofrinho" style={lugar('porquinho', c)} aria-label="Cofrinho dos Sonhos"><span>Cofrinho dos Sonhos</span></a>}
        </div>
      </div>
      <ul className="ambiente-lista" aria-label={`Presentes: ${AMBIENTES[sala]}`}>
        {lista.map(p => <li key={p.id} className={restantes(p) ? '' : 'reservado'}><button type="button" onClick={() => escolher(p)}><b>{p.nome}</b><span>{minha[p.id] ? 'Na sua lista' : textoDisponivel(p)}</span></button></li>)}
      </ul>
    </div>
  )
}
