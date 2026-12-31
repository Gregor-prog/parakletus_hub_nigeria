/** An exercise book with the two times table on its cover. A proposed mark, until TTC's logo is approved. */
export function Mark() {
  const N = 28;
  const at = (n: number) => {
    const a = (n / N) * Math.PI * 2 + Math.PI;
    return `${(25 + Math.cos(a) * 12.5).toFixed(2)} ${(23 + Math.sin(a) * 12.5).toFixed(2)}`;
  };
  return (
    <span className="cx-mark">
      <svg viewBox="0 0 42 46" aria-hidden="true">
        <rect x="1.5" y="1.5" width="39" height="43" rx="3" />
        <path d="M8 2v42" />
        <path className="cx-lines" d={Array.from({ length: N - 1 }, (_, i) => `M${at(i + 1)}L${at((i + 1) * 2)}`).join("")} />
      </svg>
      <span>
        <b>TTC</b>
        <span>Teacher Training Course in EdTech</span>
      </span>
    </span>
  );
}
