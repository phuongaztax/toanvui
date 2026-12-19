import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { colorNames, colors, pictureNames, shape, shapeNames, type Exercise, type Picture } from "@/lib/exercise";
import { type Cutting, type IQLook } from "@/lib/iq/figures";
import { PieceView } from "./pieces";
import { Art } from "./shared";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ink = ["#428af6", "#f99b3a", "#25b991", "#9c71e8", "#e16594"];
function Pictures({ name, count }: { name: Picture; count: number }) {
  return <>{range(count).map((j) => <Art key={j} name={name} alt={pictureNames[name]} />)}</>;
}
function Plot({ data }: { data: Extract<IQLook, { type: "pictures" | "bars" }> }) {
  const { labels, counts } = data;
  if (data.type === "pictures") return <div className="iq-pictograph">
    {labels.map((name, i) => <div className="picto-row" key={name}><span>{pictureNames[name]}</span>
      {range(5).map((k) => <div key={k}>{k < counts[i] && <Art name={name} alt={pictureNames[name]} />}</div>)}
    </div>)}
  </div>;
  return <div className="iq-bar-chart" role="img" aria-label={labels.map((name, i) => `${pictureNames[name]}: ${counts[i]}`).join(", ")}>
    {range(6).map((n) => <span key={n} style={{ bottom: `${n * 20}%` }}><b>{n}</b></span>)}
    {labels.map((name, i) => <div key={name} className="iq-bar" style={{ height: `${counts[i] * 20}%`, backgroundColor: ink[i] }}>
      <Art name={name} />
    </div>)}
  </div>;
}

function Venn({ data }: { data: Extract<IQLook, { type: "venn" | "venn-count" }> }) {
  const left = data.type === "venn" ? "Màu " + colorNames[colors[data.color]] : data.even ? "Số chẵn" : "Số lẻ";
  const right = data.type === "venn" ? shapeNames[data.shape] : `Lớn hơn ${data.threshold}`;
  return <div className="iq-venn-box">
    {data.type === "venn" && <div className="venn-sample"><small>Hình mẫu</small><PieceView piece={shape(...data.candidate)} /></div>}
    <div className="iq-venn">
      <span>{left}</span><span>{right}</span>
      <div className="iq-venn-rings">
        {range(3).map((i) => <div key={i} className="venn-subset">
          {data.type === "venn" ? <b>{["A", "B", "C"][i]}</b> : data.groups[i].map((n) => <b key={n}>{n}</b>)}
        </div>)}
      </div>
    </div>
  </div>;
}

function Balance({ data }: { data: Extract<IQLook, { type: "balance" }> }) {
  const { left, right, askOne, count, ratio } = data;
  return <div className="iq-balance">
    <div className="iq-pans">
      <div><Pictures name={left} count={askOne ? count : 1} /></div>
      <div>{right === "kg" ? <b>{ratio * count} kg</b> : <Pictures name={right} count={ratio} />}</div>
    </div>
    <svg viewBox="0 0 430 71" fill="none" aria-hidden="true">
      <path d="M99 2V21H331V2" stroke="#f59a20" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10" />
      <path d="M206 24L188 62H242L224 24Z" fill="#497ddc" />
      <path d="M166 65H264" stroke="#275ab5" strokeWidth="11" strokeLinecap="round" />
      <circle cx="215" cy="21" r="15" fill="#ffcd53" stroke="#de7d19" strokeWidth="3" /><circle cx="215" cy="21" r="6" fill="#fff7d1" />
    </svg>
  </div>;
}

