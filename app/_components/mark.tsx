import { HEADS, OTHERS, PRODUCTS, STEM, outline, seat } from "./tree";

/** The Parakletus tree, drawn rather than a picture, so it is sharp at any size. */
export default function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="84 78 792 896" className={className} aria-hidden="true">
      <path d={STEM} className="mark-stem" />
      {HEADS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} className="mark-stem" />)}
      {[...OTHERS, ...PRODUCTS].map((l) => <path key={l.id} transform={seat(l)} d={outline(l)} fill={l.colour} />)}
    </svg>
  );
}
