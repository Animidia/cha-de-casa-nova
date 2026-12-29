import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { semMovimento } from '../hooks/movimento'
import { lerPorquinho, type Porquinho as Estado } from '../lib/api'
import { supabase } from '../lib/supabase'

/** Estado público do cofrinho: calculado no banco só com contribuições confirmadas, e atualizado em tempo real. */
export function usePorquinho(aberto: boolean | null) {
  const [e, setE] = useState<Estado | null>(null)
  useEffect(() => {
    if (!aberto || !supabase) return
    const cliente = supabase, ler = () => void lerPorquinho().then(v => v && setE(v))
    ler()
    const canal = cliente.channel(`cofrinho-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'piggy_state' }, ler).subscribe(s => { if (s === 'SUBSCRIBED') ler() })
    const volta = () => { if (document.visibilityState === 'visible') ler() }
    document.addEventListener('visibilitychange', volta)
    return () => { document.removeEventListener('visibilitychange', volta); void cliente.removeChannel(canal) }
  }, [aberto])
  return e
}

/** Porquinho de cerâmica. O tamanho e a cor vêm de `growth` (0 a 1); as moedas representam contribuições já confirmadas. */
export function Porquinho({ estado }: { estado: Estado | null }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visto, setVisto] = useState(false)
  const [moeda, setMoeda] = useState(0)
  const [mostrado, setMostrado] = useState(0)
  const contagem = useRef(0)
  useEffect(() => {
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setVisto(true); io.disconnect() } }, { threshold: .5 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!visto || !estado) return
    const novas = estado.confirmed_count - contagem.current; contagem.current = estado.confirmed_count
    if (novas <= 0 || semMovimento()) { setMostrado(estado.growth); return }
    setMoeda(m => m + 1)
    const t = setTimeout(() => setMostrado(estado.growth), 950)
    return () => clearTimeout(t)
  }, [visto, estado])
  return (
    <div className="porquinho" ref={ref} style={{ '--g': mostrado } as CSSProperties}>
      <div className="porquinho-corpo">
        <div className="porquinho-pulo" key={moeda} data-moeda={moeda > 0 || undefined}>
          <img src="/img/porquinho-gesso.webp" width={770} height={610} alt="Cofrinho em forma de porquinho, de cerâmica marfim" loading="lazy" decoding="async" />
          <img className="porquinho-cor" src="/img/porquinho-salvia.webp" width={770} height={610} alt="" loading="lazy" decoding="async" />
          {moeda > 0 && <span className="fenda"><img src="/img/moeda.webp" width={200} height={200} alt="" /></span>}
        </div>
      </div>
    </div>
  )
}