function Ruler({ start, end }: { start: number; end: number }) {
  const x = (n: number) => 20 + n * 35;
  const a = x(start), b = x(end);
  return <svg className="iq-ruler" viewBox="0 0 460 160" role="img" aria-label={`Đầu bút ở vạch ${start}, cuối bút ở vạch ${end}. Đơn vị xăng-ti-mét.`}>
    <rect x="2" y="75" width="456" height="73" rx="9" fill="#ffdf7d" stroke="#fbb239" strokeWidth="3" />
    {range(13).map((n) => <g key={n}>
      <path d={`M${x(n)} 76v25`} stroke="#734819" strokeWidth="2.6" />
      {n < 12 && <path d={`M${x(n) + 17.5} 76v11`} stroke="#98672b" strokeWidth="1.7" />}
      <text x={x(n)} y="128" fontFamily="var(--body)" fontSize="20" fontWeight="900" textAnchor="middle" fill="#543206">{n}</text>
    </g>)}
    <path d={`M${a} 20H${b - 22}V51H${a}Z`} fill="#53b7fc" />
    <path d={`M${a} 41H${b - 22}V51H${a}Z`} fill="#247de8" />
    <path d={`M${b - 22} 20L${b} 35.5L${b - 22} 51Z`} fill="#e7ab76" />
    <path d={`M${b - 8} 30L${b} 35.5L${b - 8} 41Z`} fill="#263757" />
    <rect x={a} y="20" width="15" height="31" rx="3" fill="#ff6e86" /><rect x={a + 13} y="20" width="10" height="31" fill="#afc9de" />
    <path d={`M${a} 52V103M${b} 39V103`} stroke="#e24748" strokeDasharray="5 4" strokeWidth="2.5" />
    <text x="10" y="56" fill="#456387" fontFamily="var(--body)" fontSize="19" fontWeight="900">cm</text>
  </svg>;
}

function Orchard({ data }: { data: Extract<IQLook, { type: "trees" }> }) {
  return <div className="iq-orchard">
    <div>{range(data.count).map((n) => <div key={n}>
      <svg viewBox="0 0 60 82" aria-hidden="true"><ellipse cx="30" cy="75" rx="24" ry="5" fill="#c5e9af" />
        <path d="m26 39-2 36h12l-3-36" fill="#a36436" /><path d="m28 56-10-12m12 17 11-14" stroke="#a36436" strokeWidth="4" />
        <path d="M9 27C4 8 24 3 29 3q22-2 23 24c15 16-3 32-21 24-20 11-40-10-22-24" fill="#43ba72" />
        <ellipse cx="26" cy="21" rx="18" ry="15" fill="#82db65" />
        {[[17, 30], [32, 18], [38, 37]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="5.2" fill="#ff5c52" />)}
      </svg>
      {n < data.count - 1 && <span>{data.gap ? `${data.gap} m` : ""}</span>}
    </div>)}</div>
    {data.span && <strong>{data.span} m</strong>}
  </div>;
}

function Stairs({ from, to, steps }: { from: number; to: number; steps: number }) {
  const flights = to - from, h = 38 * flights + 55;
  return <svg className="iq-stairs" viewBox={`0 0 ${flights * 104 + 86} ${h}`} role="img" aria-label={`Tầng ${from} tới tầng ${to}, mỗi đoạn ${steps} bậc`}>
    {range(flights + 1).map((i) => <g key={i} transform={`translate(${i * 104 + 5} ${h - 18 - i * 38})`}>
      <path d="M0 0H70" stroke="#2e77c6" strokeWidth="6" strokeLinecap="round" />
      <text x="35" y="-12" fontSize="16" fill="#284a7c" textAnchor="middle" fontFamily="var(--body)" fontWeight="900">Tầng {from + i}</text>
      {i < flights && range(steps).map((_, j) => <path key={j} d={`M${70 + j * 34 / steps} ${-j * 38 / steps}v${-38 / steps}h${34 / steps}`} stroke="#e79224" strokeWidth="3" fill="none" />)}
    </g>)}
  </svg>;
}

function Queue({ data }: { data: Extract<IQLook, { type: "queue" }> }) {
  return <div className="iq-queue">
    {data.total && <p>Cả hàng: {data.total} bạn</p>}
    <div><span><ArrowLeft />{data.leftRank ? `Thứ ${data.left ?? "?"}` : `${data.left ?? "?"} bạn`}</span>
      <span className="queue-child"><Art name="girl" />An</span>
      <span>{data.rightRank ? `Thứ ${data.right ?? "?"}` : `${data.right ?? "?"} bạn`}<ArrowRight /></span>
    </div>
  </div>;
}

const cutPaths: Record<Cutting, string> = {
  diagonal: "M6 6 94 94", upright: "M50 6V94", horizontal: "M6 50H94", cross: "M50 6V94M6 50H94",
  both: "M6 6 94 94M94 6 6 94", corner: "M6 53 51 6",
};
function CutPaper({ kind }: { kind: Cutting }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="6" width="88" height="88" rx="2" fill="#ffe593" stroke="#ec9d20" strokeWidth="2.3" />
    <path d={cutPaths[kind]} fill="none" stroke="#a24736" strokeWidth="3" strokeDasharray="6 3" /></svg>;
}

