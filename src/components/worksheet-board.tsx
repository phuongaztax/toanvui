import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { chime, say, stopVoice } from "@/lib/audio";
import type { Exercise } from "@/lib/exercise";
import { bondOrder, fieldCues, fieldImages, fieldNames, isBond, type Field, type SheetGroup, type SheetProblem } from "@/lib/worksheets";
import { Art } from "./shared";

type BoardProps = {
  task: SheetProblem; group: SheetGroup; question: Exercise; sound: boolean; demo: number;
  cleared: boolean; wrong: number | null; mark: (correct: boolean, index: number) => void;
  onInteract: (cue?: string) => void;
};

function numberAudio(n: number, sound: boolean) {
  if (sound) void say(String(n));
}

function NumberPad({ choices, onAnswer, wrong, done, disabled, label, correct }: {
  choices: Exercise["choices"]; onAnswer: (n: number, i: number) => void; wrong: number | null; done: boolean;
  disabled?: boolean; label: string; correct?: number;
}) {
  return <div role="group" className={`sheet-pad keys-${choices.length}`} aria-label={label}>
    {choices.map((value, i) => {
      const state = done ? (value === correct ? "right" : "other") : wrong === i ? "wrong" : "";
      return <button key={i} className={`sheet-key ${state}`} disabled={disabled || done}
        onClick={() => onAnswer(Number(value), i)} aria-label={String(value)}>{String(value)}
        {(state === "right" || state === "wrong") && <span className="verdict">{state === "right" ? <Check size={17} /> : <X size={16} />}</span>}
      </button>;
    })}
  </div>;
}

function gridSize(n: number, full = false): CSSProperties {
  const cols = full ? n : n < 4 ? n : n === 4 ? 2 : 3;
  return { "--columns": Math.max(1, cols), "--rows": n && cols ? Math.ceil(n / cols) : 1 } as CSSProperties;
}

function ArithmeticBoard({ task, group, question, sound, demo, cleared, wrong, mark, onInteract }: BoardProps) {
  const removing = group === "phep-tru";
  const [picked, setPicked] = useState<number[]>([]);
  const [fresh, setFresh] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const { a, b } = task;
  const amount = a + b;
  const canAnswer = !removing || picked.length === b;
  useEffect(() => {
    if (!demo || removing) return;
    let index = 0;
    function count() {
      index += 1;
      setPicked(Array.from({ length: index }, (_, i) => i));
      numberAudio(index, sound);
      if (index < amount) timer.current = window.setTimeout(count, 940);
    }
    timer.current = window.setTimeout(count, 90);
    return () => window.clearTimeout(timer.current);
  }, [demo, removing, sound, amount]);

  function reset() {
    window.clearTimeout(timer.current);
    stopVoice(); setPicked([]); setFresh(true); onInteract();
  }
  function touch(index: number) {
    window.clearTimeout(timer.current);
    onInteract();
    const old = picked.indexOf(index);
    if (removing && old >= 0) {
      setPicked(picked.filter((n) => n !== index)); setFresh(true);
      if (sound) chime("tap");
      return;
    }
    if (old < 0) {
      if (removing && picked.length >= b) return;
      setPicked([...picked, index]);
    }
    numberAudio(old < 0 ? picked.length + 1 : old + 1, sound);
  }
  function symbols(pictures: string[], start: number) {
    if (!pictures.length) return <div className="sheet-no-objects" aria-label="Nhóm trống">0</div>;
    return <div className="sheet-objects" data-size={pictures.length} style={gridSize(pictures.length, removing)}>
      {pictures.map((name, i) => {
        const index = i + start;
        const n = picked.indexOf(index);
        return <button key={i} className={`sheet-object${removing && n >= 0 ? " crossed" : ""}`} onClick={() => touch(index)}
          aria-pressed={n >= 0} aria-label={`${task.noun} thứ ${index + 1}`} disabled={cleared || (removing && n === -1 && canAnswer)}>
          <Art name={`sheets/${name}`} />
          {n >= 0 && (removing ? <X className="cross-mark" /> : <span className="count-label">{n + 1}</span>)}
        </button>;
      })}
    </div>;
  }
  return <div className={`worksheet-board ${removing ? "remove-sweets" : "add-pictures"}`}>
    <div className="sheet-trays">
      <div className="sheet-tray">{symbols(task.left, 0)}</div>
      {!removing && <><b className="sheet-plus" aria-hidden="true">+</b><div className="sheet-tray">{symbols(task.right, a)}</div></>}
    </div>
    <div className="sheet-math-row">
      <div className="sheet-expression"><span>{a}</span><b>{removing ? "−" : "+"}</b><span>{b}</span>=
        <span className={cleared ? "known" : "unknown"}>{cleared ? String(question.choices[question.answer]) : "?"}</span>
      </div>
      <button className="round-button sheet-undo" aria-label={removing ? "Gạch lại" : "Đếm lại"} disabled={cleared || (!picked.length && !demo)} onClick={reset}><RotateCcw size={19} /></button>
    </div>
    {removing && <div className={`cross-progress${canAnswer ? " ready" : ""}`} role="status">
      {canAnswer && <Check size={17} />} Đã gạch {picked.length}/{b} viên kẹo{canAnswer ? ". Bé chọn kết quả nhé!" : ""}
    </div>}
    <NumberPad choices={question.choices} label="Chọn kết quả" correct={Number(question.choices[question.answer])} done={cleared}
      wrong={fresh ? null : wrong} disabled={!canAnswer} onAnswer={(_, i) => { setFresh(false); mark(i === question.answer, i); }} />
  </div>;
}

