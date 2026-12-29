import { useState } from 'react'
import { baixarBilhete, linhasDo, TEXTO, type DadosBilhete } from '../lib/bilhete'
import { compartilhar, linkDe } from '../lib/formato'

/** Cartão de agradecimento. Só é montado com reserva gravada ou contribuição confirmada. */
export function Bilhete({ b, idTitulo, comLink = true, titulo: Titulo = 'h2' }: { b: DadosBilhete; idTitulo?: string; comLink?: boolean; titulo?: 'h1' | 'h2' }) {
  const [aviso, setAviso] = useState('')
  const baixar = (f: 'pdf' | 'png') => { setAviso(''); void baixarBilhete(b, f).catch(() => setAviso('Não foi possível gerar o arquivo. Use Imprimir.')) }
  const t = TEXTO[b.tipo]
  return <>
    <div className="bilhete">
      <img className="bilhete-casa" src="/img/casa.webp" alt="" width={1600} height={964} />
      <Titulo id={idTitulo} tabIndex={-1}>{t.titulo}</Titulo>
      {t.corpo.map(p => <p key={p}>{p}</p>)}
      <dl>{linhasDo(b).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="bilhete-assina">Tayanne &amp; Mikael<small>A casa que construímos juntos.</small></p>
    </div>
    <div className="acoes bilhete-acoes">
      <button type="button" className="botao" onClick={() => baixar('pdf')}>Salvar em PDF</button>
      <button type="button" className="link" onClick={() => baixar('png')}>Salvar imagem</button>
      <button type="button" className="link" onClick={() => window.print()}>Imprimir</button>
      {comLink && <button type="button" className="link" onClick={() => void compartilhar('Bilhete de Tayanne & Mikael', linkDe(`bilhete/${b.id}`)).then(c => setAviso(c ? 'Link do bilhete copiado.' : ''))}>Compartilhar</button>}
    </div>
    {aviso && <p role="status" className="nota">{aviso}</p>}
  </>
}
