import { useRef, useState } from "react";
import { ArrowRight, Check, Eye, Lightbulb, Minus, Plus, RotateCcw, Volume2 } from "lucide-react";
import { chime, say } from "@/lib/audio";
import { activeControl, columns, componentsOf, digit, fingerNames, move, ones, showHow, toolIntros, toolRounds, toolSamples, type Column, type Control } from "@/lib/counting";
import { roundsFor, type CountingTool, type WorkshopProps } from "@/lib/methods";
import { GuidePrompt, MethodResult, Speak, useNarration } from "./teaching";

type InstrumentProps = {
  value: number; onValue: (value: number) => void; locked?: boolean;
};
const place = (unit: Column) => unit === 1 ? "Đơn vị" : "Chục";

function Soroban({ value, onValue, locked }: InstrumentProps) {
  const touch = useRef<{ id: number; y: number; dragged: boolean } | null>(null);
  function bead(unit: Column, part: Control) {
    const top = part === 5;
    const name = top ? "hạt trên" : `hạt dưới thứ ${part}`;
    const worth = top ? unit * 5 : unit;
    const active = activeControl(digit(value, unit), part);
    const flip = () => onValue(move(value, unit, part));
    return <button key={part} className={`bead-control ${top ? "upper" : "lower"}`}
      style={{ top: top ? 0 : `${(part - 1) * 20}%` }} aria-pressed={active} disabled={locked}
      aria-label={`${place(unit)}: ${name}, giá trị ${worth}`}
      onPointerDown={(e) => {
        if (!e.isPrimary || locked) return;
        touch.current = { id: e.pointerId, y: e.clientY, dragged: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => { touch.current = null; }}
      onPointerUp={(e) => {
        const start = touch.current;
        if (!start || start.id !== e.pointerId || locked) return;
        const distance = e.clientY - start.y;
        start.dragged = Math.abs(distance) > 8;
        if (start.dragged && (distance > 0) === (top !== active)) flip();
      }}
      onClick={(e) => {
        if (e.detail === 0 || !touch.current?.dragged) flip();
        touch.current = null;
      }}>
      <span>{worth}</span>
    </button>;
  }
  return <div className="soroban" role="group" aria-label="Bàn tính Soroban hai cột">
    <div className="rod-labels">{columns.map((unit) => <div key={unit}>{place(unit)} <b>{digit(value, unit)}</b></div>)}</div>
    <div className="soroban-frame">
      {columns.map((unit) => <div key={unit} className={`soroban-column column-${unit}`}>
        <div className="soroban-upper">{bead(unit, 5)}</div>
        <div className="reckoning-beam" />
        <div className="soroban-lower">{ones.map((part) => bead(unit, part))}</div>
      </div>)}
    </div>
  </div>;
}

function Hands({ value, onValue, locked }: InstrumentProps) {
  return <div className="finger-board" role="group" aria-label="Hai bàn tay Finger Math">
    {columns.map((unit) => {
      const side = unit === 1 ? "Tay phải" : "Tay trái";
      const d = digit(value, unit);
      return <div key={unit} className={`hand-group column-${unit}`}>
        <div className="hand-caption"><strong>{side}</strong> {place(unit)} · {d * unit}</div>
        <div className="hand-drawing">
          <div className="hand-base" aria-hidden="true"><span /></div>
          {([5, ...ones] as const).map((finger) => <button key={finger} disabled={locked} className={`finger finger-${finger}`}
            aria-label={`${side}: ngón ${fingerNames[finger]}, giá trị ${finger === 5 ? unit * 5 : unit}`}
            aria-pressed={activeControl(d, finger)} onClick={() => onValue(move(value, unit, finger))}>
            <span className="digit-shape"><span className="digit-worth">{finger === 5 ? unit * 5 : unit}</span></span>
          </button>)}
          <div className="knuckles" aria-hidden="true"><i /><i /><i /></div>
        </div>
      </div>;
    })}
  </div>;
}

export function NumberTool({ tool, value, onValue, locked, sound, free = false }: InstrumentProps & {
  tool: CountingTool; sound: boolean; free?: boolean;
}) {
  const Display = tool === "soroban" ? Soroban : Hands;
  const components = componentsOf(value);
  function change(next: number) {
    if (next < 0 || next > 99 || locked) return;
    onValue(next);
    if (sound) void say(String(next));
  }
  return <div className="number-instrument">
    <div className="number-display">
      {free && <button className="round-button" aria-label="Bớt một" disabled={!value} onClick={() => change(value - 1)}><Minus size={22} /></button>}
      <div role="status" aria-label="Giá trị hiện tại"><strong>{value}</strong>
        {components.length > 1 && <span>= {components.join(" + ")}</span>}
      </div>
      {free && <button className="round-button" aria-label="Thêm một" disabled={value === 99} onClick={() => change(value + 1)}><Plus size={22} /></button>}
    </div>
    <Display value={value} onValue={change} locked={locked} />
    <div className="instrument-tools">
      <button disabled={locked} onClick={() => change(0)}><RotateCcw size={17} />Về 0</button>
      <button onClick={() => { void say(String(value)); }}><Volume2 size={18} />Nghe số</button>
    </div>
  </div>;
}

export function ToolGuide({ tool }: { tool: CountingTool }) {
  const beads = tool === "soroban";
  return <div className="method-guide">
    <div className="guide-title"><h2>{beads ? "Cách gảy hạt" : "Cách giơ ngón"}</h2><Speak text={toolIntros[tool]} /></div>
    <ol className="guide-list">
      <li><b>1</b><span><strong>{beads ? "Cột phải · Đơn vị" : "Tay phải · Đơn vị"}</strong>
        {beads ? "Chạm hạt dưới để đẩy lên. Mỗi hạt được tính là 1. Kéo hạt trên xuống để thêm 5." : "Ngón trỏ, giữa, áp út và út mỗi ngón là 1. Ngón cái là 5."}</span></li>
      <li><b>10</b><span><strong>{beads ? "Cột trái · Chục" : "Tay trái · Chục"}</strong>
        {beads ? "Mỗi hạt dưới là 10, hạt trên là 50. Chỉ tính các hạt được đẩy về thanh giữa." : "Mỗi ngón thường là 10, ngón cái là 50. Chạm ngón muốn giơ đến, bắt đầu từ ngón trỏ."}</span></li>
      <li><b>5</b><span><strong>Từ 4 sang 5</strong>{beads ? "Đẩy 4 hạt dưới ra xa thanh giữa và đưa hạt trên vào sát thanh." : "Gập 4 ngón thường lại, chỉ giơ ngón cái. Để tạo 6, giơ thêm ngón trỏ."}</span></li>
    </ol>
  </div>;
}

function ToolPractice({ tool, age, sound, record, history }: WorkshopProps & { tool: CountingTool }) {
  const [round, setRound] = useState(() => roundsFor(history, age, tool));
  const [step, setStep] = useState(0);
  const [value, setValue] = useState(0);
  const [solved, setSolved] = useState(false);
  const [help, setHelp] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [missed, setMissed] = useState<number[]>([]);
  const saved = useRef(false);
  const tasks = toolRounds(age, round);
  const task = tasks[step];
  useNarration(task?.read, sound);
  function check() {
    if (solved || saved.current) return;
    if (task.target !== value) {
      setMissed((old) => old.includes(step) ? old : [...old, step]);
      const tip = value < task.target ? "Số bé tạo còn nhỏ hơn. Mình thử thêm nhé!" : "Số bé tạo đang lớn hơn. Mình thử bớt nhé!";
      setFeedback(tip);
      if (sound) void say(tip);
      return;
    }
    setSolved(true); setHelp(false);
    setFeedback("Đúng rồi! Bé thử làm lại không nhìn mẫu nhé!");
    if (sound) chime("correct");
    if (step === tasks.length - 1) {
      saved.current = true;
      record(tool, missed);
    }
  }
  function advance(index: number) {
    setStep(index); setSolved(false); setHelp(false); setFeedback("");
    setValue(tasks[index]?.start ?? 0);
  }
  if (!task) return <MethodResult id={tool} title="Bé đã hoàn thành!" misses={missed.length}
    message="Bé thử biểu diễn cùng một số bằng cả bàn tính và hai bàn tay nhé."
    again={() => { setMissed([]); saved.current = false; setRound(round + 1); advance(0); }} />;
  return <div className="tool-practice">
    <div className="tool-question"><span>Câu {step + 1}/{tasks.length}</span><h3>{task.label}</h3><Speak text={task.read} label="Nghe câu hỏi" /></div>
    <NumberTool tool={tool} value={value} onValue={(n) => { setValue(n); setFeedback(""); }} locked={solved} sound={sound} />
    {feedback && <p role="status" className={solved ? "method-good" : "method-retry"}>{feedback}</p>}
    {help && <p className="sample-answer">{showHow(task.target, tool)}</p>}
    <div className="dual-action">
      {solved ? <button className="primary green" onClick={() => advance(step + 1)}>{step + 1 === tasks.length ? "Xem kết quả" : "Tiếp tục"}<ArrowRight size={19} /></button> : <>
        <button className="secondary" aria-expanded={help} onClick={() => { setHelp(!help); if (!help && sound) void say(showHow(task.target, tool)); }}>
          <Lightbulb size={19} />{help ? "Ẩn gợi ý" : "Gợi ý"}</button>
        <button className="primary blue" onClick={check}><Check size={19} />Kiểm tra</button>
      </>}
    </div>
  </div>;
}

export function ToolWorkshop(props: WorkshopProps & { tool: CountingTool }) {
  const { tool, age, sound } = props;
  const [practice, setPractice] = useState(false);
  const [value, setValue] = useState(0);
  const [lastSample, setLastSample] = useState<number>();
  useNarration(practice ? undefined : toolIntros[tool], sound);
  return <div className="method-workspace instrument-space">
    <section className="work-panel tool-work">
      <div className="work-switch" role="group" aria-label="Chế độ sử dụng">
        <button aria-pressed={!practice} onClick={() => setPractice(false)}>Tự khám phá</button>
        <button aria-pressed={practice} onClick={() => setPractice(true)}>Luyện 5 câu</button>
      </div>
      {practice ? <ToolPractice {...props} /> : <>
        <NumberTool tool={tool} value={value} onValue={(n) => { setValue(n); setLastSample(undefined); }} sound={sound} free />
        <div className="sample-values"><span><Eye size={19} />Xem mẫu</span>
          {toolSamples[age].map((sample) => <button key={sample} aria-pressed={lastSample === sample} onClick={() => {
            setValue(sample); setLastSample(sample); if (sound) void say(showHow(sample, tool));
          }}>{sample}</button>)}
        </div>
        {lastSample !== undefined && <p className="sample-answer" role="status">{showHow(lastSample, tool)}</p>}
      </>}
    </section>
    <aside className="guide-aside"><ToolGuide tool={tool} /><GuidePrompt heading="Cứ thong thả nhé!" text={age === 0 ? "Bé làm quen từ một đến năm trước. Mình không cần tính nhanh." : "Bé thử đoán kết quả trước, rồi dùng dụng cụ để kiểm tra. Không cần chạy đua nhé!"} /></aside>
  </div>;
}
