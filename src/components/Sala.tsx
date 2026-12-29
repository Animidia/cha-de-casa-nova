/** A mesma sala em dois estados, com enquadramento próprio para telas verticais. */
export function Sala({ estado, alt, lazy }: { estado: 'vazia' | 'pronta'; alt: string; lazy?: boolean }) {
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={`/img/sala-${estado}-m.webp`} width={900} height={1600} />
      <img src={`/img/sala-${estado}.webp`} width={1920} height={1200} alt={alt} loading={lazy ? 'lazy' : 'eager'} decoding="async" />
    </picture>
  )
}
