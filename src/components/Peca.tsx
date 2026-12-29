import { imagemDe, pecaDe } from '../lib/presentes'

/** Peça da maquete: gesso enquanto disponível, sálvia conforme é reservada (cor de 0 a 1). */
export function Peca({ nome, cor, className }: { nome: string; cor: number; className?: string }) {
  const peca = pecaDe(nome)
  return (
    <div className={`peca${cor === 1 ? ' colorida' : ''} ${className ?? ''}`}>
      {peca ? <>
        <img src={imagemDe(peca, 'gesso')} alt="" width={616} height={770} loading="lazy" decoding="async" />
        <img className="peca-cor" src={imagemDe(peca, 'salvia')} alt="" width={616} height={770} loading="lazy" decoding="async" style={{ opacity: cor }} />
      </> : <span className="peca-letra" aria-hidden="true">{nome.charAt(0)}</span>}
    </div>
  )
}
