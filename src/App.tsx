import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Cabecalho } from './components/Cabecalho'
import { BarraLista } from './components/BarraLista'
import { Reserva } from './components/Reserva'
import { Rodape } from './components/Encerramento'
import { Ctx } from './contexto'
import { useRota } from './hooks/rota'
import { useCatalogo } from './hooks/useCatalogo'
import { carregarSite } from './lib/api'
import { gravarLista, guardarBilhete, lerBilhetes, lerLista } from './lib/local'
import { Inicio } from './pages/Inicio'

const Presentes = lazy(() => import('./pages/Presentes'))
const Cofrinho = lazy(() => import('./pages/Cofrinho'))
const Lista = lazy(() => import('./pages/Lista'))
const Mural = lazy(() => import('./pages/Mural'))
const PaginaBilhete = lazy(() => import('./pages/Bilhete'))
const Painel = lazy(() => import('./pages/Painel'))

const TITULOS = { inicio: '', casa: '', presentes: 'Presentes', cofrinho: 'Cofrinho dos Sonhos', mural: 'Mural de Carinho', lista: 'Minha lista', bilhete: 'Bilhete', painel: 'Painel' }

export default function App() {
  const { pagina, parte } = useRota()
  const { presentes, estado, desatualizado, recarregar } = useCatalogo()
  const [aberto, setAberto] = useState<boolean | null>(null)
  const [bilhetes, setBilhetes] = useState(lerBilhetes)
  const [escolhidoId, setEscolhidoId] = useState<string | null>(null)
  const [lista, setLista] = useState(lerLista)
  const principal = useRef<HTMLElement>(null)
  const primeira = useRef(true)
  // Lido sempre do catálogo atual: se alguém reservar antes, o diálogo aberto também muda.
  const escolhido = presentes.find(p => p.id === escolhidoId) ?? null

  useEffect(() => { gravarLista(lista) }, [lista])
  useEffect(() => { void carregarSite().then(setAberto) }, [])
  useEffect(() => {
    document.title = `${TITULOS[pagina] ? `${TITULOS[pagina]} | ` : ''}Tayanne & Mikael`
    if (pagina === 'casa') document.getElementById('casa')?.scrollIntoView()
    else if (pagina === 'inicio' && !primeira.current) scrollTo({ top: 0 })
    else if (!primeira.current) principal.current?.focus({ preventScroll: true })
    primeira.current = false
  }, [pagina])

  const valor = useMemo(() => ({
    presentes, estado, desatualizado, aberto, bilhetes, recarregar: () => void recarregar(),
    guardar: (b: Parameters<typeof guardarBilhete>[0]) => setBilhetes(guardarBilhete(b)),
    escolher: (p: { id: string }) => { setEscolhidoId(p.id); void recarregar() },
    lista,
    porNaLista: (id: string, qtd: number) => setLista(l => { const { [id]: _, ...resto } = l; return qtd > 0 ? { ...resto, [id]: qtd } : resto }),
    esvaziar: (ids: string[]) => setLista(l => Object.fromEntries(Object.entries(l).filter(([id]) => !ids.includes(id)))),
  }), [presentes, estado, desatualizado, aberto, bilhetes, lista, recarregar])

  if (pagina === 'painel') return <Suspense fallback={<p className="aviso-pagina">Abrindo o painel…</p>}><Painel /></Suspense>
  return (
    <Ctx.Provider value={valor}>
      <Cabecalho pagina={pagina} />
      <main ref={principal} tabIndex={-1}>
        <Suspense fallback={<p className="aviso-pagina" role="status">Carregando…</p>}>
          {pagina === 'presentes' ? <Presentes /> : pagina === 'cofrinho' ? <Cofrinho /> : pagina === 'mural' ? <Mural parte={parte} />
            : pagina === 'lista' ? <Lista /> : pagina === 'bilhete' ? <PaginaBilhete id={parte} /> : <Inicio />}
        </Suspense>
      </main>
      <Rodape />
      {pagina !== 'lista' && <BarraLista />}
      <Reserva presente={escolhido} fechar={() => setEscolhidoId(null)} />
    </Ctx.Provider>
  )
}