function Tile({ index }: { index: number }) {
  const triangle = ["M0 50 50 0 50 50Z", "M0 0 50 50 0 50Z", "M0 0 50 0 50 50Z", "M0 0 50 0 0 50Z"][index];
  return <svg viewBox="0 0 50 50" aria-hidden="true"><rect width="50" height="50" fill="#ffdb86" /><path d={triangle} fill="#3290ec" /></svg>;
}

function CubeStacks({ heights }: { heights: number[] }) {
  const max = Math.max(...heights);
  return <svg viewBox={`0 0 ${heights.length * 54 + 29} ${max * 47 + 24}`} className="iq-cubes" role="img" aria-label={`Độ cao các cột: ${heights.join(", ")}`}>
    {heights.map((h, x) => range(h).map((i) => <g key={`${x}-${i}`} transform={`translate(${54 * x + 4} ${47 * (max - i - 1) + 17})`} fill={ink[x]} stroke="white" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M0 0 15 -12H69L54 0Z" /><path d="M0 0 15 -12H69L54 0Z" fill="#fff" opacity=".28" />
      <path d="M54 0 69 -12V35L54 47Z" /><path d="M54 0 69 -12V35L54 47Z" fill="#002761" opacity=".18" />
      <rect width="54" height="47" rx="3" />
    </g>))}
  </svg>;
}

function VerticalSum({ data }: { data: Extract<IQLook, { type: "column" }> }) {
  return <div className="vertical-sum">{data.lines.map((row, i) => <div key={i}>
    <span>{i === 1 ? data.sign : ""}</span>
    {[...String(row)].map((v, col) => i === data.row && col === data.column ? <b key={col}>?</b> : <span key={col}>{v}</span>)}
  </div>)}</div>;
}

function Week({ day }: { day: number }) {
  return <div className="iq-calendar">
    <div><strong>Tháng 6 · 2026</strong><span>Hôm nay: {day}</span></div>
    <div>{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => <b key={d}>{d}</b>)}
      {range(30).map((d) => <span key={d} className={d + 1 === day ? "marked" : undefined}>{d + 1}</span>)}
    </div>
  </div>;
}

export function SizeSample({ data, size }: { data: Extract<IQLook, { type: "sizes" }>; size: number }) {
  return <span className="iq-sample" style={{ "--scale": [.36, .66, 1][size - 1] } as CSSProperties}><PieceView piece={shape(data.shape, data.color)} /></span>;
}

