import { isWorkshop, workshopInfo } from "@/lib/methods";
import { learningPlan } from "@/lib/path";
import { iqActivities, iqProgress } from "@/lib/iq/catalog";
import { completedSheets, worksheets } from "@/lib/worksheets";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { BookOpenCheck, Check, ChevronDown, CircleCheck, Gamepad2, LockKeyhole, Pencil, Star } from "lucide-react";
import { ages, avatars, completedLessons, findActivity, isProfile, lessonsFor, levels, levelNames, starCount, starsFor, topicNames, topics, type Attempt, type Profile } from "@/lib/learning";
import { AgePicker, Art, AvatarPicture, Dialog, LevelMark, Rays } from "./shared";

const avatarLabels = ["Bé trai", "Bé gái", "Mèo Hồng", "Chim xanh", "Cá vàng", "Bươm bướm"];
export function ProfileForm({ profile, onClose, onSave }: { profile: Profile; onClose: () => void; onSave: (value: Profile) => void }) {
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState(false);
  return <Dialog onClose={onClose} labelledBy="edit-heading" className="profile-dialog">
    <h2 id="edit-heading">Hồ sơ của bé</h2>
    <form onSubmit={(e) => {
      e.preventDefault();
      const adjusted = { ...draft, name: draft.name.normalize().trim().replace(/\s+/g, " ") };
      if (!isProfile(adjusted)) { setError(true); return; }
      onSave(adjusted);
    }}>
      <fieldset><legend>Ảnh đại diện</legend>
        <div className="avatar-grid">{avatars.map((a, i) => <button key={a} type="button" aria-label={avatarLabels[i]} title={avatarLabels[i]} aria-pressed={draft.avatar === a} onClick={() => setDraft({ ...draft, avatar: a })}>
          <AvatarPicture avatar={a} />{draft.avatar === a && <span className="picked"><Check size={12} /></span>}
        </button>)}</div>
      </fieldset>
      <label htmlFor="child-name">Biệt danh của bé</label>
      <input id="child-name" value={draft.name} placeholder="Ví dụ: An" autoComplete="off" maxLength={12} aria-invalid={error}
        onChange={(e) => { setDraft({ ...draft, name: e.target.value }); setError(false); }} />
      {error && <p className="input-error" role="alert">Nhập từ 1 đến 12 ký tự: chữ, số, dấu cách hoặc gạch ngang.</p>}
      <fieldset><legend>Độ tuổi</legend>
        <AgePicker age={draft.age} onAge={(age) => setDraft({ ...draft, age })} />
      </fieldset>
      <p className="privacy-note">Hồ sơ và tiến độ được lưu theo trình duyệt này.</p>
      <button type="submit" className="primary blue"><Check size={22} />Lưu thay đổi</button>
    </form>
  </Dialog>;
}

