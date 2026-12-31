// Dimensional shaded SVG shown while 3D loads, with reduced motion, data saver, or without WebGL.
import type { SceneKind } from '..';

const beads = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return (
    <circle
      key={i}
      cx={60 + 38 * Math.sin(a)}
      cy={58 - 38 * Math.cos(a)}
      r={i === 0 ? 7.5 : 3.4}
      fill={i === 0 ? 'url(#s3-teal)' : 'url(#s3-pale)'}
    />
  );
});

const art: Record<SceneKind, JSX.Element> = {
  heart: (
    <g filter="url(#s3-shadow)">
      <path d="M57 42C43 29 28 37 23 51c-8 23 9 43 37 58 24-17 42-35 38-56-3-17-21-25-36-12-2-14-1-24 8-31-15-8-25 4-25 22-5-9-15-12-22-6 10 0 17 7 18 16z" fill="url(#s3-red)" />
      <path d="M57 38c-8-9-7-22 2-28 8-5 18 0 20 9 2 8-2 14-7 20" fill="none" stroke="#9D2636" strokeWidth="7" strokeLinecap="round" />
      <path d="M68 28c12-15 26-9 27 1" fill="none" stroke="#B53A48" strokeWidth="6" strokeLinecap="round" />
      <path d="M35 58c-4 13 2 24 14 34m20-47c9-4 19-1 23 7m-22 1c-7 13-5 24-1 38" fill="none" stroke="#F39A9F" strokeOpacity=".8" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M45 60c5-4 11-5 16-3" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="2.8" strokeLinecap="round" />
    </g>
  ),
  drop: (
    <g filter="url(#s3-shadow)">
      <ellipse cx="60" cy="100" rx="26" ry="5" fill="none" stroke="var(--brand)" strokeOpacity=".4" strokeWidth="2" />
      <path d="M60 14C45 40 32 56 32 74a28 28 0 0 0 56 0c0-18-13-34-28-60z" fill="url(#s3-teal)" />
      <path d="M46 58c-3 8-2 17 2 23" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  capsule: (
    <g filter="url(#s3-shadow)" transform="rotate(-38 60 58)">
      <path d="M60 38H38a20 20 0 0 0 0 40h22z" fill="url(#s3-teal)" />
      <path d="M60 38h22a20 20 0 0 1 0 40H60z" fill="url(#s3-pale)" />
      <path d="M36 46h48" stroke="#fff" strokeOpacity=".45" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  moon: (
    <g filter="url(#s3-shadow)">
      <path d="M74 16a42 42 0 1 0 24 64 34 34 0 0 1-24-64z" fill="url(#s3-teal)" />
      <circle cx="88" cy="30" r="3.5" fill="url(#s3-pale)" />
      <circle cx="96" cy="52" r="2.5" fill="url(#s3-pale)" />
    </g>
  ),
  lungs: (
    <g filter="url(#s3-shadow)">
      <rect x="56" y="16" width="8" height="38" rx="4" fill="url(#s3-pale)" />
      <path d="M52 38c-22 4-30 34-28 54 8 8 28 4 30-8V42z" fill="url(#s3-teal)" />
      <path d="M68 38c22 4 30 34 28 54-8 8-28 4-30-8V42z" fill="url(#s3-teal)" />
    </g>
  ),
  brain: (
    <g filter="url(#s3-shadow)">
      <path d="M58 22c-12-8-28 0-28 12-14 4-16 24-4 32-4 16 14 30 32 22z" fill="url(#s3-teal)" />
      <path d="M62 22c12-8 28 0 28 12 14 4 16 24 4 32 4 16-14 30-32 22z" fill="url(#s3-teal)" />
    </g>
  ),
  hospital: (
    <g filter="url(#s3-shadow)">
      <path d="M26 36l34-10 34 10v64H26z" fill="url(#s3-pale)" />
      <path d="M60 26l34 10v64H60z" fill="#000" fillOpacity=".07" />
      <path d="M54 46h12v10h10v12H66v10H54V68H44V56h10z" fill="url(#s3-red)" />
    </g>
  ),
  blood: (
    <g filter="url(#s3-shadow)">
      <path d="M60 14C45 40 32 56 32 74a28 28 0 0 0 56 0c0-18-13-34-28-60z" fill="url(#s3-red)" />
      <path d="M46 58c-3 8-2 17 2 23" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  watch: (
    <g filter="url(#s3-shadow)">
      <rect x="46" y="10" width="28" height="96" rx="8" fill="#183631" />
      <rect x="34" y="32" width="52" height="52" rx="18" fill="url(#s3-teal)" />
      <circle cx="60" cy="58" r="19" fill="url(#s3-pale)" />
      <path d="M60 46v13l9 7" fill="none" stroke="var(--danger)" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  cycle: <g filter="url(#s3-shadow)">{beads}</g>,,
  dumbbell: (
    <g filter="url(#s3-shadow)">
      <path d="M25 55h70" stroke="#78958A" strokeWidth="9" strokeLinecap="round" />
      <rect x="17" y="37" width="13" height="44" rx="5" fill="url(#s3-teal)" />
      <rect x="90" y="37" width="13" height="44" rx="5" fill="url(#s3-teal)" />
      <rect x="8" y="45" width="10" height="28" rx="4" fill="#193A34" />
      <rect x="102" y="45" width="10" height="28" rx="4" fill="#193A34" />
    </g>
  ),
  flame: (
    <g filter="url(#s3-shadow)">
      <path d="M60 109C21 88 36 54 52 35c-1 20 13 23 13 23 13-18 8-36 5-43 34 22 43 59 20 84-9 9-20 13-30 10z" fill="url(#s3-red)" />
      <path d="M61 98c-17-11-10-30-1-41 1 12 10 15 12 22 5-7 5-14 4-18 22 22 9 40-15 37z" fill="#F8BB65" />
    </g>
  ),
  report: (
    <g filter="url(#s3-shadow)">
      <path d="M30 12h44l17 17v78H30z" fill="url(#s3-pale)" />
      <path d="M74 12v19h17" fill="#9EAEA7" />
      <path d="M39 48h42M39 58h32M39 68h28" stroke="#81958B" strokeWidth="4" strokeLinecap="round" />
      <path d="M42 90V78m12 12V72m12 18V82m12 8V63" stroke="#A92330" strokeWidth="5" strokeLinecap="round" />
    </g>
  ),
  emergency: (
    <g filter="url(#s3-shadow)">
      <rect x="18" y="33" width="84" height="62" rx="13" fill="url(#s3-pale)" />
      <path d="M43 34v-8h34v8" fill="none" stroke="#9EAEA7" strokeWidth="7" strokeLinecap="round" />
      <path d="M54 47h12v13h13v12H66v13H54V72H41V60h13z" fill="url(#s3-red)" />
    </g>
  ),
  calendar: (
    <g filter="url(#s3-shadow)">
      <rect x="19" y="26" width="82" height="76" rx="10" fill="url(#s3-pale)" />
      <path d="M19 43h82" stroke="#0E7C6B" strokeWidth="14" />
      <path d="M39 17v20M81 17v20" stroke="#AABCB3" strokeWidth="6" strokeLinecap="round" />
      <circle cx="43" cy="59" r="4" fill="#78958A"/><circle cx="61" cy="59" r="4" fill="#78958A"/><circle cx="79" cy="59" r="4" fill="#78958A"/>
      <circle cx="43" cy="74" r="4" fill="#78958A"/><circle cx="61" cy="74" r="4" fill="#78958A"/><circle cx="79" cy="74" r="4" fill="#A92330"/>
    </g>
  ),
  trophy: (
    <g filter="url(#s3-shadow)">
      <path d="M35 21h50v20c0 24-10 36-25 36S35 65 35 41z" fill="#D7A84D" />
      <path d="M35 31H20v9c0 18 11 25 24 23M85 31h15v9c0 18-11 25-24 23" fill="none" stroke="#BE8D38" strokeWidth="7" strokeLinecap="round" />
      <path d="M55 77h10v17H55zM39 97h42v9H39z" fill="#B98532" />
      <path d="m60 32 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#FFF1C2" />
    </g>
  ),
  shield: (
    <g filter="url(#s3-shadow)">
      <path d="M60 10 99 23v31c0 24-17 43-39 56C38 97 21 78 21 54V23z" fill="url(#s3-teal)" />
      <path d="M60 31v56m-20-28h40" stroke="#EAF5EF" strokeWidth="7" strokeLinecap="round" />
    </g>
  ),
  globe: (
    <g filter="url(#s3-shadow)">
      <circle cx="60" cy="57" r="39" fill="url(#s3-teal)" />
      <path d="M22 57h76M60 18c-18 20-18 58 0 78M60 18c18 20 18 58 0 78" fill="none" stroke="#D6EEE4" strokeWidth="2.8" strokeOpacity=".8" />
      <ellipse cx="60" cy="57" rx="18" ry="39" fill="none" stroke="#D6EEE4" strokeWidth="2.5" strokeOpacity=".75" />
      <ellipse cx="60" cy="57" rx="39" ry="14" fill="none" stroke="#D6EEE4" strokeWidth="2.5" strokeOpacity=".75" />
    </g>
  )
};

export default function Still({ kind }: { kind: SceneKind }) {
  return (
    <svg viewBox="0 0 120 120" className="still-3d" focusable="false">
      <defs>
        <radialGradient id="s3-teal" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#2CE0C3" />
          <stop offset="45%" stopColor="#0E7C6B" />
          <stop offset="100%" stopColor="#063E38" />
        </radialGradient>
        <radialGradient id="s3-red" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="50%" stopColor="#c93429" />
          <stop offset="100%" stopColor="#6b140e" />
        </radialGradient>
        <linearGradient id="s3-pale" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d1ddd8" />
        </linearGradient>
        <filter id="s3-shadow" x="-20%" y="-20%" width="140%" height="145%">
          <feDropShadow dx="0" dy="8" stdDeviation="5" floodColor="#071312" floodOpacity="0.28" />
        </filter>
      </defs>
      <ellipse cx="60" cy="108" rx="34" ry="5" fill="#071312" fillOpacity="0.14" />
      {art[kind]}
    </svg>
  );
}
