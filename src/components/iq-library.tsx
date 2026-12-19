import { useCallback, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleCheck, ExternalLink, Lightbulb, Printer, RotateCcw, Star } from "lucide-react";
import { stopVoice } from "@/lib/audio";
import { chapters, iqActivities, iqLength, iqProgress, iqSource, type IQActivity } from "@/lib/iq/catalog";
import { starsFor, type Attempt, type Profile } from "@/lib/learning";
import { Art, LevelMark, PlayIcon, Rays, type Navigate } from "./shared";
import { IQGuide } from "./iq-board";
import { IQPrint } from "./iq-print";

export function IQIcon() {
  return <svg className="iq-icon" aria-hidden="true" viewBox="0 0 76 72">
    <defs><linearGradient id="iqCover" x2=".1" y2="1"><stop stopColor="#57cef9" /><stop offset="1" stopColor="#3174e9" /></linearGradient>
      <linearGradient id="iqBulb" x1=".2" x2=".7" y2="1"><stop stopColor="#fff7a5" /><stop offset=".5" stopColor="#ffdc48" /><stop offset="1" stopColor="#ff9229" /></linearGradient>
    </defs>
    <g transform="rotate(-8 38 37)">
      <path fill="#2764d6" d="M4 25Q4 20 10 20H66Q72 20 72 25V61Q72 66 65 65Q54 62 43 66Q38 71 33 66Q20 61 11 65Q4 66 4 61Z" />
      <path fill="url(#iqCover)" d="M3 21Q3 17 9 17H67Q73 17 73 22V59Q73 63 67 62Q52 58 41 63L38 66L35 63Q22 58 9 62Q3 63 3 58Z" />
      <path fill="#afdafa" d="M8 24Q22 15 38 26Q52 16 68 23V59Q53 55 38 62Q21 54 8 59Z" />
      <path fill="#fff" d="M10 17Q22 12 38 21V59Q25 50 10 55Z" />
      <path fill="#edf6ff" d="M38 21Q54 11 66 17V55Q52 50 38 59Z" />
      <path fill="none" d="M15 35l8 1M15 42l12 2M50 43l11-1M52 36l9-1" stroke="#a6caef" strokeWidth="3" strokeLinecap="round" />
    </g>
    <path d="M32 42C32 36 21 32 21 21a17 17 0 0 1 34 0c0 11-11 14-11 21Z" fill="url(#iqBulb)" />
    <path d="M27 20Q27 13 34 11" stroke="#fffbd0" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    <path d="M38 40V32L33 27M38 32 44 26" stroke="#e6961a" strokeWidth="3" strokeLinecap="round" fill="none" />
    <rect x="31.5" y="39" width="13" height="10" rx="5" fill="#6e50ca" /><rect x="30" y="38" width="16" height="5" rx="2.5" fill="#a892ff" />
    <path d="M12 11 7 7M62 10 66 4" stroke="#ffab28" strokeLinecap="round" strokeWidth="4" />
  </svg>;
}

export function IQLink({ navigate, short = false }: { navigate: Navigate; short?: boolean }) {
  return <button className="book-shortcut iq-link" onClick={() => navigate("iq-lop-1")} aria-label="Toán IQ lớp 1">
    <IQIcon /><span>{short ? "IQ lớp 1" : "Toán IQ lớp 1"}</span><ChevronRight size={17} />
  </button>;
}

type Props = {
  profile: Profile; history: Attempt[]; chapter?: number; open: (chapter?: number) => void;
  start: (activity: IQActivity) => void; onReview: (a: Attempt) => void;
};

function IQCard({ lesson, entries, pending, start, guide, review }: {
  lesson: IQActivity; entries: Attempt[]; pending?: Attempt; start: () => void; guide: () => void; review: (a: Attempt) => void;
}) {
  const best = entries.reduce((n,a) => Math.max(n, starsFor(a)), 0);
  return <article className="iq-skill">
    <button className="iq-skill-main" onClick={start}>
      <span className="iq-number">{lesson.part}</span>
      <span className="iq-skill-title"><strong>{lesson.title}</strong><span><LevelMark level={lesson.level} />{iqLength} câu</span></span>
      {best ? <span className="best-stars" aria-label={`${best} sao`}>{[1, 2, 3].map((n) => <Star key={n} size={18} fill="currentColor" className={n > best ? "unearned" : ""} />)}</span> : null}
      <span className="iq-play">{best ? <Check size={22} /> : <PlayIcon />}</span>
    </button>
    <div className="iq-skill-tools">
      {pending && <button className="iq-retry-link" onClick={() => review(pending)}><RotateCcw size={16} />Ôn {pending.missed!.length} câu</button>}
      <button onClick={guide}><Lightbulb size={18} />Cách làm</button>
    </div>
  </article>;
}

