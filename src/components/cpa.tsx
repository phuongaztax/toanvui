import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Blocks, Check, Minus, Monitor, Plus, RotateCcw } from "lucide-react";
import { chime, say } from "@/lib/audio";
import { modelFor, modelList, modelNames, modelSteps, type CpaExample, type Situation } from "@/lib/models";
import { roundsFor, type Model, type WorkshopProps } from "@/lib/methods";
import { Art } from "./shared";
import { GuidePrompt, MethodResult, Speak, useNarration } from "./teaching";

function DotModel({ model, a, b }: Situation) {
  const count = model === "add" ? a + b : a;
  const size = count > 10 ? "long" : count > 5 ? "medium" : "short";
  return <span className={`dot-model ${size} dots-${model}`} aria-hidden="true">
    <span>{Array.from({ length: count }, (_, i) => <i key={i} className={model === "take" && i >= a - b ? "gone" : i >= a ? "arrived" : ""} />)}</span>
    {model === "compare" && <span>{Array.from({ length: a }, (_, i) => <i key={i} className={i < b ? "arrived" : "vacant"} />)}</span>}
  </span>;
}

function Manipulatives({ task, sound, onNext, onPhysical }: { task: CpaExample; sound: boolean; onNext: () => void; onPhysical: () => void }) {
  const [moved, setMoved] = useState(0);
  const { model, a, b } = task;
  const compare = model === "compare", adding = model === "add";
  const top = compare ? a : adding ? a + moved : a - moved;
  const tray = compare ? b : adding ? b - moved : moved;
  const completed = moved === b;
  function transfer() {
    if (completed) return;
    setMoved(moved + 1);
    if (sound) { chime("tap"); void say(String(moved + 1)); }
  }
  function row(n: number, first: boolean) {
    return <div className="block-row" aria-label={`${n} khối`} style={compare ? { gridTemplateColumns: `repeat(${a}, minmax(0, var(--stone)))` } : undefined}>
      {Array.from({ length: n }, (_, i) => {
        const amber = first ? adding && i >= a : adding || compare;
        return <span key={i} className={`toy-block${amber ? " amber" : ""}${compare && i < moved ? " paired" : ""}`}>
          {compare && i < moved && <Check size={16} />}
        </span>;
      })}
    </div>;
  }
  return <div className="manipulatives">
    <div className={`block-mat${a + b > 10 ? " smaller" : ""}${compare ? " compare-mat" : ""}`}>
      {row(top, true)}
      <div className="block-seam" />
      {row(tray, false)}
    </div>
    <div className="simulation-actions">
      <button className="round-button" aria-label="Xếp lại" onClick={() => setMoved(0)}><RotateCcw size={19} /></button>
      <span aria-live="polite">{moved}/{b} {compare ? "cặp" : "khối"}</span>
      {completed ? <button className="primary blue" onClick={onNext}>Xem hình <ArrowRight size={18} /></button> :
        <button className="primary" onClick={transfer}>{compare ? <Blocks size={19} /> : adding ? <Plus size={20} /> : <Minus size={20} />}{task.act}</button>}
    </div>
    <button className="soft-link" onClick={onPhysical}>Quay lại dùng vật thật</button>
  </div>;
}

