/**
 * Flat drawings of the objects people bring to REVIME, in the brand colours (Rouge Punch, Bleu
 * Ink, Platinum). Drawn by hand in SVG: no photo, no stock image, light and sharp at every size.
 * Each one shows the object with a small repair detail (crack, tool, spark).
 */
const R = '#ff1f4b';
const INK = '#25324f';
const NAVY = '#010524';
const PINK = '#ffe3e8';
const SKY = '#e8edf7';
const GREY = '#c9cfdc';
const W = '#ffffff';

export type IllustrationName =
  | 'telephone'
  | 'ordinateur'
  | 'electromenager'
  | 'velo'
  | 'trottinette'
  | 'console'
  | 'montre'
  | 'chaussures';

function Wrench({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  // An open-ended spanner: a rounded handle and a head with its jaw cut out.
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-2" y="-4.5" width="36" height="9" rx="4.5" fill={INK} />
      <path d="M34 -11 H50 V-4 H42 V4 H50 V11 H34 A11 11 0 0 1 34 -11 Z" fill={INK} />
      <circle cx="0" cy="0" r="2.5" fill={W} />
    </g>
  );
}

function Sparkles({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={R}>
      <path d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" />
      <path transform="translate(16 12) scale(.55)" d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" />
    </g>
  );
}

