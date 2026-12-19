import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { say } from "@/lib/audio";
import { describe, pictureNames, type Color, type Piece, type Picture } from "@/lib/exercise";
import { Art } from "./shared";

const paints: Record<Color, [string, string]> = {
  blue: ["#61c1ff", "#2974ef"], red: ["#ff9e80", "#f44355"], yellow: ["#ffdc57", "#ffac12"],
  green: ["#5bebae", "#0db37a"], purple: ["#b79aff", "#8249ef"],
};

function ObjectArt({ name }: { name: Picture }) {
  if (!["window", "roof", "door", "can", "hat"].includes(name)) return <Art name={name} />;
  return <svg viewBox="0 0 120 120" className="art" aria-hidden="true">
    {name === "window" && <g stroke="#dd8943" strokeLinejoin="round"><rect x="10" y="10" width="100" height="100" rx="2" fill="#a1e5ff" strokeWidth="9" /><path d="M60 13V107M13 60H107" strokeWidth="6" /><path d="M20 40 40 20M77 101l21-21" stroke="#ffffffb0" strokeWidth="4" /></g>}
    {name === "roof" && <><rect x="25" y="57" width="70" height="56" fill="#ffdf8d" rx="3" /><rect x="46" y="72" width="28" height="41" rx="3" fill="#a66130" /><path d="M6 62 60 6l54 56Z" fill="#ff654e" stroke="#d84432" strokeWidth="4" strokeLinejoin="round" /></>}
    {name === "door" && <><rect x="26" y="4" width="68" height="112" fill="#f7be78" stroke="#ab662d" strokeWidth="5" rx="3" /><path d="m36 14h48v41H36zm0 52h48v40H36z" fill="#e89754" /><circle cx="79" cy="61" r="6" fill="#934422" /></>}
    {name === "can" && <><path d="M26 14H94V105C94 120 26 120 26 105Z" fill="#ef5457" /><path d="M27 65q36-32 66-26v19q-31-4-66 30Z" fill="#fff1ad" /><ellipse cx="60" cy="14" rx="34" ry="10" fill="#c2d1df" /><ellipse cx="70" cy="14" rx="12" ry="5" fill="#778ba6" /></>}
    {name === "hat" && <><path d="M60 10 12 101C12 121 108 121 108 101Z" fill="#9964ef" /><path d="M40 48 28 70Q60 81 92 70L80 48Q60 56 40 48Z" fill="#ffc233" /><circle cx="60" cy="10" r="9" fill="#ff685b" /><path d="M14 100q46 17 92 0" fill="none" stroke="#ff8166" strokeWidth="7" /></>}
  </svg>;
}

export function CountGroup({ name, count, interactive, sound, compact, demo, change = 0 }: {
  name: Picture; count: number; interactive: boolean; sound: boolean; compact: boolean; demo: number; change?: number;
}) {
  const [seen, setSeen] = useState<number[]>([]);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!demo) return;
    let n = 0;
    function demonstrate() {
      n++;
      setSeen(Array.from({ length: n }, (_, k) => k));
      if (sound) void say(String(n));
      if (n < count) timer.current = window.setTimeout(demonstrate, n < 10 ? 1000 : 1250);
    }
    timer.current = window.setTimeout(demonstrate, 80);
    return () => window.clearTimeout(timer.current);
  }, [demo, count, sound]);
  function countOne(index: number) {
    window.clearTimeout(timer.current);
    const old = seen.indexOf(index);
    if (old < 0) setSeen([...seen, index]);
    if (sound) void say(String(old < 0 ? seen.length + 1 : old + 1));
  }
  // Removed objects stay visible as a trace of the starting group. They are
  // deliberately outside the countable set, including in the spoken demo.
  const slots = count + Math.max(0, -change);
  const columns = compact && slots > 3 ? slots === 4 ? 2 : 3 : Math.min(slots, 5);
  if (!slots) return <span aria-label="Khung trống" className="empty-bunch" />;
  return <span className={`picture-bunch rows-${Math.ceil(slots / columns)}${compact ? " compact-bunch" : ""}`}
    style={{ "--cols": columns } as CSSProperties}>
    {Array.from({ length: slots }, (_, i) => {
      if (i >= count) return <span key={i} className="count-item taken" role="img" aria-label={`${pictureNames[name]} đã bớt`}
        style={{ "--order": slots - i - 1 } as CSSProperties}><ObjectArt name={name} /></span>;
      if (!interactive) return <span key={i} className="count-item"><ObjectArt name={name} /></span>;
      const added = change > 0 && i >= count - change;
      return <button key={i} aria-label={`${pictureNames[name]} thứ ${i + 1}${added ? ", mới thêm" : ""}`} aria-pressed={seen.includes(i)}
        className={`count-item${added ? " added" : ""}`} onClick={() => countOne(i)}
        style={added ? { "--order": i - (count - change) } as CSSProperties : undefined}>
        <ObjectArt name={name} />{seen.includes(i) && <span className="count-label">{seen.indexOf(i) + 1}</span>}
      </button>;
    })}
  </span>;
}

