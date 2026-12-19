import { useEffect } from "react";
import { Check, RotateCcw, Volume2 } from "lucide-react";
import { say, stopVoice } from "@/lib/audio";
import { starsFor } from "@/lib/learning";
import { workshopInfo, type WorkshopId } from "@/lib/methods";
import { Art } from "./shared";

export function useNarration(text: string | undefined, sound: boolean) {
  useEffect(() => {
    if (!sound || !text) return;
    const timer = window.setTimeout(() => { void say(text); }, 140);
    return () => { window.clearTimeout(timer); stopVoice(); };
  }, [text, sound]);
  useEffect(() => () => stopVoice(), []);
}

export function Speak({ text, label = "Nghe hướng dẫn" }: { text: string; label?: string }) {
  return <button className="round-button listen" aria-label={label} title={label} onClick={() => { void say(text); }}>
    <Volume2 size={21} />
  </button>;
}

export function GuidePrompt({ text, heading, className = "" }: { text: string; heading?: string; className?: string }) {
  return <div className={`guide-prompt ${className}`}>
    <Art name="cat" />
    <div aria-live="polite">{heading && <strong>{heading}</strong>}<p>{text}</p></div>
    <Speak text={text} />
  </div>;
}

export function MethodResult({ id, misses, title, message, again, action = "Thử bài khác" }: {
  id: WorkshopId; misses: number; title: string; message: string; again: () => void; action?: string;
}) {
  const { total } = workshopInfo[id];
  const stars = starsFor({ firstTry: total - misses, total });
  return <div className="method-result" role="status">
    <Art name="trophy" />
    <h3>{title}</h3><p>{message}</p>
    <div className="workshop-award"><Art name="star" />+{stars} sao <Check size={19} /></div>
    <button className="primary blue" onClick={again}><RotateCcw size={19} />{action}</button>
  </div>;
}
