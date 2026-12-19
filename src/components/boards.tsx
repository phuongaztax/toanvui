import { useEffect, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { appleTotals, memoryCards, spoken } from "@/lib/game-rounds";
import type { Age } from "@/lib/learning";
import { describe, type Exercise, type Piece } from "@/lib/exercise";
import { chime, say } from "@/lib/audio";
import { Art } from "./shared";
import { CountGroup, PieceView } from "./pieces";

type BoardProps = { question: Exercise; sound: boolean; cleared: boolean; wrong: number | null; onChoose: (index: number) => void };

function Scene({ question, sound, demo = 0, cleared = false }: { question: Exercise; sound: boolean; demo?: number; cleared?: boolean }) {
  const { scene, layout, counters } = question;
  if (!scene.length) return null;
  const expression = <div className={`question-scene scene-${layout ?? "row"} pieces-${scene.length}`}>
    {scene.map((piece, i) => <PieceView key={i} sound={sound} demo={demo} canCount
      piece={cleared && question.narration && piece === "?" ? question.choices[question.answer] : piece} />)}
  </div>;
  if (question.directions) return <div className="route-puzzle">
    <div className="route-steps" aria-label="Hướng di chuyển">{question.directions.map((arrow, i) => <span key={i}>{arrow}</span>)}</div>
    {expression}
  </div>;
  if (!counters) return expression;
  return <div className={`picture-equation ${counters.change < 0 ? "subtract" : "add"}${cleared || demo ? " resolved" : ""}`}>
    <CountGroup name={counters.name} count={counters.start + counters.change} change={counters.change}
      interactive compact={false} sound={sound} demo={demo} />
    {expression}
  </div>;
}

export function ChoiceBoard({ question, sound, wrong, cleared, onChoose, demo }: BoardProps & { demo: number }) {
  return <div className={`quiz-board${question.scene.length ? "" : " choice-only"}`}>
    <Scene question={question} sound={sound} demo={demo} cleared={cleared} />
    <div className={`answer-options options-${question.choices.length}${question.choices.some((p) => typeof p === "string" && /[·×+−]/.test(p)) ? " numeric-phrases" : ""}`} role="group" aria-label="Chọn đáp án">
      {question.choices.map((piece, index) => {
        const state = cleared ? index === question.answer ? "right" : "other" : index === wrong ? "wrong" : "";
        return <button className={`answer-choice ${state}`} key={index} aria-label={`${index + 1}. ${describe(piece)}`}
          onClick={() => onChoose(index)} disabled={cleared}>
          <PieceView piece={piece} compact />
          {(state === "right" || state === "wrong") && <span className="verdict">{state === "right" ? <Check size={18} /> : <X size={17} />}</span>}
        </button>;
      })}
    </div>
  </div>;
}

export function BubbleBoard({ question, wrong, cleared, onChoose }: BoardProps) {
  return <div className="bubble-board">
    <Scene question={question} sound={false} />
    <div className="bubble-field" role="group" aria-label="Các bong bóng số">
      <Art name="fish" className="fish-one" /><Art name="fish" className="fish-two" />
      {question.choices.map((value, index) => <button key={index} disabled={cleared}
        className={`number-bubble bubble-${index} ${cleared ? index === question.answer ? "popped" : "other" : wrong === index ? "wrong" : ""}`}
        onClick={() => onChoose(index)} aria-label={`Bong bóng số ${value}`}>
          <span>{cleared && index === question.answer ? <Check /> : String(value)}</span>
        </button>)}
    </div>
  </div>;
}

export function AppleBoard({ age, question, sound, cleared, onChoose, onChange }: BoardProps & { age: Age; onChange: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  function toggle(i: number) {
    const next = picked.includes(i) ? picked.filter((x) => i !== x) : [...picked, i];
    onChange();
    setPicked(next);
    if (sound) {
      if (next.length) void say(String(next.length));
      else chime("tap");
    }
  }
  return <div className="apple-board">
    <Scene question={question} sound={false} />
    <div className={`apple-field apple-rows-${age}`} role="group" aria-label="Vườn táo">
      {Array.from({ length: appleTotals[age] }, (_, index) => <button key={index} disabled={cleared}
        aria-label={`Quả táo ${index + 1}`} aria-pressed={picked.includes(index)} onClick={() => toggle(index)}>
        <Art name="apple" />{picked.includes(index) && <span>{picked.indexOf(index) + 1}</span>}
      </button>)}
    </div>
    <div className="apple-controls">
      <button aria-label="Hái lại từ đầu" className="round-button" disabled={cleared} onClick={() => { onChange(); setPicked([]); }}><RotateCcw size={19} /></button>
      <span aria-live="polite"><Art name="apple" /> × {picked.length}</span>
      <button className="primary blue" onClick={() => onChoose(picked.length)} disabled={cleared}><Check size={20} />Xong</button>
    </div>
  </div>;
}

type MemoryProps = { age: Age; variant: number; sound: boolean; onPair: (firstTry: boolean) => void; onMiss: () => void; onOpen: () => void };
export function MemoryBoard({ age, variant, sound, onPair, onMiss, onOpen }: MemoryProps) {
  const [cards] = useState(() => memoryCards(age, variant));
  const [matched, setMatched] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);
  useEffect(() => {
    if (open.length !== 2) return;
    const timer = setTimeout(() => setOpen([]), 1100);
    return () => clearTimeout(timer);
  }, [open]);
  function choose(i: number) {
    if (open.length > 1 || open.includes(i) || matched.includes(cards[i].pair)) return;
    onOpen();
    if (open.length === 0) {
      setOpen([i]);
      if (sound) chime("tap");
      return;
    }
    if (cards[open[0]].pair === cards[i].pair) {
      setMatched([...matched, cards[i].pair]);
      setOpen([]);
      onPair(!missed);
      setMissed(false);
      if (sound) { chime("correct"); void say(spoken.pair); }
    } else {
      setOpen([open[0], i]);
      setMissed(true);
      onMiss();
      if (sound) chime("again");
    }
  }
  function label(i: number, up: boolean, done: boolean, face: Piece) {
    return `Thẻ ${i + 1}: ${up ? describe(face) : "chưa mở"}${done ? ", đã ghép" : ""}`;
  }
  return <div role="group" aria-label="Thẻ ghi nhớ" className={`memory-board memory-${age}`}>
    {cards.map(({ pair, face }, i) => {
      const done = matched.includes(pair);
      const up = open.includes(i) || done;
      return <button className={`memory-card${up ? " revealed" : ""}${done ? " matched" : ""}`} key={i}
        onClick={() => choose(i)} aria-label={label(i, up, done, face)} disabled={up || open.length === 2}>
        <span className="memory-back">?</span>
        <span className="memory-face"><PieceView piece={face} compact />{done && <span className="verdict"><Check size={15} /></span>}</span>
      </button>;
    })}
  </div>;
}
