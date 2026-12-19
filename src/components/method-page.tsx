import { type MethodView, type WorkshopProps } from "@/lib/methods";
import { AgePicker, Rays, type Navigate, type AgeProps } from "./shared";
import { MethodNav, methodTitles } from "./method-nav";
import { PathPanel } from "./path-panel";
import { CpaWorkshop } from "./cpa";
import { DiscussionWorkshop } from "./discussion";
import { ToolWorkshop } from "./number-tools";
import type { StartActivity } from "./explore";

type Props = WorkshopProps & AgeProps & { name: string; method: MethodView; navigate: Navigate; start: StartActivity };

export function MethodPage({ method, name, onAge, navigate, start, ...props }: Props) {
  return <main className="page-wrap sub-page methods-page">
    <div className="section-line"><h1>{methodTitles[method]}<Rays /></h1><AgePicker age={props.age} onAge={onAge} /></div>
    <MethodNav navigate={navigate} current={method} />
    <div key={`${method}-${props.age}`}>
      {method === "lo-trinh" && <PathPanel {...props} start={start} name={name} />}
      {method === "cpa" && <CpaWorkshop {...props} />}
      {method === "hoi-dap" && <DiscussionWorkshop {...props} />}
      {(method === "soroban" || method === "finger-math") && <ToolWorkshop {...props} tool={method} />}
    </div>
  </main>;
}