export function CpaSteps({ task, sound, onDone, again }: {
  task: CpaExample; sound: boolean; onDone?: (missed: number[]) => void; again: () => void;
}) {
  const [step, setStep] = useState(0);
  const [virtual, setVirtual] = useState(false);
  const [picturePick, setPicturePick] = useState<number>();
  const [wrong, setWrong] = useState<number>();
  const [missed, setMissed] = useState<number[]>([]);
  const saved = useRef(false);
  const { model, a, b, result } = task;
  const matched = picturePick === b;
  const prompt = [task.concrete, task.picture, task.read, task.explanation][step];
  useNarration(prompt, sound);
  const pictureHint = model === "add" ? "Bé thử đếm riêng những chấm cam. Có đúng bằng số khối được thêm vào không?" : model === "take" ?
    "Có bao nhiêu chấm bị gạch? Có đúng số khối vừa lấy ra không?" : "Bé kiểm tra hàng dưới nhé. Mỗi khối cần một chấm cùng vị trí.";
  const symbolHint = model === "compare" ? "Hãy quay lại hình và đếm những chấm còn dư ở hàng trên." :
    "Bé có thể quay lại hình và đếm các chấm không bị gạch.";
  function choosePicture(value: number) {
    setPicturePick(value);
    if (value !== b) setMissed((old) => old.includes(0) ? old : [...old, 0]);
    if (sound) { chime(value === b ? "correct" : "again"); void say(value === b ? task.caption : pictureHint); }
  }
  function chooseNumber(value: number) {
    if (saved.current) return;
    if (value !== result) {
      setWrong(value); setMissed((old) => old.includes(1) ? old : [...old, 1]);
      if (sound) { chime("again"); void say(symbolHint); }
      return;
    }
    saved.current = true;
    if (sound) chime("complete");
    onDone?.(missed);
    setStep(3);
  }
  if (step === 3) return <div className="model-finish">
    {onDone ? <MethodResult id={`cpa-${model}`} misses={missed.length} title={`${task.formula} = ${result}`}
      message={task.explanation} again={again} /> : <><h3>{task.explanation}</h3><button className="primary blue" onClick={again}>Trở lại bài học</button></>}
    <GuidePrompt text={task.reflect} heading="Cùng nghĩ thêm" />
  </div>;
  return <div className="cpa-steps">
    <ol className="method-steps" aria-label="Ba bước CPA">{modelSteps.map((title, i) => <li key={title} aria-current={step === i ? "step" : undefined} className={i < step ? "past" : ""}>
      <b>{i < step ? <Check size={16} /> : "CPA"[i]}</b>{title}
    </li>)}</ol>
    <div className="model-prompt">
      <h3>{step === 2 ? model === "compare" ? "Hàng trên nhiều hơn mấy khối?" : "Điền số nào thay dấu hỏi?" : prompt}</h3>
      <Speak text={prompt} label="Nghe câu hỏi" />
    </div>
    {step === 0 && (virtual ? <Manipulatives task={task} sound={sound} onNext={() => setStep(1)} onPhysical={() => setVirtual(false)} /> :
      <div className="real-objects">
        <div className="object-instruction"><Art name="numbers" />
          <div><strong>Cùng người lớn chuẩn bị</strong><p>{task.needed} khối đồ chơi lớn, không có chi tiết nhỏ. Có thể dùng cốc nhựa thay thế.</p></div>
        </div>
        <div className="dual-action">
          <button className="primary blue" onClick={() => setStep(1)}>Đã xếp vật thật <ArrowRight size={19} /></button>
          <button className="secondary" onClick={() => setVirtual(true)}><Monitor size={19} />Thử trên màn hình</button>
        </div>
      </div>)}
    {step === 1 && <>
      <p className="dot-key">{task.caption}</p>
      <div className="drawing-options" role="group" aria-label="Chọn hình đúng">
        {task.drawings.map((value, i) => {
          const state = picturePick === value ? matched ? "right" : "wrong" : "";
          const description = model === "compare" ? `Hàng trên ${a}, hàng dưới ${value}` : `${a} chấm, ${model === "add" ? "thêm" : "gạch đi"} ${value} chấm`;
          return <button key={i} aria-label={`Hình ${i + 1}: ${description}`} disabled={matched} className={state} onClick={() => choosePicture(value)}>
            <DotModel model={model} a={a} b={value} />{state === "right" && <span className="verdict"><Check size={16} /></span>}
          </button>;
        })}
      </div>
      {picturePick !== undefined && !matched && <p className="method-retry" role="status">{pictureHint}</p>}
      {matched && <button className="primary green" onClick={() => setStep(2)}>Sang ký hiệu <ArrowRight size={19} /></button>}
    </>}
    {step === 2 && <>
      <div className="model-formula">{task.formula} = <span>?</span></div>
      <div className="method-answers" role="group" aria-label="Chọn kết quả">{task.answers.map((n) => <button className={wrong === n ? "wrong" : ""} key={n} onClick={() => chooseNumber(n)}>{n}</button>)}</div>
      {wrong !== undefined && <p className="method-retry" role="status">{symbolHint}</p>}
    </>}
    {step > 0 && <button className="soft-link" onClick={() => { setStep(step - 1); setWrong(undefined); if (step === 1) setPicturePick(undefined); }}>
      <ArrowLeft size={17} />{step === 1 ? "Xếp lại vật thật" : "Xem lại hình"}
    </button>}
  </div>;
}

export function CpaWorkshop({ age, history, sound, record }: WorkshopProps) {
  const [model, setModel] = useState<Model>("add");
  const [variant, setVariant] = useState(() => roundsFor(history, age, "cpa-add"));
  function pick(next: Model) {
    setModel(next);
    setVariant(roundsFor(history, age, `cpa-${next}`));
  }
  const task = modelFor(age, model, variant);
  return <div className="method-workspace">
    <section className="work-panel cpa-work">
      <div className="work-switch" role="group" aria-label="Chọn cách xếp">{modelList.map((value) => <button key={value} aria-pressed={value === model} onClick={() => pick(value)}>{modelNames[value]}</button>)}</div>
      <CpaSteps key={`${model}-${variant}`} task={task} sound={sound} onDone={(missed) => record(`cpa-${model}`, missed)} again={() => pick(model)} />
    </section>
    <aside className="guide-aside">
      <div className="method-guide"><h2>Đồng hành cùng bé</h2>
        <ol className="guide-list">
          <li><b>C</b><span><strong>Vật thật</strong>Để bé tự cầm, xếp và di chuyển đồ vật. Nếu chưa có đồ chơi, chọn mô phỏng để làm quen.</span></li>
          <li><b>P</b><span><strong>Hình ảnh</strong>Hỏi bé: “Mỗi chấm tròn thay cho vật nào trên bàn?”</span></li>
          <li><b>A</b><span><strong>Ký hiệu</strong>Đọc phép tính rồi nhờ bé kể lại bằng lời của mình.</span></li>
        </ol>
      </div>
      <p className="guide-disclaimer">Người lớn xác nhận bước xếp vật thật. Toán Vui chỉ chấm hai bước chọn hình và số.</p>
    </aside>
  </div>;
}