type Counts = Record<Field, number[]>;
function BondBoard({ task, group, question, sound, cleared, mark, onInteract }: BoardProps) {
  const order = bondOrder(group);
  const split = group === "tach-so";
  const [active, setActive] = useState<Field>(order[0]);
  const [filled, setFilled] = useState<Field[]>([]);
  const [counts, setCounts] = useState<Counts>({ whole: [], left: [], right: [] });
  const [incorrect, setIncorrect] = useState<number | null>(null);

  function focus(field: Field, speak = true) {
    onInteract(fieldCues[field]); setActive(field); setIncorrect(null);
    if (speak && sound) void say(fieldCues[field]);
  }
  function count(field: Field, i: number) {
    if (!filled.includes(field) && field !== active) focus(field, false);
    else onInteract();
    const before = counts[field].indexOf(i);
    if (before === -1) setCounts({ ...counts, [field]: [...counts[field], i] });
    numberAudio(before < 0 ? counts[field].length + 1 : before + 1, sound);
  }
  function enter(value: number, index: number) {
    if (cleared || filled.includes(active)) return;
    if (value !== fieldImages(task, active).length) {
      setIncorrect(index); mark(false, index); return;
    }
    const done = [...filled, active];
    setFilled(done); setIncorrect(null);
    const next = order.find((field) => !done.includes(field));
    if (next) {
      if (sound) chime("tap");
      focus(next);
    } else mark(true, index);
  }
  function box(field: Field) {
    const images = fieldImages(task, field);
    const done = filled.includes(field);
    const current = active === field && !done;
    const label = fieldNames[field];
    return <div className={`bond-box field-${field}${current ? " is-current" : ""}${done ? " is-done" : ""}`} key={field}>
      <div className="bond-icons" data-size={images.length} style={gridSize(images.length, field === "whole")}>
        {images.map((name, i) => {
          const n = counts[field].indexOf(i);
          return <button className="sheet-object" key={i} onClick={() => count(field, i)} disabled={done || cleared}
            aria-label={`${label}: ${task.noun} thứ ${i + 1}`} aria-pressed={n >= 0}>
            <Art name={`sheets/${name}`} />
            {!done && n >= 0 && <span className="count-label">{n + 1}</span>}
          </button>;
        })}
      </div>
      <button className="bond-field" aria-label={`${label}: ${done ? images.length : "chưa điền"}`} aria-pressed={current}
        onClick={() => focus(field)} disabled={done || cleared}>
        {done ? images.length : "?"}
      </button>
    </div>;
  }
  const parts = <div className="bond-parts">{box("left")}{box("right")}</div>;
  return <div className="worksheet-board bond-board">
    <div className={`bond-layout ${split ? "splitting" : "joining"}`}>
      {split ? box("whole") : parts}
      <svg className="bond-branches" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 0L24 28M50 0L76 28" stroke="#9bb7d7" fill="none" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      {split ? parts : box("whole")}
    </div>
    <div className="field-label" role="status">{cleared ? <><Check size={19} />Đã điền đủ 3 ô</> : <>{fieldNames[active]} có mấy hình? <span>{filled.length}/3 ô</span></>}</div>
    <NumberPad choices={question.choices} label="Điền số vào ô đang chọn" done={cleared} wrong={incorrect} onAnswer={enter} />
  </div>;
}

export function WorksheetBoard(props: BoardProps) {
  return isBond(props.group) ? <BondBoard {...props} /> : <ArithmeticBoard {...props} />;
}
