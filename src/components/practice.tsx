import { isWorkshop } from "@/lib/methods";
import { useState } from "react";
import { Check, ChevronDown, ChevronRight, ListChecks, RotateCcw } from "lucide-react";
import { findActivity, lessonsFor, levels, practiceFor, practiceLengths, topicNames, topics, type Attempt, type Practice } from "@/lib/learning";
import { IQLink } from "./iq-library";
import { WorksheetLink } from "./worksheets";
import { AgePicker, Art, LevelMark, PlayIcon, Rays, type AgeProps, type Navigate } from "./shared";
import type { StartActivity } from "./explore";

const summaries = [
  ["Đếm đến 5, nhận biết màu sắc, hình dạng và kích thước.", "Đếm theo nhóm, tìm vị trí và ghép hình theo cặp.", "Thêm bớt đến 5, nhận ra quy luật và chọn hình theo hai dấu hiệu."],
  ["Đếm đến 15, xếp thứ tự và nhận biết các cạnh, đỉnh.", "Cộng trừ đến 10, đếm cách 2 và khám phá các khối.", "Tính hai bước, tìm hình đối xứng và lần theo đường đi."],
  ["Cộng trừ qua 10, xem giờ và nhận biết dãy số.", "Tính trong phạm vi 100, đo chu vi và suy luận thứ tự.", "Giải toán nhiều bước, so sánh phân số và giải mã quy luật."],
];

type PracticeProps = AgeProps & {
  navigate: Navigate; history: Attempt[]; selection: Practice; configure: (value: Practice) => void;
  start: StartActivity; onReview: (entry: Attempt) => void;
};

export function PracticeSpace({ age, onAge, history, selection, configure, start, onReview, navigate }: PracticeProps) {
  const [visible, setVisible] = useState(4);
  const { topic, level, length } = selection;
  const pending = history.filter((entry) => entry.age === age && !isWorkshop(entry.activity) && entry.missed?.length);
  const count = pending.reduce((n, a) => n + (a.missed?.length ?? 0), 0);
  const skills = lessonsFor(age).filter((item) => item.topic === topic && item.level === level);
  const selectedName = topic === "all" ? "Tổng hợp 4 chủ đề" : topicNames[topic][age];
  return <main className="page-wrap sub-page practice-page">
    <div className="section-line">
      <div className="practice-heading">
        <h1>Luyện tập<Rays /></h1>
        {count > 0 && <button className="jump-review" onClick={() => {
          document.getElementById("review-title")?.scrollIntoView({ block: "start" });
          document.querySelector<HTMLButtonElement>(".review-row")?.focus({ preventScroll: true });
        }}><RotateCcw size={16} />{count} câu cần ôn</button>}
      </div>
      <AgePicker age={age} onAge={onAge} />
    </div>
    <div className="practice-layout">
      <div className="practice-builder">
        <fieldset>
          <legend>Chọn chủ đề</legend>
          <div className="practice-topics">
            {(["all", ...topics] as const).map((value) => <button key={value} type="button"
              className={`topic-option tone-${value}`} aria-pressed={topic === value}
              onClick={() => configure(practiceFor(age, value, level, length))}>
              <Art name={value === "all" ? "trophy" : value} />
              <span>{value === "all" ? "Tổng hợp" : topicNames[value][age]}</span>
              {topic === value && <Check className="selection-check" size={21} />}
            </button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Chọn cấp độ</legend>
          <div className="practice-levels">
            {levels.map((value) => <button key={value} type="button" className={`level-${value}`} aria-pressed={level === value}
              onClick={() => configure(practiceFor(age, topic, value, length))}>
              <LevelMark level={value} />
            </button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Số câu mỗi lượt</legend>
          <div className="practice-lengths">
            {practiceLengths.map((value) => <button key={value} type="button" aria-pressed={length === value}
              onClick={() => configure(practiceFor(age, topic, level, value))}>{value} câu</button>)}
          </div>
        </fieldset>
      </div>
      <aside className="practice-preview" aria-label="Bài luyện của bé">
        <div className="practice-landscape" aria-hidden="true" />
        <div className="practice-details" aria-live="polite">
          <div className="preview-meta"><LevelMark level={level} /><span><ListChecks size={18} />{length} câu</span></div>
          <h2>{selectedName}</h2>
          {topic === "all" ? <p>{summaries[age][levels.indexOf(level)]}</p> :
            <ul>{skills.map((s) => <li key={s.id}><Check size={16} />{s.title}</li>)}</ul>}
        </div>
        <button className="primary" onClick={() => start(selection)}><PlayIcon />Bắt đầu luyện tập</button>
      </aside>
    </div>
    <div className="practice-sheets-link"><WorksheetLink navigate={navigate} /><IQLink navigate={navigate} /></div>
    {pending.length > 0 && <section className="practice-review" aria-labelledby="review-title">
      <div className="section-line"><h2 id="review-title">Câu cần ôn <span>{count}</span></h2></div>
      <p>Ôn đúng ngay lần đầu để bỏ câu đó khỏi danh sách. Điểm và sao của lượt cũ vẫn được giữ nguyên.</p>
      <div className="review-grid">
        {pending.slice(0, visible).map((entry) => {
          const source = findActivity(age, entry.activity);
          if (!source || source.kind === "game") return null;
          return <button key={entry.id} className="review-row" onClick={() => onReview(entry)}>
            <Art name={source.kind === "lesson" || source.kind === "sheet" || source.kind === "iq" ? source.art : source.topic === "all" ? "trophy" : source.topic} />
            <span><strong>{source.kind === "iq" ? "IQ 1 · " : ""}{source.title}</strong>
              <span className="review-meta"><LevelMark level={source.level} />
                {new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(entry.finishedAt))}
              </span>
            </span>
            <span className="review-cta"><RotateCcw size={17} />Ôn {entry.missed?.length} câu<ChevronRight size={17} /></span>
          </button>;
        })}
      </div>
      {visible < pending.length && <button className="more-history" onClick={() => setVisible(visible + 6)}>Xem thêm <ChevronDown size={17} /></button>}
    </section>}
  </main>;
}
