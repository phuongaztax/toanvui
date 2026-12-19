import { boolean, index, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const learners = pgTable("learners", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().default("An"),
  avatar: text("avatar").notNull().default("boy"),
  age: integer("age").notNull().default(0),
  sound: boolean("sound").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const attempts = pgTable("attempts", {
  learnerId: uuid("learner_id").notNull().references(() => learners.id, { onDelete: "cascade" }),
  id: uuid("id").notNull(),
  activity: text("activity").notNull(),
  age: integer("age").notNull(),
  firstTry: integer("first_try").notNull(),
  total: integer("total").notNull(),
  // A seed + outstanding question positions recreate the exact deck for review.
  variant: integer("variant").notNull().default(0),
  missed: integer("missed").array().notNull().default([]),
  finishedAt: timestamp("finished_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.learnerId, table.id] }),
  index("attempts_history_idx").on(table.learnerId, table.finishedAt),
]);
