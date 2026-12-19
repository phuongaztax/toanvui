import { useState } from "react";
import { ArrowRight, Blocks, Calculator, Hand, MessageCircleQuestion, X } from "lucide-react";
import { say, stopVoice } from "@/lib/audio";
import { thinkingQuestions } from "@/lib/discussion";
import type { Exercise } from "@/lib/exercise";
import type { Topic } from "@/lib/learning";
import type { CountingTool } from "@/lib/methods";
import { cpaExample } from "@/lib/models";
import { CpaSteps } from "./cpa";
import { NumberTool } from "./number-tools";
import { Dialog } from "./shared";
import { Speak } from "./teaching";

type Props = { topic: Topic; question: Exercise; sound: boolean; pause: () => void };

export function LessonAids({ question, sound, topic, pause }: Props) {
  const [idea, setIdea] = useState(-1);
  const [tool, setTool] = useState<"cpa" | CountingTool>();
  const [value, setValue] = useState(0);
  const prompts = thinkingQuestions(question, topic);
  const c = question.counters;
  function open(name: typeof tool) {
    pause(); stopVoice(); setTool(name);
  }
  function ask(i: number) {
    pause(); stopVoice(); setIdea(i);
    if (sound && i >= 0) void say(prompts[i]);
  }
  return <div className="lesson-aids">
    <div className="aids-row">
      <button aria-expanded={idea >= 0} onClick={() => ask(idea < 0 ? 0 : -1)}><MessageCircleQuestion size={18} />Mèo gợi mở</button>
      {c && <button onClick={() => open("cpa")}><Blocks size={18} />Ba bước CPA</button>}
      {topic === "numbers" && <>
        <button onClick={() => open("soroban")}><Calculator size={18} />Soroban</button>
        <button onClick={() => open("finger-math")}><Hand size={18} />Finger Math</button>
      </>}
    </div>
    {idea >= 0 && <div className="think-row">
      <Speak text={prompts[idea]} label="Nghe câu hỏi gợi mở" />
      <p aria-live="polite">{prompts[idea]}</p>
      {idea < prompts.length - 1 ? <button onClick={() => ask(idea + 1)}>Hỏi thêm <ArrowRight size={16} /></button> :
        <button onClick={() => ask(-1)}>Đóng <X size={16} /></button>}
    </div>}
    {tool === "cpa" && c && <Dialog labelledBy="model-label" onClose={() => open(undefined)} className="model-dialog">
      <h2 id="model-label">Ba bước CPA</h2>
      <CpaSteps task={cpaExample({ model: c.change > 0 ? "add" : "take", a: c.start, b: Math.abs(c.change) })}
        sound={sound} again={() => open(undefined)} />
    </Dialog>}
    {(tool === "soroban" || tool === "finger-math") && <Dialog labelledBy="instrument-label" onClose={() => open(undefined)} className="instrument-dialog">
      <h2 id="instrument-label">Dụng cụ hỗ trợ</h2>
      <div className="work-switch"><button aria-pressed={tool === "soroban"} onClick={() => open("soroban")}>Soroban</button>
        <button aria-pressed={tool === "finger-math"} onClick={() => open("finger-math")}>Finger Math</button></div>
      <NumberTool tool={tool} value={value} onValue={setValue} sound={sound} free />
      <p className="guide-disclaimer">{tool === "soroban" ? "Tính các hạt sát thanh giữa. Mỗi hạt trên bằng 5 hạt dưới. Cột phải là đơn vị, cột trái là chục." : "Tay phải là đơn vị, tay trái là chục. Ngón cái bên phải là 5, ngón cái bên trái là 50."}</p>
      <button className="primary blue" onClick={() => open(undefined)}>Trở lại bài học</button>
    </Dialog>}
  </div>;
}
