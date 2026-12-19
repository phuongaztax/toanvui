import { cookies } from "next/headers";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { attempts, learners } from "@/db/schema";
import { defaultProfile, isAge, isProfile, type Attempt, type Profile } from "@/lib/learning";

export const LEARNER_COOKIE = "toanvui-learner";
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function currentLearner() {
  const id = (await cookies()).get(LEARNER_COOKIE)?.value;
  if (!id || !uuidPattern.test(id)) return null;
  const [learner] = await db.select().from(learners).where(eq(learners.id, id)).limit(1);
  return learner ?? null;
}

export async function loadLearning(): Promise<{ profile: Profile; history: Attempt[] }> {
  const saved = await currentLearner();
  // Keep existing mascot profiles and history when the avatar changes.
  const learner = saved?.avatar === "fox" ? { ...saved, avatar: "cat" } : saved;
  if (!learner || !isProfile(learner)) return { profile: defaultProfile, history: [] };
  const { name, age, avatar, sound } = learner;
  const rows = await db.select({
    id: attempts.id, activity: attempts.activity, age: attempts.age, firstTry: attempts.firstTry,
    total: attempts.total, finishedAt: attempts.finishedAt, variant: attempts.variant, missed: attempts.missed,
  }).from(attempts).where(eq(attempts.learnerId, learner.id)).orderBy(desc(attempts.finishedAt));
  return {
    profile: { name, age, avatar, sound },
    history: rows.map((row) => ({ ...row, age: isAge(row.age) ? row.age : 0, finishedAt: row.finishedAt.toISOString() })),
  };
}
