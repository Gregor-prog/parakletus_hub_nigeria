/** The four instruments every maths set has, printed in one ink. */
const P = { viewBox: "0 0 260 170", "aria-hidden": true } as const;

export const Ruler = () => (
  <svg {...P}>
    <rect className="f" x="8" y="58" width="244" height="54" />
    <path d={Array.from({ length: 31 }, (_, i) => `M${18 + i * 7.5} 58v${i % 5 ? 11 : 22}`).join("")} />
    <circle cx="238" cy="96" r="6" />
  </svg>
);

export const Compass = () => (
  <svg {...P}>
    <path className="f" d="M124 34h12l-2 14 34 104-6 4-40-106-32 108-8-2 40-108z" />
    <circle className="f" cx="130" cy="30" r="12" />
    <path d="M130 18V6" />
    <path d="M82 156c26 14 60 12 84 0" strokeDasharray="5 6" />
  </svg>
);

export const Protractor = () => (
  <svg {...P}>
    <path className="f" d="M14 138a116 116 0 0 1 232 0v12H14z" />
    <path d="M58 138a72 72 0 0 1 144 0z" />
    <path
      d={Array.from({ length: 19 }, (_, i) => {
        const a = Math.PI + (i / 18) * Math.PI;
        const r = i % 3 ? 104 : 96;
        return `M${(130 + Math.cos(a) * 116).toFixed(1)} ${(138 + Math.sin(a) * 116).toFixed(1)}L${(130 + Math.cos(a) * r).toFixed(1)} ${(138 + Math.sin(a) * r).toFixed(1)}`;
      }).join("")}
    />
  </svg>
);

export const SetSquare = () => (
  <svg {...P}>
    <path className="f" fillRule="evenodd" d="M30 12v142h200zM58 74v52h74z" />
    <path d={Array.from({ length: 12 }, (_, i) => `M30 ${142 - i * 10}h${i % 4 ? 7 : 13}`).join("")} />
  </svg>
);
