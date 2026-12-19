"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { chime, startAudio, stopVoice } from "@/lib/audio";
import { findActivity, lessonsFor, levels, practiceFor, practiceLengths, roundCount, starCount, topics, type Activity, type Age, type Attempt, type Practice, type Profile } from "@/lib/learning";
import { Achievements, Parents, ProfileForm } from "./account";
import { GamesLibrary, Home, LessonLibrary } from "./explore";
import { Footer, Header } from "./navigation";
import { views, type Navigate } from "./shared";
import { PracticeSpace } from "./practice";
import { Session } from "./session";
import { chapterNumber, iqActivities } from "@/lib/iq/catalog";
import { IQLibrary } from "./iq-library";
import { WorksheetLibrary } from "./worksheets";
import { filteredSheets, sheetGroups, type SheetGroup } from "@/lib/worksheets";
import { MethodPage } from "./method-page";
import { isWorkshop, methodViews, roundsFor, workshopInfo, type WorkshopId } from "@/lib/methods";
import { learningPlan } from "@/lib/path";

type Update = { profile: Profile; attempt?: Attempt; review?: { id: string; corrected: number[] } };

function useProgressQueue() {
  const requests = useRef<Update[]>([]);
  const busy = useRef(false);
  const [failed, setFailed] = useState(false);
  // Serialize writes, especially the first request which establishes the learner cookie.
  const flush = useCallback(async () => {
    if (busy.current || !requests.current.length) return;
    busy.current = true;
    setFailed(false);
    try {
      while (requests.current.length) {
        const response = await fetch("/api/progress", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requests.current[0]), keepalive: true,
        });
        if (!response.ok) throw new Error("Unable to sync progress");
        requests.current.shift();
      }
    } catch { setFailed(true); }
    finally { busy.current = false; }
  }, []);
  useEffect(() => {
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [flush]);
  function save(update: Update) { requests.current.push(update); void flush(); }
  return { failed, flush, save };
}

function attemptId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // Older browsers and local HTTP previews still expose getRandomValues.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = Array.from(bytes, (v) => v.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function changeURL(query: URLSearchParams, replace = false) {
  stopVoice();
  const path = query.size ? `/?${query}` : "/";
  if (replace) window.history.replaceState(null, "", path);
  else if (path !== location.pathname + location.search) window.history.pushState(null, "", path);
  window.scrollTo(0, 0);
}

