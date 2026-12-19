import { ArrowRight, BookOpen, Check, LayoutGrid, PencilLine, Star } from "lucide-react";
import { challenge, completedLessons, games, lessonsFor, levels, starsFor, topicNames, topics, type Activity, type Age, type Attempt, type Level, type Profile, type Topic } from "@/lib/learning";
import { AgePicker, Art, LevelMark, PlayIcon, Rays, type AgeProps, type Navigate } from "./shared";

import { MethodNav } from "./method-nav";
import { IQLink } from "./iq-library";
import { WorksheetLink } from "./worksheets";
import { learningPlan } from "@/lib/path";

export type StartActivity = (activity: Activity) => void;
type LearnProps = AgeProps & { history: Attempt[]; navigate: Navigate; start: StartActivity };

function Greeting({ profile, title, onStart, onPractice }: { profile: Profile; title: string; onStart: () => void; onPractice: () => void }) {
  return <section className="welcome" aria-labelledby="greeting">
    <div className="welcome-content">
      <h1 id="greeting" className={profile.name.length > 8 ? "greeting-long" : profile.name.length > 5 ? "greeting-medium" : ""}>
        <span>Chào bé {profile.name}!</span>
        <span className="welcome-wave" aria-hidden="true">
          <Art name="hand" />
          <svg viewBox="0 0 76 74" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
            <path d="M9 28c-5 6-5 17 0 23M2 24c-4 5-4 12-4 14M52 3c9 0 16 7 17 14M62-3c7 2 12 7 13 12" />
          </svg>
        </span>
      </h1>
      <p>Cùng Mèo Hồng khám phá toán học nhé!</p>
      <div className="welcome-actions">
        <button className="primary welcome-cta" onClick={onStart}><PlayIcon />{title}</button>
        <button className="welcome-cta practice-shortcut" onClick={onPractice}><PencilLine size={23} />Luyện tập</button>
      </div>
    </div>
  </section>;
}

function TopicTile({ topic, age, progress, onOpen }: { topic: Topic; age: Age; progress: number; onOpen: () => void }) {
  const count = lessonsFor(age).filter((lesson) => lesson.topic === topic).length;
  return <button className={`topic-tile tone-${topic}`} onClick={onOpen}>
    <span className="topic-scene" aria-hidden="true">
      <span className="sprinkles"><i /><i /><i /><i /></span>
      <Art name={topic} className="topic-art" />
    </span>
    <span className="tile-row">
      <span><strong>{topicNames[topic][age]}</strong>
        <span className="topic-caption">{progress === count ? <Check /> : <BookOpen />} {progress ? `${progress}/` : ""}{count} bài học</span>
      </span>
      <span className="tile-next"><ArrowRight size={23} strokeWidth={2.8} /></span>
    </span>
  </button>;
}

function GameTiles({ start }: { start: StartActivity }) {
  return <div className="game-tiles">
    {games.map((game) => <button className={`game-tile game-cover-${game.id}`} key={game.id} onClick={() => start(game)}>
      <div className="game-image"><Art name={game.id} lazy /></div>
      <span className="tile-row">
        <span><strong>{game.title}</strong><span className="game-caption">{game.subtitle}</span></span>
        <span className="tile-next"><PlayIcon /></span>
      </span>
    </button>)}
  </div>;
}

export function Home({ profile, history, age, onAge, navigate, start }: LearnProps & { profile: Profile }) {
  const done = completedLessons(age, history);
  const allDone = done.length === lessonsFor(age).length;
  const label = allDone ? "Ôn tập nào" : done.length ? "Tiếp tục học" : "Bắt đầu học";
  const recommended = learningPlan(age, history)[0].lesson;
  return <main className="page-wrap home-page">
    <Greeting profile={profile} title={label} onPractice={() => navigate("luyen-tap")} onStart={() => start(recommended)} />
    <MethodNav navigate={navigate} />
    <section className="home-section" aria-labelledby="topics-title">
      <div className="section-line">
        <h2 id="topics-title">Khám phá chủ đề<Rays /></h2>
        <IQLink navigate={navigate} short />
        <AgePicker age={age} onAge={onAge} />
      </div>
      <div className="topic-tiles">
        {topics.map((topic) => <TopicTile key={topic} age={age} topic={topic}
          progress={done.filter((lesson) => lesson.topic === topic).length} onOpen={() => navigate("bai-hoc", topic)} />)}
      </div>
    </section>
    <section className="home-section games-section" aria-labelledby="games-title">
      <div className="section-line">
        <h2 id="games-title">Trò chơi nổi bật</h2>
        <button className="see-all" onClick={() => navigate("tro-choi")}>Xem tất cả <ArrowRight size={20} strokeWidth={2.5} /></button>
      </div>
      <GameTiles start={start} />
    </section>
  </main>;
}

