/** Four strokes and the one that ties them together. A proposed mark, until TRCA's logo is approved. */
export function Mark() {
  return (
    <span className="tx-mark">
      <svg viewBox="0 0 52 44" aria-hidden="true">
        <path d="M8 3v38M19 3v38M30 3v38M41 3v38" />
        <path className="tx-fifth" d="M1 34 51 11" />
      </svg>
      <span>
        The Research
        <br />
        Collective Africa
      </span>
    </span>
  );
}

const ROW = 6;

/** A number, counted the way it is counted in the field: in fives, six fives to a row. */
export function Tally({ n, className = "" }: { n: number; className?: string }) {
  const gates = Math.ceil(n / 5);
  const rows = Math.ceil(gates / ROW);
  const w = Math.min(gates, ROW) * 48 - 8;
  const h = rows * 48 - 8;
  return (
    <svg className={`tx-tally ${className}`} viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: `${w} / ${h}`, "--w": w } as React.CSSProperties} aria-hidden="true">
      {Array.from({ length: gates }, (_, g) => {
        const here = Math.min(5, n - g * 5);
        const x = (g % ROW) * 48;
        const y = Math.floor(g / ROW) * 48;
        return (
          <g key={g}>
            <path d={Array.from({ length: Math.min(4, here) }, (_, i) => `M${x + 6 + i * 9} ${y + 3}v34`).join("")} />
            {here === 5 && <path className="tx-fifth" d={`M${x + 1} ${y + 31} ${x + 39} ${y + 9}`} />}
          </g>
        );
      })}
    </svg>
  );
}
