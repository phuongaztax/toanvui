import { existsSync } from "node:fs";
import { join } from "node:path";
import { MathApp } from "@/components/math-app";
import { loadLearning } from "@/db/learning";
import "./explore.css";
import "./account.css";
import "./session.css";
import "./practice.css";
import "./methods.css";
import "./instruments.css";
import "./worksheets.css";
import "./iq.css";
import "./iq-figures.css";
import "./iq-print.css";
import "./source-download.css";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { profile, history } = await loadLearning();
  const hasExport = existsSync(join(process.cwd(), "public", "exports"));
  return <MathApp initialProfile={profile} initialHistory={history} hasExport={hasExport} />;
}