function ShapeDrawing({ piece }: { piece: Extract<Piece, { kind: "shape" }> }) {
  const id = useId();
  const [light, dark] = paints[piece.color];
  return <svg viewBox="0 0 120 120" className="shape-art" role="img" aria-label={describe(piece)}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".6" y2="1"><stop stopColor={light} /><stop offset="1" stopColor={dark} /></linearGradient>
      <radialGradient id={`${id}-ball`} cx=".29" cy=".25" r=".76"><stop stopColor="white" /><stop offset=".24" stopColor={light} /><stop offset=".91" stopColor={dark} /><stop offset="1" stopColor={light} /></radialGradient>
    </defs>
    <g fill={piece.outline ? "#f3f8ff" : `url(#${id})`} stroke={piece.outline ? "#76a3dc" : dark} strokeWidth={piece.outline ? 4 : 2.5}
      strokeDasharray={piece.outline ? "8 4" : undefined} strokeLinejoin="round">
      {piece.name === "circle" && <circle cx="60" cy="60" r="54" />}
      {piece.name === "square" && <rect x="9" y="9" width="102" height="102" rx="4" />}
      {piece.name === "rectangle" && <rect x="4" y="27" width="112" height="66" rx="3" />}
      {piece.name === "triangle" && <path d="M60 6 4 109H116Z" />}
      {piece.name === "pentagon" && <path d="M60 5 116 45 94 110H26L4 45Z" />}
      {piece.name === "hexagon" && <path d="M32 12H88L116 60 88 108H32L4 60Z" />}
      {piece.name === "sphere" && <circle cx="60" cy="60" r="55" stroke="none" fill={`url(#${id}-ball)`} />}
      {piece.name === "cube" && <><path d="M8 28 60 5 112 28V90L60 115 8 90Z" /><path d="M8 28l52 24 52-24L60 5Z" fill={light} /><path d="M60 52 112 28V90L60 115Z" fill={dark} /></>}
      {piece.name === "cone" && <path d="M60 4 6 94C6 120 114 120 114 94Z" />}
      {piece.name === "cylinder" && <><path d="M17 21H103V98C103 121 17 121 17 98Z" /><ellipse cx="60" cy="21" rx="43" ry="16" fill={light} /></>}
    </g>
  </svg>;
}

