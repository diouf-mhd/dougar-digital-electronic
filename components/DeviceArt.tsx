import type { ArtKind } from "@/lib/types";
import { isLight, shade } from "@/lib/utils";

interface Props {
  kind: ArtKind;
  color: string;
  className?: string;
  /** identifiant unique pour les dégradés SVG */
  uid?: string;
}

const lens = (cx: number, cy: number, r: number, id: string) => (
  <g key={`${cx}-${cy}`}>
    <circle cx={cx} cy={cy} r={r} fill="#101114" stroke="#3a3c42" strokeWidth={1.5} />
    <circle cx={cx} cy={cy} r={r * 0.68} fill={`url(#${id}-lens)`} />
    <circle cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.16} fill="#fff" opacity={0.55} />
  </g>
);

export default function DeviceArt({ kind, color, className, uid = "d" }: Props) {
  const id = `${uid}-${kind}`;
  const hi = shade(color, 0.22);
  const lo = shade(color, -0.28);
  const light = isLight(color);
  const edge = shade(color, light ? -0.18 : 0.18);
  const defs = (
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={hi} />
        <stop offset="0.55" stopColor={color} />
        <stop offset="1" stopColor={lo} />
      </linearGradient>
      <radialGradient id={`${id}-lens`}>
        <stop offset="0" stopColor="#3b4a7a" />
        <stop offset="0.6" stopColor="#12172b" />
        <stop offset="1" stopColor="#05060c" />
      </radialGradient>
      <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1a1d29" />
        <stop offset="1" stopColor="#05060b" />
      </linearGradient>
      <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <filter id={`${id}-sh`} x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity="0.35" />
      </filter>
    </defs>
  );

  // ---------------------------- iPHONE (vue dos) ----------------------------
  if (kind.startsWith("iphone")) {
    const air = kind === "iphone-air";
    const W = air ? 150 : 160;
    const x = (200 - W) / 2;
    const body = (
      <>
        <rect x={x} y={20} width={W} height={260} rx={air ? 24 : 30} fill={edge} filter={`url(#${id}-sh)`} />
        <rect x={x + 3} y={23} width={W - 6} height={254} rx={air ? 21 : 27} fill={`url(#${id}-body)`} />
        <rect x={x + 3} y={23} width={W - 6} height={254} rx={air ? 21 : 27} fill={`url(#${id}-shine)`} />
      </>
    );
    let cam: React.ReactNode = null;
    if (kind === "iphone-cam1") {
      cam = <>{lens(x + 40, 62, 17, id)}<circle cx={x + 74} cy={46} r={5} fill="#f6e7a0" opacity={0.9} /></>;
    } else if (kind === "iphone-cam2v") {
      cam = (
        <>
          <rect x={x + 14} y={36} width={56} height={62} rx={16} fill={shade(color, light ? -0.08 : 0.1)} stroke={edge} />
          {lens(x + 31, 56, 12, id)}
          {lens(x + 31, 82, 12, id)}
          <circle cx={x + 57} cy={50} r={4} fill="#f6e7a0" opacity={0.9} />
        </>
      );
    } else if (kind === "iphone-cam3") {
      cam = (
        <>
          <rect x={x + 12} y={34} width={72} height={74} rx={18} fill={shade(color, light ? -0.08 : 0.1)} stroke={edge} />
          {lens(x + 33, 54, 13, id)}
          {lens(x + 33, 88, 13, id)}
          {lens(x + 64, 71, 13, id)}
          <circle cx={x + 66} cy={46} r={3.5} fill="#f6e7a0" opacity={0.9} />
        </>
      );
    } else if (kind === "iphone-bar") {
      cam = (
        <>
          <rect x={x + 5} y={32} width={W - 10} height={66} rx={18} fill={shade(color, light ? -0.07 : 0.09)} stroke={edge} />
          {lens(x + 36, 66, 15, id)}
          {lens(x + 80, 66, 15, id)}
          <circle cx={x + 118} cy={52} r={4} fill="#f6e7a0" opacity={0.9} />
          <circle cx={x + 118} cy={78} r={4} fill="#2a2c33" />
        </>
      );
    } else if (air) {
      cam = (
        <>
          <rect x={x + 5} y={32} width={W - 10} height={34} rx={14} fill={shade(color, light ? -0.07 : 0.09)} stroke={edge} />
          {lens(x + 42, 49, 12, id)}
          <circle cx={x + 100} cy={49} r={4} fill="#2a2c33" />
        </>
      );
    }
    return (
      <svg viewBox="0 0 200 300" className={className} role="img" aria-hidden="true">
        {defs}
        {body}
        {cam}
        {/* pomme */}
        <g transform={`translate(${100},${air ? 172 : 190})`} opacity={light ? 0.35 : 0.28}>
          <circle r={11} fill={light ? "#000" : "#fff"} />
        </g>
      </svg>
    );
  }

  // ------------------------------- iPAD -------------------------------
  if (kind === "ipad" || kind === "ipad-pro") {
    const pro = kind === "ipad-pro";
    return (
      <svg viewBox="0 0 260 300" className={className} role="img" aria-hidden="true">
        {defs}
        <rect x={24} y={30} width={212} height={248} rx={pro ? 18 : 22} fill={edge} filter={`url(#${id}-sh)`} />
        <rect x={27} y={33} width={206} height={242} rx={pro ? 16 : 20} fill={`url(#${id}-body)`} />
        <rect x={27} y={33} width={206} height={242} rx={pro ? 16 : 20} fill={`url(#${id}-shine)`} />
        <rect x={40} y={46} width={pro ? 56 : 46} height={pro ? 60 : 50} rx={14} fill={shade(color, light ? -0.08 : 0.1)} stroke={edge} />
        {lens(58, 68, 11, id)}
        {pro && lens(58, 92, 11, id)}
        <circle cx={130} cy={160} r={12} fill={light ? "#000" : "#fff"} opacity={0.25} />
      </svg>
    );
  }

  // ------------------------------ WATCH ------------------------------
  if (kind === "watch" || kind === "watch-ultra") {
    const ultra = kind === "watch-ultra";
    const bandColor = ultra ? "#f08a2e" : shade(color, light ? -0.05 : 0.05);
    return (
      <svg viewBox="0 0 200 300" className={className} role="img" aria-hidden="true">
        {defs}
        <rect x={68} y={6} width={64} height={110} rx={22} fill={bandColor} />
        <rect x={68} y={184} width={64} height={110} rx={22} fill={bandColor} />
        {[...Array(5)].map((_, i) => <circle key={i} cx={100} cy={206 + i * 16} r={2.5} fill="#00000040" />)}
        <rect x={42} y={82} width={116} height={136} rx={ultra ? 30 : 36} fill={edge} filter={`url(#${id}-sh)`} />
        <rect x={46} y={86} width={108} height={128} rx={ultra ? 27 : 33} fill={`url(#${id}-body)`} />
        <rect x={52} y={93} width={96} height={114} rx={ultra ? 23 : 28} fill="#05060b" />
        <rect x={52} y={93} width={96} height={114} rx={ultra ? 23 : 28} fill={`url(#${id}-shine)`} opacity={0.5} />
        {/* cadran */}
        <circle cx={100} cy={150} r={34} fill="none" stroke="#2a2d3a" strokeWidth={3} />
        <circle cx={100} cy={150} r={34} fill="none" stroke="#ff4d5e" strokeWidth={4} strokeDasharray="95 220" strokeLinecap="round" transform="rotate(-90 100 150)" />
        <circle cx={100} cy={150} r={24} fill="none" stroke="#7dff6b" strokeWidth={4} strokeDasharray="70 160" strokeLinecap="round" transform="rotate(-90 100 150)" />
        <text x={100} y={156} textAnchor="middle" fontSize={20} fontWeight={700} fill="#fff" fontFamily="system-ui">10:09</text>
        <rect x={158} y={118} width={8} height={26} rx={4} fill={edge} />
        <rect x={158} y={152} width={6} height={18} rx={3} fill={edge} />
      </svg>
    );
  }

  // ------------------------ ACCESSOIRES / CHARGEURS ------------------------
  const wrap = (children: React.ReactNode) => (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-hidden="true">
      {defs}
      {children}
    </svg>
  );
  const base = `url(#${id}-body)`;
  switch (kind) {
    case "charger":
      return wrap(
        <>
          <rect x={62} y={50} width={76} height={92} rx={14} fill={base} filter={`url(#${id}-sh)`} stroke={edge} />
          <rect x={76} y={142} width={48} height={28} rx={4} fill="#c9ccd1" />
          <rect x={82} y={66} width={36} height={18} rx={6} fill="#cfd2d8" stroke="#a8acb3" />
          <rect x={90} y={72} width={20} height={6} rx={3} fill="#2a2c33" />
        </>
      );
    case "cable":
      return wrap(
        <>
          <path d="M40 150 C 60 40, 140 190, 160 60" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" filter={`url(#${id}-sh)`} />
          <path d="M40 150 C 60 40, 140 190, 160 60" stroke={shade(color, 0.3)} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
          <rect x={26} y={148} width={26} height={34} rx={6} fill="#dfe1e5" stroke="#a8acb3" />
          <rect x={148} y={32} width={26} height={34} rx={6} fill="#dfe1e5" stroke="#a8acb3" />
          <rect x={155} y={20} width={12} height={14} rx={3} fill="#9aa0a8" />
        </>
      );
    case "magsafe":
      return wrap(
        <>
          <circle cx={100} cy={100} r={58} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <circle cx={100} cy={100} r={40} fill="none" stroke={shade(color, -0.25)} strokeWidth={2} />
          <circle cx={100} cy={100} r={24} fill="none" stroke={shade(color, -0.25)} strokeWidth={2} />
          <circle cx={100} cy={100} r={9} fill={shade(color, -0.2)} />
        </>
      );
    case "powerbank":
      return wrap(
        <>
          <rect x={56} y={26} width={88} height={148} rx={20} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <circle cx={100} cy={82} r={26} fill="none" stroke={shade(color, light ? -0.3 : 0.3)} strokeWidth={2.5} />
          <rect x={84} y={138} width={32} height={8} rx={4} fill="#3dd16a" />
          <rect x={90} y={154} width={20} height={6} rx={3} fill={shade(color, -0.3)} />
        </>
      );
    case "airpods":
      return wrap(
        <>
          <rect x={46} y={92} width={108} height={76} rx={30} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M46 126 H154" stroke={shade(color, -0.25)} strokeWidth={1.5} />
          <circle cx={100} cy={146} r={4} fill="#3dd16a" />
          <g>
            <ellipse cx={72} cy={52} rx={14} ry={18} fill={base} stroke={edge} />
            <rect x={80} y={52} width={7} height={40} rx={3.5} fill={base} stroke={edge} />
            <ellipse cx={128} cy={52} rx={14} ry={18} fill={base} stroke={edge} />
            <rect x={113} y={52} width={7} height={40} rx={3.5} fill={base} stroke={edge} />
          </g>
        </>
      );
    case "case":
      return wrap(
        <>
          <rect x={56} y={16} width={88} height={168} rx={22} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={64} y={24} width={40} height={44} rx={12} fill="#0f1014" opacity={0.85} />
          {lens(78, 38, 7, id)}
          {lens(78, 56, 7, id)}
          <circle cx={100} cy={112} r={9} fill={light ? "#000" : "#fff"} opacity={0.25} />
        </>
      );
    case "glass":
      return wrap(
        <>
          <rect x={58} y={20} width={84} height={160} rx={16} fill="#cfe6f5" opacity={0.35} stroke="#9fc3da" strokeWidth={2} filter={`url(#${id}-sh)`} />
          <rect x={66} y={30} width={68} height={140} rx={11} fill="none" stroke="#fff" opacity={0.7} />
          <path d="M72 40 L120 150" stroke="#fff" strokeWidth={6} opacity={0.35} strokeLinecap="round" />
        </>
      );
    case "airtag":
      return wrap(
        <>
          <circle cx={100} cy={100} r={52} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <circle cx={100} cy={100} r={40} fill="#e9ebee" opacity={0.7} />
          <circle cx={100} cy={100} r={11} fill={shade(color, -0.25)} />
        </>
      );
    case "pencil":
      return wrap(
        <>
          <g transform="rotate(-35 100 100)" filter={`url(#${id}-sh)`}>
            <rect x={90} y={14} width={20} height={150} rx={8} fill={base} stroke={edge} />
            <path d="M90 164 L110 164 L100 190 Z" fill={base} stroke={edge} />
            <path d="M96 182 L104 182 L100 190 Z" fill="#2a2c33" />
          </g>
        </>
      );
    case "carmount":
      return wrap(
        <>
          <rect x={92} y={110} width={16} height={70} rx={6} fill="#2c2e34" />
          <rect x={60} y={56} width={80} height={62} rx={16} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <circle cx={100} cy={87} r={20} fill="none" stroke="#fff" opacity={0.4} strokeWidth={2} />
          <ellipse cx={100} cy={182} rx={26} ry={8} fill="#1d1f24" />
        </>
      );
    case "console-ps5":
      return wrap(
        <>
          <rect x={52} y={176} width={96} height={10} rx={5} fill="#1d1f24" opacity={0.35} />
          <path d="M72 24 Q100 6 128 24 L136 172 Q100 184 64 172 Z" fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M100 14 Q104 14 108 28 L112 176 L100 178 L88 176 L92 28 Q96 14 100 14 Z" fill={light ? "#1d1f24" : "#f5f5f5"} opacity={0.9} />
          <circle cx={100} cy={160} r={3.5} fill="#5aa7ff" />
        </>
      );
    case "console-ps4":
      return wrap(
        <>
          <ellipse cx={100} cy={150} rx={78} ry={8} fill="#1d1f24" opacity={0.3} />
          <path d="M34 130 L56 74 L172 74 L150 130 Z" fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M34 130 L150 130 L150 140 L34 140 Z" fill={lo} />
          <path d="M60 96 L162 96" stroke={hi} strokeWidth={2.5} opacity={0.7} />
          <rect x={44} y={134} width={16} height={3} rx={1.5} fill="#5aa7ff" />
        </>
      );
    case "console-ps3":
      return wrap(
        <>
          <ellipse cx={100} cy={152} rx={80} ry={8} fill="#1d1f24" opacity={0.3} />
          <rect x={26} y={72} width={148} height={74} rx={14} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M26 96 Q100 82 174 96" stroke={hi} strokeWidth={2} fill="none" opacity={0.6} />
          <rect x={44} y={112} width={48} height={5} rx={2.5} fill="#0e0f12" />
          <circle cx={150} cy={118} r={5} fill="#0e0f12" stroke={edge} />
        </>
      );
    case "controller":
      return wrap(
        <>
          <ellipse cx={100} cy={158} rx={70} ry={7} fill="#1d1f24" opacity={0.3} />
          <path d="M52 68 Q100 52 148 68 Q176 74 182 118 Q186 150 168 152 Q150 154 138 128 L62 128 Q50 154 32 152 Q14 150 18 118 Q24 74 52 68 Z" fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={80} y={78} width={40} height={20} rx={6} fill={lo} opacity={0.55} />
          <circle cx={76} cy={112} r={11} fill="#16171b" stroke={hi} />
          <circle cx={124} cy={112} r={11} fill="#16171b" stroke={hi} />
          <path d="M44 86 v14 M37 93 h14" stroke={hi} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={156} cy={86} r={3.5} fill={hi} /><circle cx={150} cy={93} r={3.5} fill={hi} />
          <circle cx={162} cy={93} r={3.5} fill={hi} /><circle cx={156} cy={100} r={3.5} fill={hi} />
        </>
      );
    case "tv":
      return wrap(
        <>
          <rect x={20} y={40} width={160} height={100} rx={6} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={26} y={46} width={148} height={88} rx={3} fill="#0b0f1a" />
          <path d="M26 46 H112 L64 134 H26 Z" fill="#fff" opacity={0.07} />
          <path d="M82 140 H118 L128 158 H72 Z" fill={lo} />
          <rect x={54} y={158} width={92} height={6} rx={3} fill={lo} />
        </>
      );
    case "microwave":
      return wrap(
        <>
          <rect x={20} y={60} width={160} height={98} rx={10} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={30} y={70} width={104} height={78} rx={6} fill="#12151b" stroke={hi} />
          <path d="M30 70 H90 L54 148 H30 Z" fill="#fff" opacity={0.06} />
          <rect x={142} y={72} width={30} height={14} rx={3} fill="#0b1a12" />
          <circle cx={157} cy={112} r={9} fill={hi} stroke={edge} />
          <rect x={144} y={130} width={26} height={7} rx={3} fill={lo} />
          <rect x={144} y={140} width={26} height={7} rx={3} fill={lo} />
        </>
      );
    case "coffee":
      return wrap(
        <>
          <rect x={58} y={26} width={84} height={130} rx={14} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={70} y={40} width={60} height={22} rx={5} fill="#0b0f1a" />
          <circle cx={100} cy={78} r={7} fill={hi} stroke={edge} />
          <rect x={92} y={96} width={16} height={10} rx={3} fill={lo} />
          <rect x={80} y={118} width={40} height={30} rx={5} fill="#f5f5f5" opacity={0.95} />
          <path d="M120 124 q12 0 12 9 q0 9 -12 9" fill="none" stroke="#f5f5f5" strokeWidth={4} />
          <rect x={52} y={156} width={96} height={12} rx={5} fill={lo} />
        </>
      );
    case "ac":
      return wrap(
        <>
          <rect x={16} y={48} width={168} height={62} rx={16} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={28} y={92} width={144} height={10} rx={5} fill={lo} />
          <circle cx={160} cy={66} r={3.5} fill="#5aa7ff" />
          <path d="M50 124 q10 14 0 28 M100 126 q10 14 0 30 M150 124 q10 14 0 28" fill="none" stroke={hi} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        </>
      );
    case "clipper":
      return wrap(
        <g transform="rotate(18 100 100)">
          <rect x={80} y={34} width={40} height={128} rx={16} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={82} y={20} width={36} height={18} rx={3} fill="#c9ccd1" stroke="#9a9ea6" />
          <path d="M88 20 v10 M96 20 v10 M104 20 v10 M112 20 v10" stroke="#7d8189" strokeWidth={2} />
          <circle cx={100} cy={72} r={8} fill={hi} stroke={edge} />
          <rect x={92} y={100} width={16} height={34} rx={6} fill={lo} opacity={0.6} />
        </g>
      );
    case "ups":
      return wrap(
        <>
          <rect x={44} y={48} width={112} height={106} rx={10} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={58} y={62} width={56} height={26} rx={4} fill="#0b1a12" />
          <path d="M64 80 l8 -10 l8 7 l8 -10 l8 8" fill="none" stroke="#4be07a" strokeWidth={2.5} />
          <circle cx={134} cy={70} r={5} fill="#4be07a" />
          <circle cx={134} cy={86} r={5} fill={hi} />
          <path d="M58 108 H142 M58 118 H142 M58 128 H142 M58 138 H142" stroke={lo} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        </>
      );
    case "fridge":
      return wrap(
        <>
          <rect x={56} y={12} width={88} height={176} rx={8} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M56 70 H144" stroke={edge} strokeWidth={2} />
          <rect x={130} y={30} width={5} height={30} rx={2.5} fill={lo} />
          <rect x={130} y={84} width={5} height={50} rx={2.5} fill={lo} />
          <rect x={64} y={20} width={20} height={6} rx={3} fill={hi} opacity={0.7} />
        </>
      );
    case "freezer":
      return wrap(
        <>
          <rect x={20} y={76} width={160} height={86} rx={8} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M20 100 H180" stroke={edge} strokeWidth={2} />
          <rect x={84} y={86} width={32} height={6} rx={3} fill={lo} />
          <rect x={30} y={162} width={14} height={8} rx={2} fill="#2a2c33" />
          <rect x={156} y={162} width={14} height={8} rx={2} fill="#2a2c33" />
        </>
      );
    case "washer":
      return wrap(
        <>
          <rect x={46} y={18} width={108} height={164} rx={10} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={56} y={28} width={44} height={14} rx={3} fill="#0b0f1a" />
          <circle cx={128} cy={35} r={7} fill={hi} stroke={edge} />
          <circle cx={100} cy={114} r={38} fill={hi} stroke={edge} strokeWidth={4} />
          <circle cx={100} cy={114} r={30} fill="#12151b" />
          <path d="M82 104 Q100 92 118 104" fill="none" stroke="#fff" strokeWidth={3} opacity={0.35} />
        </>
      );
    case "fan":
      return wrap(
        <>
          <circle cx={100} cy={68} r={48} fill="none" stroke={edge} strokeWidth={4} />
          <circle cx={100} cy={68} r={36} fill="none" stroke={hi} strokeWidth={1.5} opacity={0.5} />
          <g fill={base} stroke={edge}>
            <ellipse cx={100} cy={46} rx={9} ry={20} />
            <ellipse cx={119} cy={79} rx={9} ry={20} transform="rotate(120 119 79)" />
            <ellipse cx={81} cy={79} rx={9} ry={20} transform="rotate(-120 81 79)" />
          </g>
          <circle cx={100} cy={68} r={8} fill={lo} />
          <rect x={95} y={118} width={10} height={48} rx={4} fill={base} stroke={edge} />
          <ellipse cx={100} cy={174} rx={40} ry={9} fill={base} stroke={edge} />
        </>
      );
    case "blender":
      return wrap(
        <>
          <path d="M68 26 H132 L122 118 H78 Z" fill="#dfe9ee" opacity={0.78} stroke={edge} strokeWidth={2} filter={`url(#${id}-sh)`} />
          <rect x={64} y={18} width={72} height={12} rx={5} fill={base} stroke={edge} />
          <path d="M78 96 H122 L120 112 H80 Z" fill="#b8ccd6" opacity={0.7} />
          <rect x={64} y={118} width={72} height={52} rx={10} fill={base} stroke={edge} />
          <circle cx={100} cy={144} r={8} fill={hi} stroke={edge} />
        </>
      );
    case "vacuum":
      return wrap(
        <>
          <ellipse cx={100} cy={166} rx={64} ry={8} fill="#1d1f24" opacity={0.25} />
          <rect x={48} y={108} width={100} height={48} rx={22} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <circle cx={70} cy={160} r={11} fill="#2a2c33" /><circle cx={128} cy={160} r={11} fill="#2a2c33" />
          <rect x={78} y={100} width={44} height={14} rx={6} fill={lo} />
          <path d="M148 128 Q184 120 176 80 Q170 50 140 44" fill="none" stroke="#3a3c42" strokeWidth={7} strokeLinecap="round" />
          <rect x={126} y={38} width={26} height={12} rx={5} fill={hi} stroke={edge} />
        </>
      );
    case "ricecooker":
      return wrap(
        <>
          <rect x={46} y={86} width={108} height={72} rx={20} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M50 92 Q100 30 150 92 Z" fill={hi} stroke={edge} />
          <rect x={92} y={50} width={16} height={8} rx={4} fill={lo} />
          <rect x={72} y={116} width={56} height={16} rx={5} fill="#0b1a12" />
          <circle cx={84} cy={142} r={4} fill="#e0702f" /><circle cx={100} cy={142} r={4} fill="#4be07a" />
          <path d="M154 100 q16 0 16 14 q0 12 -16 12" fill="none" stroke={edge} strokeWidth={5} />
        </>
      );
    case "laptop":
      return wrap(
        <>
          <rect x={36} y={42} width={128} height={90} rx={7} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={42} y={48} width={116} height={78} rx={3} fill="#0b0f1a" />
          <path d="M42 48 H100 L66 126 H42 Z" fill="#6fb4d8" opacity={0.12} />
          <path d="M18 134 H182 L172 152 Q100 160 28 152 Z" fill={base} stroke={edge} />
          <rect x={86} y={140} width={28} height={6} rx={3} fill={lo} />
        </>
      );
    case "printer":
      return wrap(
        <>
          <rect x={58} y={46} width={84} height={44} rx={3} fill="#fff" stroke="#c9ccd1" />
          <path d="M68 58 H132 M68 68 H132 M68 78 H112" stroke="#c9ccd1" strokeWidth={3} strokeLinecap="round" />
          <rect x={32} y={84} width={136} height={64} rx={10} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={44} y={94} width={34} height={14} rx={3} fill="#0b1a12" />
          <circle cx={150} cy={101} r={4} fill="#4be07a" />
          <rect x={52} y={126} width={96} height={34} rx={3} fill="#fff" stroke="#c9ccd1" />
        </>
      );
    case "keyboard":
      return wrap(
        <>
          <rect x={14} y={96} width={124} height={56} rx={8} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <g fill={hi} opacity={0.75}>
            {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <rect key={`${r}-${k}`} x={22 + k * 14} y={104 + r * 11} width={11} height={8} rx={2} />
            )))}
          </g>
          <path d="M160 96 Q184 100 184 128 Q184 158 160 158 Q136 158 136 128 Q136 100 160 96 Z" fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <path d="M160 98 V120" stroke={edge} strokeWidth={2} />
        </>
      );
    case "camera":
      return wrap(
        <>
          <rect x={72} y={128} width={56} height={14} rx={6} fill={lo} />
          <circle cx={100} cy={84} r={44} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <circle cx={100} cy={84} r={26} fill="#101114" stroke="#3a3c42" strokeWidth={2} />
          <circle cx={100} cy={84} r={16} fill={`url(#${id}-lens)`} />
          <circle cx={93} cy={77} r={4} fill="#fff" opacity={0.55} />
          <circle cx={100} cy={48} r={3} fill="#e0402f" />
        </>
      );
    case "box":
      return wrap(
        <>
          <ellipse cx={100} cy={166} rx={60} ry={8} fill="#1d1f24" opacity={0.25} />
          <rect x={46} y={74} width={108} height={86} rx={8} fill={base} stroke={edge} filter={`url(#${id}-sh)`} />
          <rect x={40} y={58} width={120} height={26} rx={6} fill={hi} stroke={edge} />
          <rect x={92} y={58} width={16} height={102} fill={lo} opacity={0.55} />
          <path d="M100 58 Q80 28 66 44 Q60 58 100 58 Z M100 58 Q120 28 134 44 Q140 58 100 58 Z" fill={hi} stroke={edge} />
        </>
      );
    default:
      return wrap(<rect x={50} y={50} width={100} height={100} rx={20} fill={base} />);
  }
}