import voiceIndex from "./voice-index.json";

const recordings: Record<string, number[]> = voiceIndex;
let context: AudioContext | undefined;
let speaker: AudioBufferSourceNode | undefined;
let token = 0;
let fullFile: ArrayBuffer | undefined;
const recent = new Map<string, AudioBuffer>();

export function startAudio() {
  if (typeof window === "undefined" || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  } catch { /* Fallback to the device voice when Web Audio is unavailable. */ }
}

export function stopVoice() {
  token++;
  if (speaker) { speaker.stop(); speaker = undefined; }
  if (typeof window !== "undefined" && window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
}

async function loadClip(audio: AudioContext, phrase: string) {
  const cached = recent.get(phrase);
  if (cached) return cached;
  const [from, to] = recordings[phrase];
  // Each indexed range is an independently encoded MP3, so only a few KB are
  // needed for a prompt. Some static hosts serve the entire file instead.
  let data = fullFile?.slice(from, to + 1);
  if (!data) {
    const res = await fetch("/audio/vietnamese.mp3", { headers: { Range: `bytes=${from}-${to}` } });
    if (!res.ok) throw new Error("Audio not available");
    if (res.status === 206) data = await res.arrayBuffer();
    else { fullFile = await res.arrayBuffer(); data = fullFile.slice(from, to + 1); }
  }
  const clip = await audio.decodeAudioData(data);
  if (recent.size >= 32) recent.delete(recent.keys().next().value!);
  recent.set(phrase, clip);
  return clip;
}

export async function say(phrase: string) {
  stopVoice();
  const generation = token;
  startAudio();
  if (context && recordings[phrase]) {
    try {
      const audio = context;
      const clip = await loadClip(audio, phrase);
      if (generation !== token) return;
      const source = audio.createBufferSource();
      source.buffer = clip;
      source.connect(audio.destination);
      source.onended = () => { if (speaker === source) speaker = undefined; };
      speaker = source;
      source.start();
      return;
    } catch { /* Try the browser's Vietnamese synthesizer. */ }
  }
  if (generation !== token || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.lang = "vi-VN";
  utterance.voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("vi")) ?? null;
  utterance.rate = .87;
  window.speechSynthesis.speak(utterance);
}

const melody = { tap: [640], correct: [659, 880, 1047], again: [440, 370], complete: [523, 659, 784, 1047, 1319] };
export function chime(name: keyof typeof melody) {
  startAudio();
  const audio = context;
  if (!audio) return;
  melody[name].forEach((note, i) => {
    const at = audio.currentTime + i * .105;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.frequency.value = note;
    volume.gain.setValueAtTime(.00001, at);
    volume.gain.exponentialRampToValueAtTime(.067, at + .018);
    volume.gain.exponentialRampToValueAtTime(.00001, at + .32);
    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + .34);
  });
}
