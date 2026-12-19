import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Art } from "./shared";
import { isBond, sheetDeck, sheetHeadings, type SheetProblem, type Worksheet } from "@/lib/worksheets";

function Pictures({ assets, row = false }: { assets: string[]; row?: boolean }) {
  return <div className={`paper-pictures${row ? " paper-row" : ""}`} data-count={assets.length}>
    {assets.map((art, i) => <Art key={i} name={`sheets/${art}`} />)}
  </div>;
}

function PaperBond({ task, split }: { task: SheetProblem; split: boolean }) {
  const all = <div className="paper-whole"><Pictures assets={[...task.left, ...task.right]} row /><i /></div>;
  const groups = <div className="paper-parts">{[task.left, task.right].map((images, i) => <div key={i}><Pictures assets={images} /><i /></div>)}</div>;
  return <div className={`paper-bond ${split ? "split" : "join"}`}>
    {split ? all : groups}
    <svg viewBox="0 0 100 25" preserveAspectRatio="none"><path d="M50 0 24 25M50 0 76 25" stroke="#7697bc" fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
    {split ? groups : all}
  </div>;
}

function Paper({ sheet }: { sheet: Worksheet }) {
  const deck = sheetDeck(sheet);
  const minus = sheet.group === "phep-tru";
  return <article className="paper">
    <div className="paper-top"><Art name="cat" /> Toán Vui <span>Phiếu {sheet.page < 10 ? `0${sheet.page}` : sheet.page}</span></div>
    <div className="paper-name"><span>Tên: ..........................................................</span><span>Ngày: ........ / ........ / ............</span></div>
    <h1>{sheet.theme}</h1>
    <h2>{sheetHeadings[sheet.group]}</h2>
    <p>{isBond(sheet.group) ? "Đếm từng khung. Viết số của cả nhóm vào ô vuông và số của từng phần vào ô tròn." :
      minus ? "Gạch bớt số kẹo theo phép trừ rồi khoanh vào kết quả đúng." : "Đếm gộp hai nhóm hình rồi khoanh vào kết quả đúng."}</p>
    <div className="paper-questions">
      {sheet.items.map((task, i) => <div className="paper-question" key={i}>
        <b className="paper-order">{i + 1}</b>
        {isBond(sheet.group) ? <PaperBond task={task} split={sheet.group === "tach-so"} /> : <>
          <div className="paper-groups">
            <Pictures assets={task.left} />
            {!minus && <><b>+</b><Pictures assets={task.right} /></>}
          </div>
          <strong>{task.a} {minus ? "−" : "+"} {task.b} = ?</strong>
          <div className="paper-answers">{deck[i].choices.map((val) => <span key={String(val)}>{String(val)}</span>)}</div>
        </>}
      </div>)}
    </div>
    <div className="paper-foot">Toán tư duy mầm non · Phiếu {sheet.page}</div>
  </article>;
}

// A single set of problems drives the on-screen and paper versions. Print only
// the requested pages, without saved answers, profile data or app controls.
export function WorksheetPrint({ sheets, afterPrint }: { sheets: Worksheet[]; afterPrint: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    const pictures = Array.from(root.current!.querySelectorAll("img"));
    Promise.all([document.fonts.ready, ...pictures.map((pic) => pic.decode().catch(() => {}))]).then(() => {
      if (cancelled) return;
      window.print();
      afterPrint();
    });
    return () => { cancelled = true; };
  }, [afterPrint]);
  return createPortal(<div className="worksheet-print" ref={root}>{sheets.map((sheet) => <Paper sheet={sheet} key={sheet.id} />)}</div>, document.body);
}
