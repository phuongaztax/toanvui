import { execFileSync } from "node:child_process";
import { sql } from "drizzle-orm";
import { db, pool } from "@/db";

async function check() {
  const url = new URL(process.env.DATABASE_URL!);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) &&
    url.pathname === "/toanvui" && !url.search;

  const result = await db.execute<{ ready: boolean; empty: boolean }>(sql`
    SELECT
      (to_regclass('public.learners') IS NOT NULL AND
       to_regclass('public.attempts') IS NOT NULL) AS ready,
      NOT EXISTS (
        SELECT 1 FROM information_schema.tables WHERE table_schema = 'public'
      ) AS empty
  `);
  const state = result.rows[0];
  if (!state.ready) {
    if (!local || !state.empty) {
      console.error("Không tự sửa cơ sở dữ liệu đã có dữ liệu hoặc nằm ngoài máy. Hãy dùng database toanvui trống ở máy này hoặc làm theo README.md.");
      process.exitCode = 1;
      return;
    }
    console.log("Đang tạo bảng cho cơ sở dữ liệu toanvui trống...");
    execFileSync(process.execPath, ["node_modules/drizzle-kit/bin.cjs", "push"], { stdio: "inherit" });
  }
  // Also catch incomplete installations without doing a write or printing any rows.
  await db.execute(sql`SELECT id, name, age, avatar, sound FROM learners LIMIT 0`);
  await db.execute(sql`SELECT id, learner_id, activity, first_try, total, variant, missed, finished_at FROM attempts LIMIT 0`);
  console.log("Toán Vui đã sẵn sàng.");
}

check().catch(() => {
  console.error("Chưa kết nối được hoặc thiếu bảng/cột. Kiểm tra PostgreSQL và DATABASE_URL theo README.md.");
  process.exitCode = 1;
}).finally(() => pool.end());