function Diagram({ piece }: { piece: Extract<Piece, { kind: "angle" | "frame" | "clock" | "pyramid" }> }) {
  if (piece.kind === "angle") {
    const rad = Math.PI * piece.degrees / 180;
    return <svg className="angle-art" viewBox="0 0 260 150" role="img" aria-label={describe(piece)}>
      <path d={`M110 128h40A40 40 0 0 0 ${110 + Math.cos(rad) * 40} ${128 - Math.sin(rad) * 40}Z`} fill="#ffd783" />
      <path d={`M230 128H110l${Math.cos(rad) * 117} ${-Math.sin(rad) * 117}`} fill="none" stroke="#217afa" strokeWidth="6" strokeLinecap="round" />
      <circle cx="110" cy="128" r="6" fill="#ff8937" />
    </svg>;
  }
  if (piece.kind === "clock") return <svg className="clock-art" viewBox="0 0 170 170" aria-label={describe(piece)} role="img">
    <circle cx="85" cy="85" r="79" fill="#fff" stroke="#62affd" strokeWidth="8" />
    {Array.from({ length: 12 }, (_, n) => <text key={n} x={85 + 62 * Math.sin(n * Math.PI / 6)} y={91 - 62 * Math.cos(n * Math.PI / 6)} textAnchor="middle" fontSize="16" fill="#183867" fontWeight="900">{n || 12}</text>)}
    <g strokeLinecap="round"><path d="M85 85V48" stroke="#245aad" strokeWidth="7" transform={`rotate(${piece.hour * 30 + piece.minute / 2} 85 85)`} />
      <path d="M85 85V33" stroke="#ff7343" strokeWidth="4" transform={`rotate(${piece.minute * 6} 85 85)`} /></g>
    <circle cx="85" cy="85" r="5" fill="#183867" />
  </svg>;
  if (piece.kind === "pyramid") return <span className="pyramid-art" role="img" aria-label={describe(piece)}>
    <span><b>?</b></span><span><b>{piece.a + piece.b}</b><b>{piece.b + piece.c}</b></span><span><b>{piece.a}</b><b>{piece.b}</b><b>{piece.c}</b></span>
  </span>;
  const w = piece.width * 25, h = piece.height * 25;
  return <svg className="frame-art" viewBox={`0 0 ${w + 102} ${h + 41}`} aria-label={describe(piece)} role="img">
    <g transform="translate(51,30)" stroke="#2889ec" strokeWidth="2.5">
      <rect width={w} height={h} fill="#a6dfff" />
      {piece.cut && <rect x={w - piece.cut[0] * 25} y="0" width={piece.cut[0] * 25} height={piece.cut[1] * 25} fill="white" />}
      {piece.grid ? <g strokeWidth="1.4">
        {Array.from({ length: piece.width - 1 }, (_, i) => <path key={i} d={`M${(i + 1) * 25} 0v${h}`} />)}
        {Array.from({ length: piece.height - 1 }, (_, i) => <path key={i} d={`M0 ${(i + 1) * 25}h${w}`} />)}
      </g> : <g stroke="none" fontSize="16" fill="#26436b" fontWeight="900">
        <text x={w / 2} y="-9" textAnchor="middle">{piece.hideWidth ? "?" : piece.width} cm</text><text x={w + 7} y={h / 2 + 5}>{piece.height} cm</text>
      </g>}
    </g>
  </svg>;
}

export function PieceView({ piece, compact = false, sound = false, canCount = false, demo = 0 }: {
  piece: Piece; compact?: boolean; sound?: boolean; canCount?: boolean; demo?: number;
}) {
  if (typeof piece !== "object") {
    if (piece === "|") return <span className="piece-divider" aria-hidden="true" />;
    const word = typeof piece === "string" && piece.length > 1;
    const special = piece === "?" ? " piece-blank" : word ? " piece-word" : "";
    return <span className={`piece-text${special}`}>{piece}</span>;
  }
  if (piece.kind === "picture") {
    if (piece.count !== undefined) return <CountGroup name={piece.name} count={piece.count} interactive={canCount} sound={sound} compact={compact} demo={demo} />;
    return <span role="img" className="picture-token" style={{ transform: `scale(${piece.scale ?? 1})` }} aria-label={pictureNames[piece.name]}><ObjectArt name={piece.name} /></span>;
  }
  if (piece.kind === "shape") return <ShapeDrawing piece={piece} />;
  if (piece.kind === "fraction") return <span className="fraction-bar" role="img" aria-label={describe(piece)}>
    {Array.from({ length: piece.parts }, (_, n) => <i key={n} className={n < piece.painted ? "painted" : ""} />)}
  </span>;
  if (piece.kind === "bar") {
    const [light, dark] = paints[piece.color];
    return <span className={`block-bar ${piece.vertical ? "vertical" : piece.units ? "measuring" : "horizontal"}`} style={{ "--len": piece.length, "--light": light, "--dark": dark } as CSSProperties}>
      {Array.from({ length: piece.length }, (_, k) => <i key={k} />)}
    </span>;
  }
  return <Diagram piece={piece} />;
}
