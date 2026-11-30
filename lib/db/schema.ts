import { sql } from "drizzle-orm";
import { check, index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * `contact_messages` — the only stateful table in v1 (§4.4). Future tables
 * (`post_views`, `newsletter_subscribers`, `ai_chat_logs`) are deliberately not
 * created until the features that need them exist.
 */
export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    projectType: text("project_type").notNull(),
    budgetRange: text("budget_range"),
    message: text("message").notNull(),
    /** Salted hash of the client IP — never the raw address. */
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    status: text("status").notNull().default("new"),
  },
  (table) => [
    index("contact_messages_created_at_idx").on(table.createdAt.desc()),
    index("contact_messages_status_idx").on(table.status),
    check("contact_messages_name_len", sql`char_length(${table.name}) between 1 and 120`),
    check("contact_messages_message_len", sql`char_length(${table.message}) between 10 and 4000`),
  ],
);

export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;