export function MathApp({ initialProfile, initialHistory, hasExport }: { initialProfile: Profile; initialHistory: Attempt[]; hasExport: boolean }) {
  const [profile, setProfile] = useState(initialProfile);
  const [history, setHistory] = useState(initialHistory);
  const [edit, setEdit] = useState(false);
  const [replay, setReplay] = useState(0);
  const { save, failed, flush } = useProgressQueue();
  const query = useSearchParams();
  const page = views.find((v) => v === query.get("trang")) ?? "home";
  const method = methodViews.find((v) => page === v);
  const topic = topics.find((t) => t === query.get("chu-de"));
  const level = levels.find((l) => l === query.get("muc"));
  const length = practiceLengths.find((n) => String(n) === query.get("so-cau")) ?? 5;
  const selection = practiceFor(profile.age, topic ?? "all", level ?? "de", length);
  const review = history.find((entry) => entry.age === profile.age && !isWorkshop(entry.activity) && entry.id === query.get("on"));
  const selectedActivity = findActivity(profile.age, review?.activity ?? query.get("hoc") ?? "");
  const activity = query.has("on") && (!review || selectedActivity?.kind === "game") ? undefined : selectedActivity;
  const lessons = lessonsFor(profile.age).filter((l) => page !== "bai-hoc" || ((!topic || topic === l.topic) && (!level || level === l.level)));
  const lessonIndex = lessons.findIndex((v) => v.id === activity?.id);
  const personal = page === "lo-trinh" || (page === "home" && history.some((a) => a.age === profile.age && a.activity === "survey"));
  const suggested = personal && lessonIndex >= 0 ? learningPlan(profile.age, history)[0].lesson : undefined;
  const lessonNext = suggested ? (suggested.id === activity?.id ? undefined : suggested) : lessonIndex >= 0 ? lessons[lessonIndex + 1] : undefined;
  const sheetFilter = sheetGroups.find((g) => g === query.get("dang"));
  const sheets = filteredSheets(sheetFilter ?? null);
  const sheetIndex = sheets.findIndex((s) => s.id === activity?.id);
  const iqChapter = chapterNumber(query.get("chuong"));
  const iqList = iqChapter ? iqActivities.filter((l) => l.chapter === iqChapter) : iqActivities;
  const iqIndex = iqList.findIndex((item) => item.id === activity?.id);
  const next = iqIndex >= 0 ? iqList[iqIndex + 1] : sheetIndex >= 0 ? sheets[sheetIndex + 1] : lessonNext;
  const variant = review ? review.variant ?? 0 : history.filter((a) => a.activity === activity?.id && a.age === profile.age).length;

  function updateProfile(newProfile: Profile) {
    setProfile(newProfile);
    save({ profile: newProfile });
    setEdit(false);
  }
  function onSound() {
    if (profile.sound) stopVoice();
    else chime("tap");
    updateProfile({ ...profile, sound: !profile.sound });
  }
  function onAge(age: Age) {
    if (profile.age !== age) {
      if (profile.sound) chime("tap");
      updateProfile({ ...profile, age });
    }
  }
  const navigate: Navigate = (view, selected, stage) => {
    const params = new URLSearchParams();
    if (view !== "home") params.set("trang", view);
    if (selected) params.set("chu-de", selected);
    if (stage) params.set("muc", stage);
    changeURL(params, !!activity);
  };
  function practiceParams(value: Practice) {
    const params = new URLSearchParams({ trang: "luyen-tap", muc: value.level, "so-cau": String(value.length) });
    if (value.topic !== "all") params.set("chu-de", value.topic);
    return params;
  }
  function configure(value: Practice) {
    window.history.replaceState(null, "", `/?${practiceParams(value)}`);
  }
  function openIQ(chapter?: number) {
    const params = new URLSearchParams({ trang: "iq-lop-1" });
    if (chapter) params.set("chuong", String(chapter));
    changeURL(params);
  }
  function configureWorksheets(group?: SheetGroup) {
    const params = new URLSearchParams({ trang: "phieu-toan" });
    if (group) params.set("dang", group);
    window.history.replaceState(null, "", `/?${params}`);
  }
  function start(value: Activity) {
    if (profile.sound) startAudio();
    const params = value.kind === "practice" ? practiceParams(value) : new URLSearchParams(query.toString());
    params.delete("on");
    params.set("hoc", value.id);
    changeURL(params, !!activity);
  }
  function openReview(entry: Attempt) {
    if (profile.sound) startAudio();
    const params = new URLSearchParams(query.toString());
    params.delete("hoc");
    params.set("on", entry.id);
    changeURL(params, !!activity);
  }
  function exit() {
    const params = new URLSearchParams(query.toString());
    params.delete("hoc");
    params.delete("on");
    changeURL(params, true);
  }
  function record(id: WorkshopId, missed: number[]) {
    const age = profile.age;
    const total = workshopInfo[id].total;
    const attempt: Attempt = {
      id: attemptId(), activity: id, age, total, firstTry: total - missed.length, missed,
      variant: roundsFor(history, age, id), finishedAt: new Date().toISOString(),
    };
    setHistory((current) => [attempt, ...current]);
    save({ profile, attempt });
  }
  function finish(firstTry: number, missed: number[]): Attempt {
    if (!activity) throw new Error("No active session");
    if (review) {
      const corrected = (review.missed ?? []).filter((index) => !missed.includes(index));
      const updated = { ...review, missed };
      setHistory((current) => current.map((a) => a.id === review.id ? updated : a));
      if (corrected.length) save({ profile, review: { id: review.id, corrected } });
      return updated;
    }
    const attempt: Attempt = {
      id: attemptId(), activity: activity.id, age: profile.age, firstTry, variant, missed,
      total: roundCount(activity.id, profile.age), finishedAt: new Date().toISOString(),
    };
    setHistory((current) => [attempt, ...current]);
    save({ profile, attempt });
    return attempt;
  }
  const sharedProps = { age: profile.age, history, onAge, start, navigate };
  return <>
    {activity ? <Session key={`${activity.id}:${review?.id ?? "new"}:${replay}`} activity={activity} age={profile.age}
      sound={profile.sound} onSound={onSound} variant={variant} review={review} onReview={openReview}
      onPractice={activity.kind === "lesson" ? () => navigate("luyen-tap", activity.topic, activity.level) : undefined}
      onFinish={finish} onExit={exit} onNext={next ? () => start(next) : undefined}
      onHarder={activity.kind === "practice" && activity.level !== "kho" ? () => start(practiceFor(profile.age,
        activity.topic, activity.level === "de" ? "trung-binh" : "kho", activity.length)) : undefined}
      onReplay={() => { stopVoice(); window.scrollTo(0, 0); setReplay((v) => v + 1); }} /> : <>
        <Header hasExport={hasExport} page={page === "phieu-toan" || page === "iq-lop-1" ? "bai-hoc" : page} navigate={navigate} profile={profile} stars={starCount(history)} onEdit={() => setEdit(true)} onSound={onSound} />
        {method && <MethodPage {...sharedProps} name={profile.name} method={method} sound={profile.sound} record={record} />}
        {page === "home" && <Home {...sharedProps} profile={profile} />}
        {page === "bai-hoc" && <LessonLibrary {...sharedProps} selected={topic} level={level} />}
        {page === "iq-lop-1" && <IQLibrary profile={profile} history={history} chapter={iqChapter} open={openIQ} start={start} onReview={openReview} />}
        {page === "phieu-toan" && <WorksheetLibrary profile={profile} history={history} filter={sheetFilter}
          configure={configureWorksheets} start={start} onReview={openReview} />}
        {page === "luyen-tap" && <PracticeSpace {...sharedProps} selection={selection} configure={configure} onReview={openReview} navigate={navigate} />}
        {page === "tro-choi" && <GamesLibrary age={profile.age} onAge={onAge} start={start} />}
        {page === "thanh-tich" && <Achievements profile={profile} history={history} />}
        {page === "phu-huynh" && <Parents key={profile.age} profile={profile} history={history} onEdit={() => setEdit(true)}
          onPath={(age) => { onAge(age); navigate("lo-trinh"); }} />}
        {page !== "phu-huynh" && <Footer navigate={navigate} />}
      </>}
    {edit && <ProfileForm profile={profile} onClose={() => setEdit(false)} onSave={updateProfile} />}
    {failed && <div className="save-warning" role="alert">Chưa lưu được tiến độ.<button onClick={flush}>Thử lại</button></div>}
  </>;
}