export function IQLibrary({ profile, history, chapter, open, start, onReview }: Props) {
  const [printing, setPrinting] = useState(false);
  const closePrint = useCallback(() => setPrinting(false), []);
  const [guide, setGuide] = useState<IQActivity | null>(null);
  const { done, review } = iqProgress(history, profile.age);
  const selected = chapter ? chapters[chapter - 1] : null;
  const items = iqActivities.filter((act) => !chapter || act.chapter === chapter);
  const completed = items.filter((q) => done.has(q.id)).length;
  const next = items.find((q) => !done.has(q.id));
  const pending = history.filter((a) => a.age === profile.age && a.missed?.length && items.some((act) => act.id === a.activity));
  const pendingCount = pending.reduce((n, entry) => n + (entry.missed?.length ?? 0), 0);
  return <main className="page-wrap sub-page iq-library">
    <div className="section-line">
      {selected ? <button className="iq-back" onClick={() => open()}><ArrowLeft size={19} />Tất cả chủ đề IQ</button> :
        <h1>Toán IQ lớp 1<Rays /></h1>}
      {selected ? <button className="print-sheets" disabled={printing} onClick={() => setPrinting(true)}><Printer size={18} />{printing ? "Đang chuẩn bị…" : "In 5 bài"}</button> :
        <span className="iq-age-tag"><BookOpen size={18} />Dành cho bé 6–7 tuổi</span>}
    </div>
    <section className={`iq-hero ${selected ? `iq-tone-${chapter}` : ""}`}>
      <div className="iq-hero-icon">{selected ? <Art name={selected.art} /> : <IQIcon />}</div>
      <div className="iq-intro">
        {selected ? <><div className="iq-eyebrow">Chủ đề {chapter} · Trang {selected.pages.join("–")}</div><h1>{selected.title}</h1></> :
          <h2>Cùng Mèo Hồng tìm cách giải!</h2>}
        <p>{selected?.description ?? `Khám phá ${chapters.length} chủ đề với ${items.length} bài ngắn và ${items.length * iqLength} câu hỏi. Mỗi bài có gợi ý và ví dụ.`}</p>
        <div className="iq-meter"><span>Bé {profile.name}</span><progress max={items.length} value={completed} aria-label="Số bài IQ đã hoàn thành" /><b>{completed}/{items.length} bài</b></div>
      </div>
      <div className="iq-hero-actions">
        <button className="primary iq-start" onClick={() => start(next ?? items[0])}><PlayIcon />{!next ? "Luyện lại" : !completed ? "Bắt đầu" : "Học tiếp"}</button>
        {pendingCount > 0 && <button className="iq-review" onClick={() => onReview(pending[0])}><RotateCcw size={16} />Cần ôn: {pendingCount} câu</button>}
      </div>
    </section>
    {selected && chapter ? <>
      <div className={`iq-lesson-list iq-tone-${chapter}`}>
        {items.map((item) => <IQCard key={item.id} lesson={item} entries={history.filter((a) => a.activity === item.id && a.age === profile.age)} pending={review.get(item.id)}
          start={() => start(item)} guide={() => setGuide(item)} review={onReview} />)}
      </div>
      <div className="iq-chapter-controls">
        {chapter > 1 && <button onClick={() => open(chapter - 1)}><ArrowLeft size={17} />Chủ đề trước</button>}
        {chapter < chapters.length && <button onClick={() => open(chapter + 1)}>Chủ đề tiếp theo<ArrowRight size={17} /></button>}
      </div>
    </> : <section className="iq-chapters" aria-label="8 chủ đề IQ">
      {chapters.map((ch,i) => {
        const lessons = iqActivities.filter((l) => l.chapter === i + 1);
        const finished = lessons.filter((l) => done.has(l.id)).length;
        return <button key={ch.title} className={`iq-chapter iq-tone-${i + 1}`} onClick={() => open(i + 1)}>
          <div className="iq-chapter-art"><span>Chủ đề {i + 1}</span><Art name={ch.art} /><i /><i /><i /></div>
          <div className="iq-chapter-title"><h2>{ch.title}</h2><ChevronRight size={22} /></div>
          <div className="iq-chapter-progress">{finished === lessons.length ? <CircleCheck size={17} /> : null}
            <span>{finished ? `${finished}/` : ""}{lessons.length} bài</span><i />{lessons.length * iqLength} câu
            <span>Tr. {ch.pages.join("–")}</span>
          </div>
        </button>;
      })}
    </section>}
    <p className="iq-source">Biên soạn theo các dạng bài trong <a href={`${iqSource}#page=${selected?.pages[0] ?? 1}`} target="_blank" rel="noopener noreferrer">1001 bài toán tư duy lớp 1 · HOC247 Kids <ExternalLink size={14} /></a></p>
    {printing && <IQPrint items={items} close={closePrint} />}
    {guide && <IQGuide activity={guide} onClose={() => { stopVoice(); setGuide(null); }} />}
  </main>;
}
