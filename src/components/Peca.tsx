import { imagemDe, pecaDe } from '../lib/presentes'

/** Peça da maquete: gesso enquanto disponível, sálvia quando alguém a escolhe. */
export function Peca({ nome, colorida, className }: { nome: string; colorida: boolean; className?: string }) {
  const peca = pecaDe(nome)
  return (
    <div className={`peca${colorida ? ' colorida' : ''} ${className ?? ''}`}>
      {peca ? <>
        <img src={imagemDe(peca, 'gesso')} alt="" width={672} height={840} loading="lazy" decoding="async" />
        <img className="peca-cor" src={imagemDe(peca, 'salvia')} alt="" width={672} height={840} loading="lazy" decoding="async" />
      </> : <span className="peca-letra" aria-hidden="true">{nome.charAt(0)}</span>}
    </div>
  )
}