export function GamesLibrary({ age, onAge, start }: AgeProps & { start: StartActivity }) {
  return <main className="page-wrap sub-page">
    <div className="section-line"><h1>Trò chơi<Rays /></h1><AgePicker age={age} onAge={onAge} /></div>
    <section className="challenge-banner">
      <Art name="trophy" />
      <div><h2>{challenge.title}</h2><p>Cùng Mèo Hồng thử sức với cả 4 chủ đề!</p></div>
      <button className="primary" onClick={() => start(challenge)}><PlayIcon /> Chơi ngay</button>
    </section>
    <GameTiles start={start} />
  </main>;
}

export function LessonLibrary({ age, onAge, history, selected, level, navigate, start }: LearnProps & { selected?: Topic; level?: Level }) {
  const lessons = lessonsFor(age).filter((item) => !level || item.level === level);
  const done = completedLessons(age, history).filter((item) => !level || item.level === level);
  return <main className="page-wrap sub-page lesson-library">
    <div className="section-line"><h1>Bài học<Rays /></h1><AgePicker age={age} onAge={onAge} /></div>
    <div className="lesson-filters" role="group" aria-label="Lọc theo chủ đề">
      <button aria-pressed={!selected} onClick={() => navigate("bai-hoc", undefined, level)}><LayoutGrid size={22} />Tất cả</button>
      {topics.map((t) => <button key={t} className={`tone-${t}`} aria-pressed={selected === t} onClick={() => navigate("bai-hoc", t, level)}>
        <Art name={t} />{topicNames[t][age]}
      </button>)}
    </div>
    <div className="library-controls">
      <div className="level-filters" role="group" aria-label="Lọc theo cấp độ">
        <button aria-pressed={!level} onClick={() => navigate("bai-hoc", selected)}>Mọi cấp độ</button>
        {levels.map((value) => <button key={value} className={`level-${value}`} aria-pressed={level === value}
          onClick={() => navigate("bai-hoc", selected, value)}><LevelMark level={value} /></button>)}
      </div>
      <div className="library-shortcuts">
        <WorksheetLink navigate={navigate} />
        <IQLink navigate={navigate} short />
        <button className="practice-link" onClick={() => navigate("luyen-tap", selected, level)}><PencilLine size={19} />Luyện tập <ArrowRight size={18} /></button>
      </div>
    </div>
    {topics.filter((t) => !selected || selected === t).map((topic) => {
      const items = lessons.filter((l) => l.topic === topic);
      const completed = done.filter((l) => l.topic === topic).length;
      return <section className={`lesson-group tone-${topic}`} key={topic}>
        <div className="section-line"><h2>{topicNames[topic][age]}</h2>
          <span className="group-count">{completed}/{items.length} bài học</span>
        </div>
        <div className="lesson-grid">
          {items.map((lesson) => {
            const best = history.reduce((max, entry) => lesson.id === entry.activity ? Math.max(max, starsFor(entry)) : max, 0);
            return <button className="lesson-tile" key={lesson.id} onClick={() => start(lesson)}>
              <span className="lesson-thumb"><Art name={lesson.art} /></span>
              <span className="lesson-name">
                <span className="lesson-meta">Bài {lesson.order}<LevelMark level={lesson.level} />{best > 0 && <span className="best-stars" aria-label={`Đã đạt ${best} sao`}>
                  {[1, 2, 3].map((star) => <Star key={star} size={15} fill="currentColor" strokeWidth={1} className={star > best ? "unearned" : ""} />)}
                </span>}</span>
                <strong>{lesson.title}</strong>
              </span>
              <span className="tile-next">{best ? <Check strokeWidth={3} /> : <PlayIcon />}</span>
            </button>;
          })}
        </div>
      </section>;
    })}
  </main>;
}