type ReportProps = { profile: Profile; history: Attempt[] };
function gameCount(history: Attempt[]) {
  return history.filter((entry) => findActivity(entry.age, entry.activity)?.kind === "game").length;
}
export function Achievements({ profile, history }: ReportProps) {
  const learned = ([0, 1, 2] as const).flatMap((age) => completedLessons(age, history));
  const stars = starCount(history);
  const games = gameCount(history);
  const badges = [
    { name: "Bước đầu tiên", art: "cat", desc: "Hoàn thành bài học đầu tiên", value: learned.length, goal: 1 },
    { name: "Nhà thám hiểm", art: "logic", desc: "Học ít nhất 1 bài ở mỗi chủ đề", value: new Set(learned.map((l) => l.topic)).size, goal: 4 },
    { name: "Bé chăm chỉ", art: "flower", desc: "Hoàn thành 5 bài học khác nhau", value: learned.length, goal: 5 },
    { name: "Trí nhớ siêu phàm", art: "butterfly", desc: "Hoàn thành 3 lượt Lật thẻ ghi nhớ", value: history.filter((a) => a.activity === "memory").length, goal: 3 },
    { name: "Cao thủ trò chơi", art: "ball", desc: "Hoàn thành 10 lượt chơi", value: games, goal: 10 },
    { name: "Ngôi sao toán học", art: "star", desc: "Thu thập 30 ngôi sao", value: stars, goal: 30 },
  ];
  return <main className="page-wrap sub-page achievements">
    <div className="section-line"><h1>Thành tích của bé<Rays /></h1></div>
    <div className="award-intro">
      <Art name="trophy" />
      <div className="award-message">
        <h2>{history.length ? "Giỏi lắm" : "Cùng tích sao nào"}, bé {profile.name}!</h2>
        <p>Hoàn thành bài học, lượt luyện tập hoặc trò chơi để nhận từ 1 đến 3 sao.</p>
      </div>
      <div className="award-totals">
        <div><Art name="star" /><strong>{stars}</strong><span>Ngôi sao</span></div>
        <div><BookOpenCheck /><strong>{learned.length}</strong><span>Bài đã học</span></div>
        <div><Gamepad2 /><strong>{games}</strong><span>Lượt chơi</span></div>
      </div>
    </div>
    <section className="badge-section">
      <div className="section-line"><h2>Bộ sưu tập huy hiệu</h2><span className="badge-total">{badges.filter((b) => b.value >= b.goal).length}/{badges.length}</span></div>
      <div className="badge-grid">
        {badges.map((badge) => {
          const earned = badge.value >= badge.goal;
          return <div className={`badge-card${earned ? " earned" : ""}`} key={badge.name}>
            <div className="badge-image"><Art name={badge.art} />{earned ? <CircleCheck size={26} /> : <LockKeyhole size={26} />}</div>
            <h3>{badge.name}</h3><p>{badge.desc}</p>
            <div className="badge-progress"><progress value={Math.min(badge.goal, badge.value)} max={badge.goal} aria-label={badge.name} />
              {earned ? "Đã đạt" : `${badge.value}/${badge.goal}`}
            </div>
          </div>;
        })}
      </div>
    </section>
  </main>;
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

export function Parents({ profile, history, onEdit, onPath }: ReportProps & { onEdit: () => void; onPath: (age: Profile["age"]) => void }) {
  const [age, setAge] = useState(profile.age);
  const [limit, setLimit] = useState(6);
  const completed = completedLessons(age, history);
  const list = history.filter((entry) => entry.age === age);
  const suggested = learningPlan(age, history)[0];
  const studied = list.filter((entry) => !isWorkshop(entry.activity) && findActivity(age, entry.activity)?.kind !== "game");
  const sheets = completedSheets(age, list);
  const iq = iqProgress(list, age);
  const drills = studied.filter((entry) => findActivity(age, entry.activity)?.kind === "practice");
  const outstanding = studied.reduce((count, item) => count + (item.missed?.length ?? 0), 0);
  const total = studied.reduce((sum, entry) => sum + entry.total, 0);
  const right = studied.reduce((sum, entry) => sum + entry.firstTry, 0);
  const lessons = lessonsFor(age);
  return <main className="page-wrap sub-page parents">
    <div className="section-line"><h1>Góc phụ huynh</h1><AgePicker age={age} onAge={(value) => { setAge(value); setLimit(6); }} /></div>
    <section className="parent-summary">
      <div className="parent-profile">
        <AvatarPicture avatar={profile.avatar} />
        <div><h2>Bé {profile.name}</h2><button onClick={onEdit}><Pencil size={15} />Sửa hồ sơ</button></div>
      </div>
      <div><strong>{completed.length}/{lessons.length}</strong><p>Bài đã học</p></div>
      <div><strong>{total ? `${Math.round(100 * right / total)}%` : "—"}</strong><p>Đúng lần đầu</p></div>
      <div><strong>{gameCount(list)}</strong><p>Lượt chơi</p></div>
      <div><strong>{starCount(list)}</strong><p>Sao tích lũy</p></div>
    </section>
    <section className="parent-route">
      <Art name={suggested.lesson.art} />
      <div><h3>Gợi ý: {suggested.lesson.title}</h3><p>{suggested.reason}</p></div>
      <button className="practice-link" onClick={() => onPath(age)}>Xem lộ trình <ArrowRight size={18} /></button>
    </section>
    <div className="parent-columns">
      <section className="parent-panel"><h2>Tiến độ theo chủ đề</h2>
        {topics.map((topic) => {
          const count = completed.filter((l) => l.topic === topic).length;
          const max = lessons.filter((l) => l.topic === topic).length;
          return <div className={`subject-stat tone-${topic}`} key={topic}>
            <Art name={topic} />
            <div><p>{topicNames[topic][age]} <span>{count}/{max} bài</span></p><progress aria-label={topicNames[topic][age]} value={count} max={max} /></div>
          </div>;
        })}
        <div className="subject-stat tone-sheets">
          <Art name="sheets/monkey" />
          <div><p>Phiếu toán mầm non <span>{sheets.length}/{worksheets.length} phiếu</span></p>
          <progress aria-label="Phiếu toán mầm non" value={sheets.length} max={worksheets.length} /></div>
        </div>
        <div className="subject-stat tone-iq">
          <Art name="sheets/chopper" />
          <div><p>Toán IQ lớp 1 <span>{iq.done.size}/{iqActivities.length} bài</span></p>
          <progress aria-label="Toán IQ lớp 1" value={iq.done.size} max={iqActivities.length} /></div>
        </div>
        <div className="parent-levels">
          <h2>Kết quả theo cấp độ</h2>
          {levels.map((level) => {
            const entries = studied.filter((a) => {
              const source = findActivity(age, a.activity);
              return source && source.kind !== "game" && source.level === level;
            });
            const first = entries.reduce((sum, a) => sum + a.firstTry, 0);
            const count = entries.reduce((sum, a) => sum + a.total, 0);
            return <div key={level}><LevelMark level={level} /><span>{count ? `${first}/${count} đúng lần đầu` : "Chưa học"}</span></div>;
          })}
        </div>
        <p className="practice-count">{drills.length} lượt luyện tập · {outstanding} câu cần ôn</p>
        <p className="parent-note">Tỉ lệ đúng lần đầu tính trên các bài học, phiếu toán và lượt luyện tập đã hoàn thành. Ôn riêng câu sai không làm thay đổi điểm cũ.</p>
      </section>
      <section className="parent-panel"><h2>Hoạt động gần đây</h2>
        {list.length === 0 ? <div className="history-empty"><Art name="cat" /><h3>Chưa có hoạt động</h3><p>Hoàn thành bài học, luyện tập hoặc trò chơi ở nhóm {ages[age]} để xem kết quả tại đây.</p></div> :
          list.slice(0, limit).map((entry) => {
            if (isWorkshop(entry.activity)) {
              const work = workshopInfo[entry.activity];
              const survey = entry.activity === "survey";
              return <div className="activity-entry" key={entry.id}>
                <Art name={work.art} />
                <div><strong>{work.name}</strong><p>{shortDate(entry.finishedAt)} · {survey ? "Cập nhật lộ trình" : `${entry.firstTry}/${entry.total} đúng lần đầu`}</p></div>
                {!survey && <span>{starsFor(entry)} <Star size={16} fill="currentColor" /></span>}
              </div>;
            }
            const a = findActivity(age, entry.activity);
            return <div className="activity-entry" key={entry.id}>
              <Art name={a?.kind === "lesson" || a?.kind === "sheet" || a?.kind === "iq" ? a.art : a?.kind === "practice" ? (a.topic === "all" ? "trophy" : a.topic) : a?.id === "mix" ? "trophy" : a?.id === "memory" ? "logic" : a?.id === "apples" ? "apple" : "fish"} />
              <div><strong>{a?.kind === "iq" ? "IQ 1 · " : ""}{a?.title}</strong><p>{shortDate(entry.finishedAt)} · {a && a.kind !== "game" ? `${levelNames[a.level]} · ${entry.firstTry}/${entry.total} đúng lần đầu` : "Trò chơi"}</p></div>
              <span>{starsFor(entry)} <Star size={16} fill="currentColor" /></span>
            </div>;
          })}
        {limit < list.length && <button className="more-history" onClick={() => setLimit(limit + 10)}>Xem thêm <ChevronDown size={17} /></button>}
      </section>
    </div>
    <p className="parent-note bottom-note">Kết quả gắn với trình duyệt này. Xóa cookie hoặc chuyển thiết bị sẽ không truy cập được hồ sơ đã lưu.</p>
  </main>;
}
