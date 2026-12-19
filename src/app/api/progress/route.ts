import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { currentLearner, LEARNER_COOKIE, uuidPattern } from "@/db/learning";
import { learners, attempts } from "@/db/schema";
import { isWorkshop } from "@/lib/methods";
import { findActivity, isProfile, roundCount, type Age, type Attempt } from "@/lib/learning";

function validIndices(value: unknown, length: number): value is number[] {
  return Array.isArray(value) && value.length <= length && new Set(value).size === value.length &&
    value.every((n) => Number.isInteger(n) && n >= 0 && n < length);
}

function validAttempt(value: unknown, age: Age): value is Attempt {
  if (!value || typeof value !== "object") return false;
  const a = value as Attempt;
  const activity = findActivity(age, a.activity);
  if ((!activity && !isWorkshop(a.activity)) || typeof a.id !== "string" || !uuidPattern.test(a.id) || a.age !== age) return false;
  const total = roundCount(a.activity, age);
  if (!Number.isInteger(a.firstTry) || a.firstTry < 0 || a.firstTry > total || a.total !== total) return false;
  if (a.variant !== undefined && (!Number.isInteger(a.variant) || a.variant < 0 || a.variant > 10000000)) return false;
  if (!activity) return validIndices(a.missed, total) && a.missed.length === total - a.firstTry;
  // Older clients have no record of individual missed questions.
  return a.missed === undefined ? activity.kind === "lesson" || activity.kind === "game" :
    validIndices(a.missed, total) && a.missed.length === (activity.kind === "game" ? 0 : total - a.firstTry);
}

export async function POST(request: NextRequest) {
  const invalid = () => NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      request.headers.get("sec-fetch-site") === "cross-site") return invalid();
  const body = await request.json().catch(() => null);
  if (!isProfile(body?.profile)) return invalid();
  const { name, avatar, age, sound } = body.profile;
  const profile = { name, avatar, age, sound };
  const { attempt, review } = body;
  if (attempt !== undefined && !validAttempt(attempt, age)) return invalid();
  const learner = await currentLearner();
  if (review !== undefined) {
    if (attempt || !learner || typeof review?.id !== "string" || !uuidPattern.test(review.id) ||
        !validIndices(review.corrected, 15)) return invalid();
    const owned = and(eq(attempts.learnerId, learner.id), eq(attempts.id, review.id), eq(attempts.age, age));
    const updated = await db.transaction(async (tx) => {
      const [original] = await tx.select({ missed: attempts.missed, activity: attempts.activity }).from(attempts).where(owned).for("update");
      if (!original || isWorkshop(original.activity)) return false;
      // Removing only mastered questions makes repeated and concurrent reviews idempotent.
      const missed = original.missed.filter((index) => !review.corrected.includes(index));
      await tx.update(attempts).set({ missed }).where(owned);
      return true;
    });
    return updated ? NextResponse.json({ ok: true }) : invalid();
  }

  const id = await db.transaction(async (tx) => {
    const [saved] = learner
      ? await tx.update(learners).set(profile).where(eq(learners.id, learner.id)).returning({ id: learners.id })
      : await tx.insert(learners).values(profile).returning({ id: learners.id });
    if (attempt) {
      await tx.insert(attempts).values({
        id: attempt.id, learnerId: saved.id, activity: attempt.activity, age,
        firstTry: attempt.firstTry, total: roundCount(attempt.activity, age),
        variant: attempt.variant ?? 0, missed: attempt.missed ?? [],
      }).onConflictDoNothing();
    }
    return saved.id;
  });
  const response = NextResponse.json({ ok: true });
  const https = request.headers.get("x-forwarded-proto") === "https" || request.nextUrl.protocol === "https:";
  response.cookies.set(LEARNER_COOKIE, id, {
    httpOnly: true, path: "/", sameSite: https ? "none" : "lax", secure: https, partitioned: https,
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
