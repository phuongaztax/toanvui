import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import { Volume2, VolumeX, X } from "lucide-react";
import { ages, levelNames, levels, type Age, type Avatar, type Topic, type Level } from "@/lib/learning";

import { methodViews } from "@/lib/methods";

export const views = ["home", "bai-hoc", "iq-lop-1", "phieu-toan", "luyen-tap", "tro-choi", "thanh-tich", "phu-huynh", ...methodViews] as const;
export type View = (typeof views)[number];
export type Navigate = (view: View, topic?: Topic, level?: Level) => void;

export function LevelMark({ level }: { level: Level }) {
  return <span className={`level-mark level-${level}`}>
    <span className="level-bars" aria-hidden="true">{levels.map((l, i) => <i key={l} className={i <= levels.indexOf(level) ? "filled" : ""} />)}</span>
    {levelNames[level]}
  </span>;
}
export type AgeProps = { age: Age; onAge: (age: Age) => void };

export function Art({ name, className = "", alt = "", lazy = false }: { name: string; className?: string; alt?: string; lazy?: boolean }) {
  return <Image src={`/art/${name}.webp`} width={300} height={300} alt={alt} draggable={false}
    className={`art ${className}`} loading={lazy ? "lazy" : "eager"} unoptimized />;
}

export function AvatarPicture({ avatar }: { avatar: Avatar }) {
  return <span className={`avatar avatar-${avatar}`}><Art name={avatar} /></span>;
}

export function PlayIcon() {
  return <svg className="play-icon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
    <path d="M4.6 4.13c0-2.14 2.33-3.45 4.15-2.35l12.42 7.86c1.75 1.08 1.75 3.64 0 4.72L8.75 22.22a2.73 2.73 0 0 1-4.15-2.35z" />
  </svg>;
}

export function Rays({ className = "" }: { className?: string }) {
  return <svg aria-hidden="true" className={`rays ${className}`} width="34" height="32" viewBox="0 0 34 32" fill="none">
    <path d="M5 13C5 8 6 5 7 3M14 17 24 7M18 26l12-2" stroke="currentColor" strokeWidth="5.4" strokeLinecap="round" />
  </svg>;
}

export function AgePicker({ age, onAge }: AgeProps) {
  return <div className="age-picker" role="group" aria-label="Chọn độ tuổi">
    {ages.map((label, i) => <button type="button" key={label} aria-pressed={age === i} onClick={() => onAge(i as Age)}>{label}</button>)}
  </div>;
}

export function SoundButton({ sound, onToggle }: { sound: boolean; onToggle: () => void }) {
  const label = sound ? "Tắt âm thanh" : "Bật âm thanh";
  return <button className={`round-button sound-button${sound ? "" : " muted"}`} title={label} aria-label={label} aria-pressed={sound} onClick={onToggle}>
    {sound ? <Volume2 size={23} /> : <VolumeX size={23} />}
  </button>;
}

export function Dialog({ children, onClose, labelledBy, className = "" }: {
  children: ReactNode; onClose: () => void; labelledBy: string; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const before = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { dialog.close(); document.body.style.overflow = before; };
  }, []);
  return <dialog ref={ref} className={`modal ${className}`} aria-labelledby={labelledBy}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-content">
      <button className="round-button modal-close" onClick={onClose} aria-label="Đóng"><X size={21} /></button>
      {children}
    </div>
  </dialog>;
}
