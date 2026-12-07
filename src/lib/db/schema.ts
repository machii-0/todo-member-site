
import {
  pgTable,
  serial,
  varchar,
  integer,
  boolean,
  timestamp,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";

// 会員テーブル
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// TODOリストテーブル
export const todoLists = pgTable("todo_lists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// TODOの優先度
export const todoPriorityEnum = pgEnum(
  "todo_priority",
  ["high", "medium", "low"]
);

// TODOテーブル
export const todos = pgTable("todos", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  listId: integer("list_id")
    .references(() => todoLists.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  completed: boolean("completed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  // 期限
  dueDate: timestamp("due_date", { mode: "string" }),
  showTime: boolean("show_time").default(false).notNull(),
  // 優先度
  priority: todoPriorityEnum("priority")
    .default("medium")
    .notNull(),
});
