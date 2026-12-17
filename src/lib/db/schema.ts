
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
  name: varchar("name", { length: 100 }).notNull().unique(),
  //email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  // 管理者権限
  admin: boolean("admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// TODOリストテーブル
export const todoLists = pgTable("todo_lists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),//リストの表示順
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
  completed: boolean("completed").default(false).notNull(),//ToDoの状態(完了)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  dueDate: timestamp("due_date", { mode: "string" }),// 期限
  showTime: boolean("show_time").default(false).notNull(),// 時刻の表示
  priority: todoPriorityEnum("priority").default("medium").notNull(),// 優先度
});
