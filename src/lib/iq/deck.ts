import { iqLength, type IQActivity } from "./catalog";
import { arithmetic } from "./arithmetic";
import { dataExercise } from "./data";
import { spatialExercise } from "./space";
import type { Exercise } from "../exercise";

// Keep the question difficulty progression and identities stable on retries.
export function iqDeck(activity: IQActivity): Exercise[] {
  return Array.from({ length: iqLength }, (_, i) => {
    const seed = activity.chapter * 79 + activity.part * 53 + i * 197;
    const task = arithmetic(activity, i, seed) ?? dataExercise(activity, i, seed) ?? spatialExercise(activity, i, seed);
    if (!task) throw new Error(`Missing IQ1 activity: ${activity.id}`);
    return task;
  });
}
