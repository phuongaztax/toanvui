import { useEffect, useRef, useState, type FormEvent } from "react";
import { Download, FileArchive, FolderOpen } from "lucide-react";
import { Dialog } from "./shared";

// Only fetch the manually prepared snapshot. There is deliberately no route
// that accepts arbitrary file names or exports the running server's files.
const filename = "ToanVui-VSCode.zip";
const partSize = 2 * 1024 * 1024;
async function getPackage(id: string, signal: AbortSignal, onProgress: (value: number) => void) {
  const path = `/exports/${id}/${filename}`;
  const parts: Blob[] = [];
  let offset = 0;
  let total = 0;
  do {
    const response = await fetch(path, {
      signal, cache: "no-store", headers: { Range: `bytes=${offset}-${offset + partSize - 1}` },
    });
    if (response.status === 404) throw new Error("Không tìm thấy gói này. Hãy kiểm tra lại mã tải trong tin nhắn.");
    if (!response.ok) throw new Error("Chưa tải được tệp. Hãy thử lại trong khung xem trước.");
    const part = await response.blob();
    // Some hosts ignore Range and send the entire archive instead.
    if (response.status === 200) {
      parts.length = 0;
      parts.push(part);
      break;
    }
    const range = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(response.headers.get("Content-Range") ?? "");
    if (!range || Number(range[1]) !== offset || !part.size || Number(range[2]) + 1 !== offset + part.size ||
        (total && Number(range[3]) !== total)) throw new Error("Dữ liệu tải về chưa đủ. Vui lòng thử lại.");
    parts.push(part);
    offset += part.size;
    total = Number(range[3]);
    onProgress(Math.round(100 * offset / total));
  } while (offset < total);
  const zip = new Blob(parts, { type: "application/zip" });
  if (await zip.slice(0, 4).text() !== "PK\x03\x04" || await zip.slice(-22, -18).text() !== "PK\x05\x06") {
    throw new Error("Tệp tải về không phải gói ZIP hoàn chỉnh. Hãy kiểm tra mã và thử lại.");
  }
  return zip;
}

export function SourceDownload({ close }: { close: () => void }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => {
    current.current?.abort();
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = String(new FormData(event.currentTarget).get("package")).replace(/[\s-]/g, "").toUpperCase();
    if (!/^[0-9A-F]{20}$/.test(id)) {
      setError("Mã tải gồm 20 ký tự. Bạn có thể dán cả dấu gạch ngang.");
      return;
    }
    const controller = new AbortController();
    current.current = controller;
    setError("");
    setProgress(0);
    try {
      const zip = await getPackage(id, controller.signal, setProgress);
      if (!controller.signal.aborted) setUrl(URL.createObjectURL(zip));
    } catch (err) {
      if (!controller.signal.aborted) {
        setProgress(null);
        setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "Đường truyền bị gián đoạn. Bạn thử lại nhé.");
      }
    }
  }
  return <Dialog onClose={close} labelledBy="source-heading" className="source-dialog">
    <h2 id="source-heading">Tải mã VS Code</h2>
    <div className="source-archive"><FileArchive size={30} />
      <div><strong>{filename}</strong><p>Mã nguồn, hình ảnh, âm thanh và hướng dẫn.</p></div>
    </div>
    {url ? <>
      <a href={url} download={filename} className="primary blue"><Download size={20} />Lưu tệp ZIP</a>
      <p className="source-tip"><FolderOpen size={19} />Giải nén, mở thư mục ToanVui trong VS Code rồi đọc README.md để chạy bằng F5.</p>
    </> : <form onSubmit={prepare}>
      <label htmlFor="download-id">Mã tải trong tin nhắn</label>
      <input id="download-id" name="package" type="text" required autoComplete="off" autoCapitalize="characters"
        spellCheck={false} disabled={progress !== null} placeholder="Dán mã tải tại đây" maxLength={48} aria-invalid={!!error} onChange={() => setError("")} />
      {error && <p role="alert">{error}</p>}
      {progress === null ? <button type="submit" className="primary blue"><Download size={20} />Chuẩn bị tệp</button> :
        <div className="source-progress" role="status"><progress max={100} value={progress} />Đang tải gói · {progress}%</div>}
      <p className="source-tip">Gói không chứa mật khẩu hay dữ liệu học tập của bé.</p>
    </form>}
  </Dialog>;
}
