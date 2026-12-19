import { useState } from "react";
import { Check, Lightbulb, RotateCcw, X } from "lucide-react";
import { describe, type Exercise } from "@/lib/exercise";
import { chime } from "@/lib/audio";
import { moveStroke, strokeNames, strokes, type IQLook } from "@/lib/iq/figures";
import type { IQActivity } from "@/lib/iq/catalog";
import { Dialog } from "./shared";
import { Speak } from "./teaching";
import { IQScene, SizeSample } from "./iq-figures";
import { PieceView } from "./pieces";

type BoardProps = {
  question: Exercise; cleared: boolean; wrong: number | null; sound: boolean;
  mark: (correct: boolean, index: number) => void; onTouch: () => void;
};

type Sticks = Extract<IQLook, { type: "sticks" }>;
export function StickDigit({ number, selected, onPick, landed }: { number: number; selected?: string; landed?: string; onPick?: (s: string) => void }) {
  return <div className="iq-stick-digit" role="group" aria-label={`Chữ số ${number} ghép từ que`}>
    {Object.entries(strokeNames).map(([segment, label]) => {
      const present = strokes[number].includes(segment);
      const state = selected === segment ? "lifted" : segment === landed ? "landed" : present ? "lit" : "slot";
      return <button key={segment} className={`iq-stroke segment-${segment} ${state}`} data-position={segment}
        disabled={!onPick || (!present && !selected)} aria-pressed={selected === segment}
        aria-label={`${present ? "Que" : "Vị trí trống"} ${label}`} onClick={() => onPick?.(segment)}><span /></button>;
    })}
  </div>;
}

function MoveOne({ data, cleared, mark, onTouch, sound }: Pick<BoardProps, "cleared" | "mark" | "onTouch" | "sound"> & { data: Sticks }) {
  const [from, setFrom] = useState("");
  const [landing, setLanding] = useState("");
  const initial = data.initial;
  function pick(key: string) {
    if (cleared) return;
    if (strokes[initial].includes(key)) {
      setFrom(key === from ? "" : key); setLanding("");
      onTouch(); if (sound) chime("tap"); return;
    }
    if (!from) return;
    const ok = moveStroke(initial, from, key) === data.target;
    setLanding(key); setFrom(""); mark(ok, ok ? 1 : 0);
  }
  return <div className="iq-move-one">
    <div className="iq-stick-line">
      <StickDigit number={cleared ? data.target : initial} selected={from} landed={cleared ? landing : undefined} onPick={cleared ? undefined : pick} />
      {data.equation && <strong>{data.equation}</strong>}
    </div>
    <div className="iq-move-help">
      <p role="status">{cleared ? "Bé đã chuyển đúng một que!" : from ? "Chạm vào một nét đứt để đặt que." : landing ? "Que đã trở về chỗ cũ. Thử cách khác nhé!" : "Chạm vào một que để nhấc lên."}</p>
      {!cleared && <button aria-label="Đặt lại que" disabled={!from && !landing} onClick={() => { setLanding(""); setFrom(""); onTouch(); }} className="round-button"><RotateCcw size={19} /></button>}
    </div>
  </div>;
}

export function IQOption({ question, index }: { question: Exercise; index: number }) {
  const item = question.choices[index];
  const diagram = question.diagram;
  if (diagram?.type === "sizes") return <><SizeSample data={diagram} size={index + 1} /><small>{String(item)}</small></>;
  if (typeof item === "string") return <span className={`iq-word-answer${item.length === 1 ? " single-mark" : ""}`}>{item}</span>;
  return <PieceView piece={item} compact />;
}

export function IQBoard(props: BoardProps) {
  const { question: q, wrong, cleared, mark } = props;
  if (q.diagram?.type === "sticks") return <MoveOne {...props} data={q.diagram} />;
  const long = q.choices.some((c) => typeof c === "string" && c.length >= 7);
  const hasScene = q.scene.length > 0 || q.diagram;
  return <div className={`iq-board${hasScene ? "" : " no-scene"}`}>
    {hasScene && <div className="iq-scene"><IQScene question={q} /></div>}
    <div role="group" aria-label="Chọn đáp án" className={`iq-options${long ? " long-options" : ""}`}>
      {q.choices.map((item, index) => {
        const state = cleared ? index === q.answer ? "right" : "other" : index === wrong ? "wrong" : "";
        return <button className={`answer-choice ${state}`} key={index} aria-label={describe(item)} onClick={() => mark(index === q.answer, index)} disabled={cleared}>
          <IQOption question={q} index={index} />
          {(state === "right" || state === "wrong") && <span className="verdict">{state === "right" ? <Check size={18} /> : <X size={18} />}</span>}
        </button>;
      })}
    </div>
  </div>;
}

export function IQGuide({ activity, onClose }: { activity: IQActivity; onClose: () => void }) {
  return <Dialog className="iq-guide" labelledBy="guide-heading" onClose={onClose}>
    <h2 id="guide-heading">{activity.title}</h2>
    <div className="iq-guide-rule"><Lightbulb size={22} /><p>{activity.rule}</p></div>
    <h3>Ví dụ</h3><p>{activity.example}</p>
    <div className="iq-guide-controls"><Speak text={`${activity.rule} ${activity.example}`} label="Nghe cách làm" />
      <button className="primary blue" onClick={onClose}>Đã hiểu <Check size={18} /></button></div>
  </Dialog>;
}