const DRAW: Record<IllustrationName, React.ReactNode> = {
  telephone: (
    <>
      <circle cx="120" cy="84" r="62" fill={PINK} />
      <rect x="88" y="22" width="64" height="124" rx="14" fill={NAVY} />
      <rect x="93" y="30" width="54" height="104" rx="9" fill={SKY} />
      <rect x="111" y="25" width="18" height="4" rx="2" fill={INK} />
      <path d="M100 52 l14 12 l-6 10 l18 16 l-4 14 l12 10" stroke={INK} strokeWidth="2.2" fill="none" strokeLinejoin="round" />
      <path d="M114 64 l12 -6" stroke={INK} strokeWidth="2" />
      <rect x="99" y="112" width="42" height="14" rx="7" fill={R} />
      <Wrench x={150} y={124} r={-35} />
      <Sparkles x={66} y={44} />
    </>
  ),
  ordinateur: (
    <>
      <circle cx="120" cy="80" r="62" fill={SKY} />
      <rect x="62" y="34" width="116" height="76" rx="8" fill={NAVY} />
      <rect x="68" y="40" width="104" height="64" rx="4" fill={W} />
      <rect x="44" y="110" width="152" height="12" rx="6" fill={INK} />
      <rect x="104" y="110" width="32" height="4" rx="2" fill={GREY} />
      <rect x="100" y="60" width="34" height="18" rx="4" stroke={INK} strokeWidth="3" fill="none" />
      <rect x="134" y="65" width="4" height="8" rx="1" fill={INK} />
      <rect x="103" y="63" width="8" height="12" rx="1.5" fill={R} />
      <path d="M118 86 l-6 8 h10 l-6 8" stroke={R} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Sparkles x={186} y={38} />
    </>
  ),
  electromenager: (
    <>
      <circle cx="120" cy="82" r="62" fill={PINK} />
      <rect x="78" y="26" width="84" height="118" rx="10" fill={W} stroke={INK} strokeWidth="3" />
      <rect x="78" y="26" width="84" height="22" rx="10" fill={INK} />
      <circle cx="94" cy="37" r="4" fill={R} />
      <rect x="106" y="34" width="44" height="6" rx="3" fill={GREY} />
      <circle cx="120" cy="94" r="32" fill={SKY} stroke={INK} strokeWidth="4" />
      <circle cx="120" cy="94" r="22" fill={W} stroke={GREY} strokeWidth="3" />
      <path d="M104 100 q8 -10 16 0 t16 0" stroke={R} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M166 120 q6 8 0 14 q-6 -6 0 -14" fill={R} />
      <Wrench x={34} y={128} r={-20} />
    </>
  ),
  velo: (
    <>
      <circle cx="120" cy="84" r="62" fill={SKY} />
      <circle cx="72" cy="104" r="30" fill="none" stroke={NAVY} strokeWidth="6" />
      <circle cx="168" cy="104" r="30" fill="none" stroke={NAVY} strokeWidth="6" />
      <circle cx="72" cy="104" r="4" fill={INK} />
      <circle cx="168" cy="104" r="4" fill={INK} />
      <path d="M72 104 L104 64 L150 64 L168 104 M104 64 L120 104 L150 64 M120 104 L72 104" stroke={R} strokeWidth="6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M100 54 h16" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M150 64 l-6 -20 h14" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="120" cy="104" r="8" fill={W} stroke={INK} strokeWidth="3" />
      <Sparkles x={190} y={40} />
    </>
  ),
  trottinette: (
    <>
      <circle cx="120" cy="84" r="62" fill={PINK} />
      <path d="M150 30 L162 118" stroke={NAVY} strokeWidth="7" strokeLinecap="round" />
      <path d="M138 30 h26" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <rect x="70" y="112" width="92" height="10" rx="5" fill={INK} />
      <circle cx="74" cy="124" r="14" fill={W} stroke={NAVY} strokeWidth="6" />
      <circle cx="164" cy="124" r="14" fill={W} stroke={NAVY} strokeWidth="6" />
      <rect x="84" y="98" width="40" height="14" rx="4" fill={R} />
      <path d="M96 104 h6 m4 0 h6" stroke={W} strokeWidth="3" strokeLinecap="round" />
      <Wrench x={40} y={56} r={20} />
      <Sparkles x={188} y={56} />
    </>
  ),
  console: (
    <>
      <circle cx="120" cy="82" r="62" fill={SKY} />
      <path d="M62 72 q8 -24 34 -24 h48 q26 0 34 24 l12 44 q4 18 -12 20 q-12 2 -22 -14 l-6 -10 h-60 l-6 10 q-10 16 -22 14 q-16 -2 -12 -20 z" fill={NAVY} />
      <circle cx="94" cy="80" r="12" fill={INK} />
      <circle cx="94" cy="80" r="6" fill={R} />
      <path d="M150 70 v20 M140 80 h20" stroke={W} strokeWidth="5" strokeLinecap="round" />
      <circle cx="172" cy="74" r="4" fill={R} />
      <circle cx="180" cy="84" r="4" fill={GREY} />
      <path d="M94 62 l-8 -14 M108 72 l12 -8" stroke={R} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 4" />
      <Sparkles x={46} y={40} />
    </>
  ),
  montre: (
    <>
      <circle cx="120" cy="82" r="62" fill={PINK} />
      <rect x="104" y="18" width="32" height="34" rx="6" fill={INK} />
      <rect x="104" y="112" width="32" height="34" rx="6" fill={INK} />
      <circle cx="120" cy="82" r="38" fill={W} stroke={NAVY} strokeWidth="7" />
      <path d="M120 82 V60 M120 82 L136 92" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
      <circle cx="120" cy="82" r="4" fill={R} />
      <path d="M98 66 l10 6 l-4 10 l12 8" stroke={GREY} strokeWidth="2" fill="none" />
      <rect x="157" y="76" width="8" height="12" rx="2" fill={INK} />
      <Wrench x={170} y={130} r={-40} />
    </>
  ),
  chaussures: (
    <>
      <circle cx="120" cy="82" r="62" fill={SKY} />
      <path d="M70 40 h36 v52 q30 4 60 18 q12 6 10 20 h-114 q-4 0 -4 -4 v-78 q0 -8 12 -8 z" fill={INK} />
      <path d="M58 124 h120 q4 0 4 4 v4 q0 4 -4 4 h-120 q-4 0 -4 -4 v-4 q0 -4 4 -4 z" fill={NAVY} />
      <rect x="58" y="112" width="26" height="12" fill={NAVY} />
      <path d="M106 60 h14 M106 72 h14 M106 84 h14" stroke={GREY} strokeWidth="3" strokeLinecap="round" />
      <path d="M150 132 q8 -6 16 0" stroke={R} strokeWidth="3" fill="none" strokeDasharray="4 4" />
      <path d="M190 52 l-26 26" stroke={R} strokeWidth="4" strokeLinecap="round" />
      <path d="M186 48 l8 8 l-4 4 l-8 -8 z" fill={INK} />
      <Sparkles x={44} y={40} />
    </>
  ),
};

export function ObjectIllustration({ name, className }: { name: IllustrationName; className?: string }) {
  return (
    <svg viewBox="0 0 240 160" className={className} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {DRAW[name]}
    </svg>
  );
}