// Same diagram in a session and on a printable page. No answer state in this view.
export function IQFigure({ data }: { data: IQLook }) {
  switch (data.type) {
    case "word": return <div className="iq-word">“{data.text}”</div>;
    case "cards": return <div className="iq-cards">{data.values.map((v,i) => <span key={i} className={v === "?" ? "ask" : ""}>{v}</span>)}</div>;
    case "change": return <div className="iq-change">
      <div className="iq-count-grid" style={{ "--tiles": Math.min(5, data.start + Math.max(0, data.change)) } as CSSProperties}>
        {range(data.start + Math.max(0, data.change)).map((i) => <div key={i} className={i >= data.start ? "added-iq" : i >= data.start + data.change ? "removed-iq" : ""}>
          <Art name={data.image} alt={pictureNames[data.image]} />
        </div>)}
      </div>
      {data.line && <strong>{data.line}</strong>}
    </div>;
    case "pictures": case "bars": return <Plot data={data} />;
    case "venn": case "venn-count": return <Venn data={data} />;
    case "table": return <table className="iq-data-table"><tbody>{data.rows.map((row,i) => <tr key={i}>
      <th scope="row">{data.labels[i]}</th>{row.map((v,j) => <td key={j} className={v === "?" ? "ask" : ""}>{v}</td>)}
    </tr>)}</tbody></table>;
    case "balance": return <Balance data={data} />;
    case "ruler": return <Ruler start={data.start} end={data.end} />;
    case "digital": return <div className="iq-digital">{String(data.hour).padStart(2, "0")}:{String(data.minute).padStart(2, "0")}</div>;
    case "trees": return <Orchard data={data} />;
    case "stairs": return <Stairs {...data} />;
    case "dots": return <div className="iq-dots">{data.sequence.map((n,i) => n === null ? <b className="ask" key={i}>?</b> :
      <div key={i}>{range(9).map((j) => <i key={j} className={j >= 9 - n ? "lit" : ""} />)}</div>)}</div>;
    case "sizes": return <div className="iq-sizing">{data.sequence.map((n,i) => n ? <SizeSample key={i} data={data} size={n} /> : <b key={i} className="ask">?</b>)}</div>;
    case "growth": return <div className="iq-growth">
      <Art name="star" />{data.groups.map((n,i) => <span key={i}>{range(n).map((j) => <i key={j} />)}<Art name="star" /></span>)}<b className="ask">?</b><Art name="star" />
    </div>;
    case "queue": return <Queue data={data} />;
    case "ages": return <div className="iq-ages"><div><Art name="boy" />Em · {data.first} tuổi</div><b>{data.years < 0 ? "−" : "+"}{Math.abs(data.years)} năm</b><div><Art name="girl" />Chị · {data.second} tuổi</div></div>;
    case "shopping": return <div className="iq-shop"><strong>Bé có {data.cash}.000 đồng</strong>
      <div>{data.goods.map((v,i) => <div key={i}><Art name={v} alt={pictureNames[v]} /><span>{data.prices[i]}.000 đ</span></div>)}</div>
    </div>;
    case "facing": return <div className="iq-facing"><Art name={data.right ? data.after : data.before} />
      <div className={!data.right ? "look-left" : ""}><ArrowRight size={35} /><Art name={data.actor} /></div>
      <Art name={data.right ? data.before : data.after} /></div>;
    case "tile": return <div className="iq-puzzle">
      <div className="iq-diamond" role="img" aria-label="Hình thoi xanh còn thiếu một mảnh">{range(4).map((n) => n === data.missing ? <b className="ask" key={n}>?</b> : <Tile index={n} key={n} />)}</div>
      <div className="iq-cuts">{data.options.map((v,i) => <div key={v}><Tile index={v} /><b>{["A", "B", "C"][i]}</b></div>)}</div>
    </div>;
    case "cuts": return <div className="iq-cuts">{data.variants.map((v, i) => <div key={v}><CutPaper kind={v} /><b>{["A", "B", "C"][i]}</b></div>)}</div>;
    case "fan": return <svg className="iq-fan" viewBox="0 0 320 185" role="img" aria-label="Tam giác lớn chia thành nhiều tam giác chung đỉnh">
      <g transform={data.reversed ? "translate(320,185) rotate(180)" : undefined} fill="#ffeca5" stroke="#ad6519" strokeWidth="3.7" strokeLinejoin="round">
        <path d="M10 173 160 10 310 173Z" />
        {range(data.parts - 1).map((n) => <path key={n} d={`M160 10L${10 + (n + 1) * 300 / data.parts} 173`} />)}
      </g></svg>;
    case "grid-count": return <div className="iq-grid-count" style={{ "--cols": data.columns } as CSSProperties}>
      {range(data.rows * data.columns).map((j) => <i key={j} />)}
    </div>;
    case "cubes": return <CubeStacks heights={data.heights} />;
    case "pyramid": return <div className="pyramid-art iq-pyramid">{[0, 1, 3].map((start, i) => <span key={i}>{data.values.slice(start, start + i + 1).map((v,j) => <b key={j} className={v === null ? "ask" : ""}>{v ?? "?"}</b>)}</span>)}</div>;
    case "bundles": return <div className="iq-bundles"><div>{range(data.tens).map((i) => <span key={i} className="bundle">{range(10).map((j) => <i key={j} />)}</span>)}</div>
      {data.units > 0 && <div>{range(data.units).map((j) => <i key={j} />)}</div>}</div>;
    case "column": return <VerticalSum data={data} />;
    case "week": return <Week day={data.day} />;
    case "lengths": return <div className="iq-string"><span>Nối thêm</span><div>{data.values.slice(0,2).map((v,i) => <b style={{ flexGrow: v }} key={i}>{v} cm</b>)}</div><span>Cắt bớt {data.values[2]} cm</span></div>;
    case "sticks": return null;
  }
}

export function IQScene({ question }: { question: Exercise }) {
  if (question.diagram) return <IQFigure data={question.diagram} />;
  if (!question.scene.length) return null;
  return <div className={`question-scene scene-row pieces-${question.scene.length}`}>
    {question.scene.map((item, i) => <PieceView key={i} piece={item} />)}
  </div>;
}
