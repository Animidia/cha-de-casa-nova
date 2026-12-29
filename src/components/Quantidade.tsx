/** Menos, número, mais. O limite vem do saldo no banco. */
export function Quantidade({ nome, valor, max, mudar, travado }: { nome: string; valor: number; max: number; mudar: (n: number) => void; travado?: boolean }) {
  return (
    <div className="quantidade" role="group" aria-label={`Quantidade de ${nome}`}>
      <button type="button" aria-label="Diminuir" disabled={travado || valor <= 1} onClick={() => mudar(valor - 1)}>−</button>
      <span role="status">{valor}</span>
      <button type="button" aria-label="Aumentar" disabled={travado || valor >= max} onClick={() => mudar(valor + 1)}>+</button>
    </div>
  )
}
