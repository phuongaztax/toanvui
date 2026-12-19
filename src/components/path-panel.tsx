import { useState } from "react";
import { ArrowRight, Check, ChevronRight, Info, RotateCcw } from "lucide-react";
import { chime, startAudio } from "@/lib/audio";
import { topicNames } from "@/lib/learning";
import { learningPlan, surveyFor } from "@/lib/path";
import { roundsFor, type WorkshopProps } from "@/lib/methods";
import { Art, Dialog, LevelMark, PlayIcon } from "./shared";
import { Speak, useNarration } from "./teaching";
import { ChoiceBoard } from "./boards";
import type { StartActivity } from "./explore";

function Survey({ age, sound, round, onComplete, onClose }: Pick<WorkshopProps, "age" | "sound"> & {
  round: number; onComplete: (gaps: number[]) => void; onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const deck = surveyFor(age, round);
  const { topic, question } = deck[index];
  const read = question.narration?.question ?? question.prompt;
  useNarration(answered ? undefined : read, sound);
  function select(option: number) {
    if (answered) return;
    if (option !== question.answer) setMissed([...missed, index]);
    if (sound) chime(option === question.answer ? "correct" : "tap");
    setAnswered(true);
  }
  function advance() {
    if (index + 1 === deck.length) { onComplete(missed); return; }
    setAnswered(false);
    setIndex(index + 1);
  }
  return <Dialog className="survey-dialog" labelledBy="survey-prompt" onClose={onClose}>
    <div className="survey-meta"><span>{topicNames[topic][age]}</span>Câu {index + 1}/{deck.length}</div>
    <progress value={index + Number(answered)} max={deck.length} aria-label="Tiến độ khảo sát" />
    <div className="question-line"><h2 id="survey-prompt">{question.prompt}</h2><Speak text={read} label="Nghe câu hỏi" /></div>
    <ChoiceBoard key={index} question={question} cleared={answered} wrong={null} sound={sound} demo={0} onChoose={select} />
    {answered ? <div className="survey-foot">
      <p role="status"><Check size={20} />{question.explanation}</p>
      <button className="primary blue" onClick={advance}>{index + 1 === deck.length ? "Xem lộ trình" : "Câu tiếp theo"}<ArrowRight size={19} /></button>
    </div> : <div className="survey-foot"><p>Không cần vội, bé cứ thử nhé!</p><button className="unsure" onClick={() => select(-1)}>Bé chưa biết <ChevronRight size={16} /></button></div>}
  </Dialog>;
}

export function PathPanel({ age, sound, history, record, start, name }: WorkshopProps & { start: StartActivity; name: string }) {
  const [testing, setTesting] = useState(false);
  const [fresh, setFresh] = useState(false);
  const plan = learningPlan(age, history);
  const round = roundsFor(history, age, "survey");
  return <>
    <section className="survey-intro">
      <Art name="cat" />
      <div><h2>{fresh ? `Đã cập nhật lộ trình của bé ${name}!` : round ? `Học theo nhịp của bé ${name}` : "Cùng tìm điểm bắt đầu!"}</h2>
        <p>{round ? "Gợi ý thay đổi theo kết quả khảo sát, bài học và những câu bé còn cần ôn." : "Thử 8 câu ngắn để Mèo Hồng chọn bài phù hợp cho bé. Không tính điểm, không bấm giờ."}</p>
      </div>
      <button className={round ? "secondary" : "primary"} onClick={() => { if (sound) startAudio(); setTesting(true); }}>
        {round ? <RotateCcw size={18} /> : <PlayIcon />}{round ? "Khảo sát lại" : "Khảo sát 8 câu"}
      </button>
    </section>
    <div className="section-line plan-heading"><h2>Bài gợi ý hôm nay</h2></div>
    <div className="skill-routes">
      {plan.map(({ lesson, reason, action }, i) => <article key={lesson.id} className={`skill-route tone-${lesson.topic}`}>
        <div className="route-lead"><span className="route-thumb"><Art name={lesson.art} /></span>
          <div><div className="route-info">{topicNames[lesson.topic][age]} <LevelMark level={lesson.level} /></div>
            <h3>{lesson.title}</h3></div>
        </div>
        <p>{reason}</p>
        <button onClick={() => start(lesson)} className={i === 0 ? "primary blue" : "route-open"}>
          {i === 0 ? "Bắt đầu bài gợi ý" : action}<ArrowRight size={19} />
        </button>
      </article>)}
    </div>
    <details className="learning-note">
      <summary><Info size={18} />Gợi ý được chọn như thế nào?</summary>
      <p>Khảo sát có hai câu cho mỗi chủ đề. Nếu bé cần trợ giúp, Mèo Hồng ưu tiên kỹ năng đó. Nếu đúng cả hai, bé được thử mức trung bình. Đây chỉ là điểm bắt đầu, không phải kết luận về khả năng của bé.</p>
      <p>Với bài học gần nhất, dưới 3/5 câu đúng ngay lần đầu thì ưu tiên ôn nền tảng, 3/5 thì thử lại, từ 4/5 thì học tiếp. Câu chưa ôn trong lượt luyện được ghép về đúng bài gốc. Bé luôn có thể tự chọn bài khác.</p>
      <p>Toán Vui dùng nguyên tắc học theo nhu cầu từng bé, không phải chương trình chính thức của Mathnasium hoặc A+.</p>
    </details>
    {testing && <Survey age={age} round={round} sound={sound} onClose={() => setTesting(false)} onComplete={(gaps) => {
      record("survey", gaps); setTesting(false); setFresh(true); if (sound) chime("complete");
    }} />}
  </>;
}
