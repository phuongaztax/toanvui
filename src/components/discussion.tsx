import { useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, MessageCircle, MessagesSquare } from "lucide-react";
import { chime, say } from "@/lib/audio";
import { conversationFor, type Conversation } from "@/lib/discussion";
import { describe } from "@/lib/exercise";
import { topicNames, topics, type Topic } from "@/lib/learning";
import type { WorkshopProps } from "@/lib/methods";
import { Art } from "./shared";
import { PieceView } from "./pieces";
import { GuidePrompt, MethodResult, useNarration } from "./teaching";

function GuidedTalk({ talk, topic, sound, record, next }: Pick<WorkshopProps, "sound" | "record"> & {
  talk: Conversation; topic: Topic; next: () => void;
}) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number>();
  const [example, setExample] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  const saved = useRef(false);
  const probe = talk.probes[step - 1];
  const correct = !!probe && choice === probe.answer;
  const prompt = step === 0 ? talk.notice : step === 3 ? talk.reflect : probe?.ask;
  const reconsider = probe && choice !== undefined && !correct;
  const speech = correct ? undefined : reconsider ? probe.reconsider : example ? talk.example : prompt;
  useNarration(speech, sound);
  function select(index: number) {
    if (correct) return;
    setChoice(index);
    if (index !== probe.answer) {
      setMissed((old) => old.includes(step - 1) ? old : [...old, step - 1]);
      if (sound) {
        chime("again");
        if (reconsider) void say(probe.reconsider);
      }
    } else if (sound) chime("correct");
  }
  function advance() {
    if (step === 3 && !saved.current) {
      saved.current = true;
      record(`talk-${topic}`, missed);
      if (sound) chime("complete");
    }
    setStep(step + 1); setChoice(undefined); setExample(false);
  }
  if (step === 4) return <MethodResult id={`talk-${topic}`} misses={missed.length}
    title="Bé suy luận thật hay!" message={talk.example} again={next} action="Khám phá chủ đề khác" />;
  return <div className="guided-talk">
    <div className="talk-heading"><h3>{talk.title}</h3><span>Bước {step + 1}/4</span></div>
    <div className={`question-scene scene-row pieces-${talk.scene.length}`}>
      {talk.scene.map((v, i) => <PieceView key={i} piece={v} sound={sound} canCount />)}
    </div>
    <GuidePrompt heading={["Quan sát", "Thử dự đoán", "Nếu thay đổi thì sao?", "Giải thích theo cách của bé"][step]} text={prompt} />
    {probe && <div className="method-answers" role="group" aria-label="Bé thử chọn">{probe.options.map((option, i) =>
      <button aria-label={describe(option)} key={`${step}:${i}`} className={choice === i ? correct ? "right" : "wrong" : ""} disabled={correct} onClick={() => select(i)}>
        <PieceView piece={option} compact />{choice === i && correct && <span className="verdict"><Check size={15} /></span>}
      </button>)}</div>}
    {reconsider && <p className="method-retry" role="status">{probe.reconsider}</p>}
    {step === 3 && <>
      <button className="soft-link" aria-expanded={example} onClick={() => setExample(!example)}><Lightbulb size={18} />{example ? "Ẩn cách nghĩ" : "Nghe một cách nghĩ"}</button>
      {example && <p className="sample-answer">{talk.example}</p>}
    </>}
    {(!probe || correct) && <button className={`primary ${correct ? "green" : "blue"}`} onClick={advance}>
      {step === 0 ? "Bé quan sát xong" : step === 3 ? "Kết thúc trò chuyện" : "Câu hỏi tiếp theo"}<ArrowRight size={19} />
    </button>}
  </div>;
}

export function DiscussionWorkshop({ age, sound, record }: WorkshopProps) {
  const [topic, setTopic] = useState<Topic>("numbers");
  return <div className="method-workspace">
    <section className="work-panel talk-work">
      <div className="work-switch question-themes" role="group" aria-label="Chọn chủ đề hỏi đáp">
        {topics.map((item) => <button key={item} aria-pressed={topic === item} onClick={() => setTopic(item)}><Art name={item} />{topicNames[item][age]}</button>)}
      </div>
      <GuidedTalk key={topic} talk={conversationFor(age, topic)} topic={topic} sound={sound} record={record}
        next={() => setTopic(topics[(topics.indexOf(topic) + 1) % topics.length])} />
    </section>
    <aside className="guide-aside">
      <div className="method-guide"><h2>Hỏi thay vì nói đáp án</h2>
        <p className="guide-sub">Cách hỏi gợi mở (Maieutic)</p>
        <ol className="guide-list">
          <li><b><MessageCircle size={19} /></b><span><strong>Để bé kể</strong>“Con thấy điều gì?” Chờ bé nói hoặc chỉ tay vào hình.</span></li>
          <li><b><Lightbulb size={20} /></b><span><strong>Thử ý tưởng</strong>“Điều gì khiến con nghĩ vậy?” Nếu chưa chắc, thử làm lại bằng đồ vật.</span></li>
          <li><b><MessagesSquare size={20} /></b><span><strong>Đổi góc nhìn</strong>“Nếu mình đổi một chi tiết thì chuyện gì xảy ra?”</span></li>
        </ol>
      </div>
      <p className="guide-disclaimer">Bé trả lời thành tiếng cùng người lớn. Ứng dụng không thu âm và chỉ chấm hai câu chọn đáp án.</p>
    </aside>
  </div>;
}
