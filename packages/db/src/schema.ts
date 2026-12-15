import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

// ---------- Enums ----------
export const workType = pgEnum("work_type", ["paper", "article"]);
export const readStatus = pgEnum("read_status", ["want_to_read", "reading", "read"]);

// ---------- Shared column helpers ----------
const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ---------- users ----------
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  displayName: text("display_name"),
  bio: text("bio"),
  passwordHash: text("password_hash").notNull(),
  ...timestamps,
});

// ---------- sessions ----------
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    ip: text("ip"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

// ---------- works (the shared catalog) ----------
export const works = pgTable(
  "works",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: workType("type").notNull(),
    title: text("title").notNull(),
    authors: text("authors")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    abstract: text("abstract"),
    url: text("url").unique(),
    doi: text("doi").unique(),
    arxivId: text("arxiv_id").unique(),
    source: text("source"),
    publishedAt: date("published_at", { mode: "string" }),
    ...timestamps,
  },
  (t) => [
    check(
      "works_has_identifier",
      sql`${t.doi} IS NOT NULL OR ${t.arxivId} IS NOT NULL OR ${t.url} IS NOT NULL`,
    ),
  ],
);

// ---------- reads (one user's relationship to one work) ----------
export const reads = pgTable(
  "reads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    workId: uuid("work_id")
      .notNull()
      .references(() => works.id, { onDelete: "restrict" }),
    status: readStatus("status").notNull().default("want_to_read"),
    rating: smallint("rating"),
    review: text("review"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    unique("reads_user_work_unique").on(t.userId, t.workId),
    index("reads_user_status_idx").on(t.userId, t.status),
    index("reads_work_idx").on(t.workId),
    check("reads_rating_range", sql`${t.rating} IS NULL OR ${t.rating} BETWEEN 1 AND 5`),
    check(
      "reads_dates_order",
      sql`${t.startedAt} IS NULL OR ${t.finishedAt} IS NULL OR ${t.finishedAt} >= ${t.startedAt}`,
    ),
  ],
);

// ---------- Inferred TypeScript types ----------
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Work = typeof works.$inferSelect;
export type NewWork = typeof works.$inferInsert;
export type Read = typeof reads.$inferSelect;
export type NewRead = typeof reads.$inferInsert;
