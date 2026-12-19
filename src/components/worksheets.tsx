import { useCallback, useState } from "react";
import { ArrowRight, Check, ChevronRight, CircleCheck, Printer, RotateCcw, Star } from "lucide-react";
import { ages, starsFor, type Attempt, type Profile } from "@/lib/learning";
import { completedSheets, filteredSheets, groupLabels, sheetGroups, worksheets, type SheetGroup, type Worksheet } from "@/lib/worksheets";
import { Art, PlayIcon, Rays, type Navigate } from "./shared";
import { WorksheetPrint } from "./worksheet-print";

export function SheetIcon() {
  return <svg viewBox="0 0 72 72" fill="none" aria-hidden="true" className="sheet-logo">
    <g transform="rotate(-9 34 38)">
      <rect x="7" y="9" width="49" height="59" rx="8" fill="#aa5ae7" />
      <rect x="7" y="6" width="49" height="58" rx="8" fill="#c083ff" />
      <rect x="11" y="10" width="41" height="50" rx="5" fill="#e8eeff" />
      <rect x="11" y="9" width="41" height="48" rx="5" fill="white" />
      {[19, 31, 43].map((x) => <g key={x}><circle cx={x} cy="13" r="3" fill="#7a5bcc" /><path d={`M${x} 4V12`} stroke="#39a2ff" strokeWidth="4.7" strokeLinecap="round" /></g>)}
      <path d="M23 22v11m-5.5-5.5h11" stroke="#ff7677" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M35 27.5h10" stroke="#0bc790" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M19 41h23M19 49h14" stroke="#9dd4ff" strokeWidth="3.8" strokeLinecap="round" />
    </g>
    <g transform="rotate(31 54 42)">
      <rect x="47" y="15" width="14" height="13" rx="5" fill="#ff738b" />
      <path d="M47 24h14v34H47z" fill="#ff9d20" /><path d="M47 24h8v34h-8z" fill="#ffcf46" />
      <path d="M47 23h14v5H47z" fill="#6494d2" /><path d="m47 58 7 11 7-11z" fill="#ffd199" />
      <path d="m51 64 3 5 3-5z" fill="#674368" />
    </g>
  </svg>;
}

export function WorksheetLink({ navigate }: { navigate: Navigate }) {
  return <button className="book-shortcut" onClick={() => navigate("phieu-toan")}>
    <SheetIcon /><span>Phiếu toán mầm non</span><ChevronRight size={17} />
  </button>;
}

function SheetCard({ sheet, entries, open, review, print, printing }: {
  sheet: Worksheet; entries: Attempt[]; open: () => void; review: (entry: Attempt) => void; print: () => void; printing: boolean;
}) {
  const best = entries.reduce((n, a) => Math.max(n, starsFor(a)), 0);
  const pending = entries.find((e) => e.missed?.length);
  return <article className={`sheet-card paper-color-${(sheet.page - 1) % 6}`}>
    <button className="open-sheet" onClick={open} aria-label={`${sheet.title} · ${groupLabels[sheet.group]}`}>
      <span className="sheet-cover">
        <span className="sheet-no">Phiếu {String(sheet.page).padStart(2, "0")}</span>
        <span className="cover-shine" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="cover-pair"><Art name={`sheets/${sheet.cover[0]}`} /><Art name={`sheets/${sheet.cover[1]}`} /></span>
      </span>
      <span className="sheet-card-description">
        <span><strong>{sheet.theme}</strong><span className="sheet-kind">{groupLabels[sheet.group]} · 4 câu</span></span>
        <span className="sheet-play">{best ? <Check size={20} /> : <PlayIcon />}</span>
      </span>
    </button>
    <button className="print-single" disabled={printing} title={`In phiếu ${sheet.page}`} aria-label={`In phiếu ${sheet.page}`} onClick={print}><Printer size={17} /></button>
    {best > 0 && <div className="sheet-status">
      <span className="best-stars" aria-label={`Đạt ${best} sao`}>{[1, 2, 3].map((value) => <Star key={value} className={value > best ? "unearned" : ""} size={17} fill="currentColor" />)}</span>
      {pending ? <button onClick={() => review(pending)}><RotateCcw size={14} />Ôn {pending.missed!.length} câu</button> : <span><CircleCheck size={15} />Đã xong</span>}
    </div>}
  </article>;
}

type CollectionProps = {
  profile: Profile; history: Attempt[]; filter?: SheetGroup; configure: (group?: SheetGroup) => void;
  start: (sheet: Worksheet) => void; onReview: (entry: Attempt) => void;
};

export function WorksheetLibrary({ profile, history, filter, configure, start, onReview }: CollectionProps) {
  const [printing, setPrinting] = useState<Worksheet[]>([]);
  const afterPrint = useCallback(() => setPrinting([]), []);
  const sheets = filteredSheets(filter ?? null);
  const done = completedSheets(profile.age, history);
  const next = sheets.find((s) => !done.includes(s));
  const printLabel = `In ${sheets.length} phiếu`;
  return <main className="page-wrap sub-page sheet-library">
    <div className="section-line">
      <h1>Phiếu toán mầm non<Rays /></h1>
      <button className="print-sheets" onClick={() => setPrinting(sheets)} disabled={printing.length > 0}>
        <Printer size={19} />{printing.length ? "Đang chuẩn bị…" : printLabel}
      </button>
    </div>
    <section className="sheet-welcome">
      <div className="sheet-cover-logo"><SheetIcon /></div>
      <div className="sheet-welcome-copy">
        <h2>Đếm hình cùng Mèo Hồng</h2>
        <p>16 phiếu, 64 câu về phép cộng, phép trừ và cách tách, gộp số trong phạm vi 10.</p>
        <div className="sheet-progress">
          <span>Bé {profile.name} · {ages[profile.age]}</span>
          <progress max={worksheets.length} value={done.length} aria-label="Số phiếu đã hoàn thành" />
          <b>{done.length}/{worksheets.length} phiếu</b>
        </div>
      </div>
      <button className="primary start-worksheet" onClick={() => start(next ?? sheets[0])}><PlayIcon />
        {!next ? "Làm lại" : done.length ? "Tiếp tục" : "Bắt đầu"}
      </button>
    </section>
    <div className="worksheet-filters" role="group" aria-label="Chọn dạng bài">
      <button aria-pressed={!filter} onClick={() => configure()}>Tất cả</button>
      {sheetGroups.map((key) => <button aria-pressed={key === filter} key={key} onClick={() => configure(key)}>{groupLabels[key]}</button>)}
    </div>
    <section className="sheet-gallery" aria-label="Danh sách phiếu toán">
      {sheets.map((s) => <SheetCard key={s.id} sheet={s} entries={history.filter((a) => a.age === profile.age && a.activity === s.id)}
        open={() => start(s)} review={onReview} print={() => setPrinting([s])} printing={!!printing.length} />)}
    </section>
    <p className="workbook-source">Chuyển thể từ tài liệu “Toán tư duy mầm non”. Số phiếu tương ứng với số trang trong tài liệu.</p>
    {printing.length > 0 && <WorksheetPrint sheets={printing} afterPrint={afterPrint} />}
  </main>;
}
