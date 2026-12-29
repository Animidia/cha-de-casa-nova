import { useState } from 'react'
import { Cabecalho } from './components/Cabecalho'
import { Carta } from './components/Carta'
import { Catalogo } from './components/Catalogo'
import { Contagem } from './components/Contagem'
import { Encerramento } from './components/Encerramento'
import { Entrada } from './components/Entrada'
import { Local } from './components/Local'
import { Reserva } from './components/Reserva'
import { useCatalogo } from './hooks/useCatalogo'
import { guardarBilhete, lerBilhetes, type Bilhete } from './lib/bilhete'

export default function App() {
  const { presentes, estado, desatualizado, recarregar } = useCatalogo()
  const [escolhidoId, setEscolhidoId] = useState<string | null>(null)
  const [bilhete, setBilhete] = useState<Bilhete | null>(null)
  const [bilhetes, setBilhetes] = useState(lerBilhetes)
  // Sempre lido do catálogo atual: se alguém reservar antes, o diálogo aberto também muda.
  const escolhido = presentes.find(p => p.id === escolhidoId) ?? null
  const atualizar = () => void recarregar()

  return <>
    <a className="pular" href="#presentes">Ir para a lista de presentes</a>
    <Cabecalho />
    <main>
      <Entrada />
      <Carta />
      <Contagem />
      <Local />
      <Catalogo presentes={presentes} estado={estado} desatualizado={desatualizado} bilhetes={bilhetes} recarregar={atualizar}
        escolher={p => { setEscolhidoId(p.id); atualizar() }} abrirBilhete={setBilhete} />
      <Encerramento />
    </main>
    <Reserva presente={escolhido} bilhete={bilhete} bilhetes={bilhetes} atualizar={atualizar}
      confirmar={b => { setBilhetes(guardarBilhete(b)); setBilhete(b) }}
      fechar={() => { setEscolhidoId(null); setBilhete(null) }} />
  </>
}
