import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, PencilLine, RotateCcw, Volume2, X } from "lucide-react";
import { roundCount, starsFor, type Activity, type Age, type Attempt } from "@/lib/learning";
import { appleRounds, bubbleRounds, memoryRules, spoken } from "@/lib/game-rounds";
import { IQBoard, IQGuide } from "./iq-board";
import { LessonAids } from "./lesson-aids";
import { WorksheetBoard } from "./worksheet-board";
import { invitations } from "@/lib/worksheets";
import { getDeck, practiceSkills } from "@/lib/questions";
import { chime, say, stopVoice } from "@/lib/audio";
import { Art, Dialog, LevelMark, SoundButton } from "./shared";
import { AppleBoard, BubbleBoard, ChoiceBoard, MemoryBoard } from "./boards";

type SessionProps = {
  activity: Activity; age: Age; variant: number; sound: boolean; review?: Attempt;
  onSound: () => void; onFinish: (score: number, missed: number[]) => Attempt; onExit: () => void;
  onNext?: () => void; onReplay: () => void; onReview: (entry: Attempt) => void;
  onPractice?: () => void; onHarder?: () => void;
};

type ResultsProps = SessionProps & { score: number; total: number; entry?: Attempt };
function Results({ activity, score, total, entry, review, onExit, onReplay, onNext, onPractice, onReview, onHarder }: ResultsProps) {
  const stars = starsFor({ firstTry: score, total });
  const pending = entry?.missed?.length ?? 0;
  const practice = activity.kind === "practice";
  const replay = practice ? "Bộ câu mới" : activity.kind === "lesson" ? "Học lại" : activity.kind === "sheet" || activity.kind === "iq" ? "Làm lại" : "Chơi lại";
  const harder = practice && !pending && onHarder;
  const showScore = activity.kind !== "game" && total > 0;
  return <main className="session-page results-page">
    <section className="results-card">
      <div className="rain" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${i * 5.65}%`, animationDelay: `${(i * .19) % 1.4}s` }} />)}</div>
      <button className="round-button modal-close" aria-label="Quay lại" onClick={onExit}><X size={20} /></button>
      <Art name={review ? "cat" : "trophy"} className="results-trophy" />
      <h1>{review ? pending ? "Cố lên bé nhé!" : "Đã ôn xong!" : "Tuyệt vời!"}</h1>
      <p>{review ? "Bé đã ôn" : "Bé đã hoàn thành"} “{activity.title}”</p>
      {showScore && <div className="result-score">Đúng ngay lần đầu: <b>{score}/{total} câu</b></div>}
      {review ? <>
        <p>{pending ? `Còn ${pending} câu cần ôn thêm.` : "Bé không còn câu nào cần ôn trong lượt này."}</p>
        <div className="result-actions">
          {pending > 0 && <button className="secondary" onClick={onReplay}><RotateCcw size={19} />Ôn tiếp</button>}
          <button className="primary blue" onClick={onExit}>Hoàn tất <Check size={20} /></button>
        </div>
      </> : <>
        <div className="result-stars" aria-hidden="true">{[1, 2, 3].map((n) => <Art name="star" key={n} className={n <= stars ? "won" : "empty"} />)}</div>
        <strong>+{stars} ngôi sao</strong>
        <div className="result-actions">
          <button className="secondary" onClick={onReplay}><RotateCcw size={19} />{replay}</button>
          {harder ? <button className="primary blue" onClick={harder}>Tăng độ khó<ArrowRight size={20} /></button> :
            <button className="primary blue" onClick={onNext ?? onExit}>{onNext ? activity.kind === "sheet" ? "Phiếu tiếp theo" : "Bài tiếp theo" : "Hoàn tất"}<ArrowRight size={20} /></button>}
        </div>
        {pending > 0 && entry && <button className="review-result" onClick={() => onReview(entry)}><RotateCcw size={18} />Ôn lại {pending} câu cần luyện</button>}
        {(onPractice || harder || ((activity.kind === "iq" || activity.kind === "sheet") && onNext)) && <div className="result-links">
          {onPractice && <button className="practice-link" onClick={onPractice}><PencilLine size={18} />Luyện thêm</button>}
          {(onNext || harder) && <button className="results-back" onClick={onExit}>Quay lại</button>}
        </div>}
      </>}
    </section>
  </main>;
}

export function Session(props: SessionProps) {
  const { activity, age, variant, sound, review, onSound, onExit, onFinish } = props;
  const id = activity.id;
  const memory = id === "memory";
  // Freeze the position mapping for this attempt: saving the last answer updates
  // the history while the final explanation is still on screen.
  const [positions] = useState(() => review?.missed?.slice());
  const [deck] = useState(() => {
    const all = id === "memory" ? [] : id === "apples" ? appleRounds(age, variant) :
      id === "bubbles" ? bubbleRounds(age, variant) : getDeck(id, age, variant);
    return positions ? positions.map((p) => all[p]).filter(Boolean) : all;
  });
  const total = memory ? roundCount(id, age) : deck.length;
  const [subjects] = useState(() => activity.kind === "practice" ? practiceSkills(activity, age, variant) : []);
  const [entry, setEntry] = useState<Attempt>();
  const missed = useRef<number[]>([]);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [wrong, setWrong] = useState<number | null>(null);
  const [recounting, setRecounting] = useState(false);
  const [help, setHelp] = useState(false);
  const [demo, setDemo] = useState(0);
  const [replayScene, setReplayScene] = useState(0);
  const [repeatCue, setRepeatCue] = useState<string>();
  const [touched, setTouched] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [guide, setGuide] = useState(false);
  const [finished, setFinished] = useState(total === 0);
  const ended = useRef(false);
  const [pairMessage, setPairMessage] = useState("");
  const q = deck[step];
  const { prompt, hint } = q ?? memoryRules[age];
  const count = memory ? step : step + Number(cleared);
  const last = count === total;
  const stepVoice = memory ? 0 : step;
  const read = finished ? spoken.done : q?.narration?.question ?? prompt;
  useEffect(() => {
    if (!sound || confirm) return;
    const timer = window.setTimeout(() => { void say(read); }, finished ? 440 : 100);
    return () => { window.clearTimeout(timer); stopVoice(); };
  }, [read, sound, confirm, stepVoice, finished]);

  function leave() {
    if (last || (!touched && !step && !cleared && wrong === null)) onExit();
    else { setDemo(0); stopVoice(); setConfirm(true); }
  }
  function creditRound(firstTry: boolean) {
    const newScore = score + Number(firstTry);
    if (!firstTry && activity.kind !== "game") missed.current.push(positions?.[step] ?? step);
    setScore(newScore);
    // Persist the last correct response even if the star screen is never opened.
    if (step + 1 === total && !ended.current) {
      ended.current = true;
      setEntry(onFinish(newScore, [...missed.current]));
    }
  }
  function choose(index: number) {
    mark(index === q.answer, index);
  }
  function mark(correct: boolean, index: number) {
    if (cleared) return;
    setDemo(0);
    setHelp(false);
    setRecounting(false);
    if (!correct) {
      setWrong(index);
      if (sound) {
        chime("again");
        void say(id === "apples" ? index < q.answer ? spoken.tooFew : spoken.tooMany : q.hint);
      }
      return;
    }
    setCleared(true);
    creditRound(wrong === null);
    if (sound) { chime("correct"); void say(q.narration?.answer ?? spoken.good); }
  }
  function advance() {
    stopVoice();
    window.scrollTo(0, 0);
    if (last) {
      setFinished(true);
      if (sound) chime("complete");
    } else {
      setStep(step + 1);
      setRepeatCue(undefined);
      setCleared(false);
      setHelp(false);
      setWrong(null);
    }
  }
  function pair(firstTry: boolean) {
    creditRound(firstTry);
    setStep(step + 1);
    setPairMessage(spoken.pair);
    if (step + 1 === total) setCleared(true);
  }
  if (finished) return <Results {...props} score={score} total={total} entry={entry} />;
  const boardProps = { question: q, sound, cleared, wrong, onChoose: choose };
  const appleError = id === "apples" && !recounting && wrong !== null ? wrong < q.answer ? spoken.tooFew : spoken.tooMany : "";
  const canCount = q?.countAlong || q?.scene.some((p) => typeof p === "object" && p.kind === "picture" && p.count);
  const invite = activity.kind === "iq" ? q.diagram?.type === "sticks" ? "Bé chỉ được chuyển một que. Có thể chọn lại trước khi đặt que." : "Bé thử suy nghĩ rồi chọn đáp án nhé!" : activity.kind === "sheet" ? invitations[activity.group] : memory ? pairMessage || "Chọn hai thẻ để ghép đôi nhé!" : id === "apples" ? "Chạm vào táo để hái, chạm lại để trả táo lên cây." :
    id === "bubbles" ? "Chạm vào bong bóng mang số đúng nhé!" :
    q?.counters && q.counters.change < 0 ? "Bé chỉ đếm những hình không bị gạch nhé!" : canCount ? "Bé có thể chạm vào từng hình để đếm!" : "Bé chọn câu trả lời đúng nhé!";
  const showHint = help || (wrong !== null && !recounting);
  return <main className={`session-page session-${id}${activity.kind === "iq" ? " iq-session" : activity.kind === "sheet" ? " sheet-session" : ""}`}>
    <div className="session-shell">
      <div className="session-bar">
        <button className="round-button exit-button" aria-label="Thoát" title="Thoát" onClick={leave}><X size={24} /></button>
        <div className="session-track">
          <div className="track-caption">
            <span className="track-title">{review ? "Ôn câu cần luyện" : activity.title}
              {activity.kind !== "game" && <LevelMark level={activity.level} />}
            </span>
            <span>{memory ? `${step}/${total} cặp` : `Câu ${step + 1}/${total}`}</span>
          </div>
          <div className="step-meter" role="progressbar" aria-label="Tiến độ" aria-valuenow={count} aria-valuemin={0} aria-valuemax={total}>
            {Array.from({ length: total }, (_, i) => <span key={i} className={i < count ? "full" : i === count ? "current" : ""} />)}
          </div>
        </div>
        <SoundButton sound={sound} onToggle={() => { setDemo(0); onSound(); }} />
      </div>
      <section className="session-card">
        <div className="question-line">
          <h1>{prompt}</h1>
          <button className="round-button listen" aria-label="Nghe lại câu hỏi" title="Nghe lại câu hỏi" onClick={() => {
            setDemo(0);
            if (q?.counters && !cleared) setReplayScene((x) => x + 1);
            void say(!cleared && repeatCue ? repeatCue : read);
          }}><Volume2 size={23} /></button>
        </div>
        {activity.kind === "iq" ? <IQBoard key={step} {...boardProps} mark={mark} onTouch={() => {
          setTouched(true); setRecounting(true); setHelp(false);
        }} /> : activity.kind === "sheet" ? <WorksheetBoard key={step} group={activity.group} task={activity.items[positions?.[step] ?? step]}
          question={q} sound={sound} demo={demo} wrong={wrong} cleared={cleared} mark={mark}
          onInteract={(cue) => {
            if (cue) setRepeatCue(cue);
            setTouched(true); setDemo(0); setRecounting(true); setHelp(false);
          }} /> :
          memory ? <MemoryBoard age={age} variant={variant} sound={sound} onPair={pair}
          onOpen={() => { setTouched(true); setHelp(false); setPairMessage(""); }} onMiss={() => setPairMessage(spoken.remember)} /> :
          id === "apples" ? <AppleBoard key={step} age={age} onChange={() => { setTouched(true); setRecounting(true); setHelp(false); }} {...boardProps} /> :
          id === "bubbles" ? <BubbleBoard key={step} {...boardProps} /> : <ChoiceBoard key={`${step}:${replayScene}`} demo={demo} {...boardProps} />}
        <div className={`coach ${cleared ? "coach-good" : showHint ? "coach-help" : ""}`}>
          <Art name="cat" />
          <div className="coach-text" aria-live="polite">
            {cleared ? <><strong><Check /> Chính xác!{activity.kind === "iq" && <button className="iq-hear-solution" onClick={() => { void say(q.explanation); }}><Volume2 size={17} />Nghe lời giải</button>}</strong><p>{memory ? "Đã tìm thấy tất cả các cặp thẻ!" : q.explanation}</p></> :
              showHint ? <><strong>{wrong !== null ? "Thử lại nào!" : "Gợi ý của Mèo Hồng"}</strong><p>{appleError || hint}</p></> : <p>{invite}</p>}
          </div>
          {cleared ? <button className="primary green" onClick={advance}>{last ? "Xem kết quả" : "Tiếp tục"}<ArrowRight size={20} /></button> :
            showHint && q?.countAlong ? <button className="hint-button" onClick={() => { stopVoice(); setDemo((n) => n + 1); }}><Volume2 size={18} />Đếm mẫu</button> :
            showHint ? <button className="round-button listen" aria-label="Nghe gợi ý" onClick={() => { void say(appleError || hint); }}><Volume2 size={23} /></button> :
            <button className="hint-button" onClick={() => { setHelp(true); if (sound) void say(hint); }}><Lightbulb size={19} />Gợi ý</button>}
        </div>
        {!cleared && activity.kind === "iq" && <button className="iq-guide-button" onClick={() => { stopVoice(); setGuide(true); }}>
          <Lightbulb size={18} />Xem cách làm và ví dụ</button>}
        {!cleared && activity.kind !== "game" && activity.kind !== "iq" && <LessonAids key={step} question={q} sound={sound} pause={() => setDemo(0)}
          topic={activity.kind === "practice" ? subjects[positions?.[step] ?? step].topic : activity.topic} />}
      </section>
    </div>
    {guide && activity.kind === "iq" && <IQGuide activity={activity} onClose={() => { stopVoice(); setGuide(false); }} />}
    {confirm && <Dialog className="exit-dialog" onClose={() => setConfirm(false)} labelledBy="exit-title">
      <Art name="cat" /><h2 id="exit-title">Bé muốn dừng lại?</h2><p>Lượt này chưa hoàn thành. Nếu thoát, lần sau bé sẽ bắt đầu lại từ đầu.</p>
      <div className="result-actions"><button className="secondary" onClick={onExit}>Thoát</button><button className="primary blue" onClick={() => setConfirm(false)}>Tiếp tục</button></div>
    </Dialog>}
  </main>;
}
