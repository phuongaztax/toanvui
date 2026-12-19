import { useEffect, useRef, useState } from "react";
import { BookOpen, ChartNoAxesColumn, ChevronDown, ChevronRight, Download, Gamepad2, House, Pencil, PencilLine, Route, Trophy, UsersRound } from "lucide-react";
import { ages, type Profile } from "@/lib/learning";
import { SourceDownload } from "./source-download";
import { Art, AvatarPicture, SoundButton, type Navigate, type View } from "./shared";

const links = [
  { page: "home", title: "Trang chủ", Icon: House },
  { page: "bai-hoc", title: "Bài học", Icon: BookOpen },
  { page: "luyen-tap", title: "Luyện tập", Icon: PencilLine },
  { page: "tro-choi", title: "Trò chơi", Icon: Gamepad2 },
  { page: "thanh-tich", title: "Thành tích", Icon: Trophy },
] as const;

type Props = {
  hasExport: boolean; profile: Profile; page: View; navigate: Navigate; stars: number; onEdit: () => void; onSound: () => void;
};

export function Header({ hasExport, profile, page, navigate, stars, onEdit, onSound }: Props) {
  const [download, setDownload] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuArea = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    const handleOutside = (e: PointerEvent) => {
      if (!menuArea.current?.contains(e.target as Node)) setMenu(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenu(false); trigger.current?.focus(); }
    };
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [menu]);
  return <header className="site-header">
    <div className="page-wrap header-inner">
      <button className="brand" aria-label="Toán Vui - Trang chủ" onClick={() => navigate("home")}>
        <Art name="cat" className="logo-mascot" />
        <span>Toán<span>Vui</span></span>
      </button>
      <nav className="site-nav" aria-label="Điều hướng chính">
        {links.map(({ page: view, title, Icon }) => <button key={view} aria-current={page === view ? "page" : undefined}
          onClick={() => { setMenu(false); navigate(view); }}>
          {view === "home" && page === "home" ? <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M2 10c0-1 .37-1.8 1.16-2.47l7-5.87a2.87 2.87 0 0 1 3.68 0l7 5.87A3.12 3.12 0 0 1 22 10v9a3 3 0 0 1-3 3h-4.37v-7.15c0-.87-.68-1.55-1.54-1.55h-2.18c-.86 0-1.54.68-1.54 1.55V22H5a3 3 0 0 1-3-3Z" />
          </svg> : <Icon size={23} strokeWidth={2.35} aria-hidden="true" />}
          <span>{title}</span>
        </button>)}
      </nav>
      <div className="header-tools">
        <SoundButton sound={profile.sound} onToggle={onSound} />
        <button className="star-total" aria-label={`${stars} sao, xem thành tích`} title="Sao của bé" onClick={() => navigate("thanh-tich")}>
          <Art name="star" /><span>{stars}</span>
        </button>
        <div ref={menuArea} className="profile-area" onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}>
          <button ref={trigger} className="profile-trigger" aria-expanded={menu} aria-label="Mở menu hồ sơ" onClick={() => setMenu(!menu)}>
            <AvatarPicture avatar={profile.avatar} /><ChevronDown size={19} strokeWidth={2.8} />
          </button>
          {menu && <div className="profile-menu">
            <div className="profile-summary"><AvatarPicture avatar={profile.avatar} />
              <div><strong>Bé {profile.name}</strong><p>{ages[profile.age]}</p></div>
            </div>
            <button onClick={() => { setMenu(false); onEdit(); }}><Pencil size={19} /> Hồ sơ của bé <ChevronRight size={18} /></button>
            <button onClick={() => { setMenu(false); navigate("lo-trinh"); }}><Route size={19} /> Lộ trình của bé <ChevronRight size={18} /></button>
            {hasExport && <button onClick={() => { setMenu(false); setDownload(true); }}><Download size={19} /> Tải mã VS Code <ChevronRight size={18} /></button>}
            <button onClick={() => { setMenu(false); navigate("phu-huynh"); }}><ChartNoAxesColumn size={20} /> Góc phụ huynh <ChevronRight size={18} /></button>
          </div>}
        </div>
      </div>
    </div>
    {hasExport && download && <SourceDownload close={() => { setDownload(false); trigger.current?.focus(); }} />}
  </header>;
}

export function Footer({ navigate }: { navigate: Navigate }) {
  return <footer className="site-footer page-wrap">
    <span>Toán Vui</span>
    <button onClick={() => navigate("phu-huynh")}><UsersRound size={19} /> Góc phụ huynh <ChevronRight size={17} /></button>
  </footer>;
}
