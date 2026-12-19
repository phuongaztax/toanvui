import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { chapters, type IQActivity } from "@/lib/iq/catalog";
import { iqDeck } from "@/lib/iq/deck";
import { IQFigure, IQScene } from "./iq-figures";
import { IQOption, StickDigit } from "./iq-board";
import { Art } from "./shared";

function IQPage({ lesson }: { lesson: IQActivity }) {
  const chapter = chapters[lesson.chapter - 1];
  return <article className="iq-paper">
    <div className="iq-paper-top"><Art name="cat" /> Toán Vui <span>IQ lớp 1 · Bài {lesson.chapter}.{lesson.part}</span></div>
    <div className="iq-paper-name"><span>Tên: ..........................................................</span><span>Ngày: ........ / ........ / ............</span></div>
    <div className="iq-paper-title">Chủ đề {lesson.chapter} · {chapter.title}</div>
    <h1>{lesson.title}</h1>
    <div className="iq-paper-list">{iqDeck(lesson).map((q, i) => {
      const sticks = q.diagram?.type === "sticks" ? q.diagram : null;
      const hasFigure = q.diagram || q.scene.length > 0;
      return <section key={i} className="iq-paper-item">
        {hasFigure && <div className="iq-paper-graphic">
          {sticks ? <div className="iq-stick-line"><StickDigit number={sticks.initial} />{sticks.equation && <strong>{sticks.equation}</strong>}</div> :
            <div className="iq-scene">{q.diagram ? <IQFigure data={q.diagram} /> : <IQScene question={q} />}</div>}
        </div>}
        <div className="iq-paper-copy">
          <h2>{i + 1}. {q.prompt}</h2>
          {sticks ? <p>Gạch que cần chuyển và vẽ lại ở vị trí mới.</p> : <div className="iq-paper-options">
            {q.choices.map((_, index) => <div key={index}><i /><IQOption question={q} index={index} /></div>)}
          </div>}
        </div>
      </section>;
    })}</div>
    <div className="iq-paper-footer">Toán IQ lớp 1 · Chủ đề {lesson.chapter} · Trang {lesson.part}/5</div>
  </article>;
}

export function IQPrint({ items, close }: { items: IQActivity[]; close: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let closed = false;
    const images = [...root.current!.querySelectorAll("img")];
    const finish = () => { if (!closed) close(); };
    window.addEventListener("afterprint", finish);
    Promise.all([document.fonts.ready, ...images.map((img) => img.decode().catch(() => {}))]).then(() => {
      if (!closed) { window.print(); finish(); }
    });
    return () => { closed = true; window.removeEventListener("afterprint", finish); };
  }, [close]);
  return createPortal(<div className="iq-print" ref={root}>{items.map((l) => <IQPage key={l.id} lesson={l} />)}</div>, document.body);
}
