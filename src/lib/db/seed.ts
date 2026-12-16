
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, todoLists, todos } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";

// TODO初期データの型
type SeedTodo = {
  title: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
  dueDate?: string | null;
  showTime?: boolean;
};

async function seed() {
  try {
    console.log("初期データの登録を開始します。");

    // 初期ユーザーを確認
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.name, "user"))
      .limit(1);

    if (existingUser.length > 0) {
      console.log("初期ユーザーはすでに存在します。");
      return;
    }

    // 初期ユーザー登録
    const passwordHash = await hashPassword("password");

    const [user] = await db
      .insert(users)
      .values({
        name: "user",
        passwordHash,
      })
      .returning({ id: users.id });

    // TODOリスト登録
    const listData: {
        name: string;
        sortOrder: number;
        todos: SeedTodo[];
        }[] = [
      {
        name: "TODOリスト作成(要件定義書)",
        sortOrder: 0,
        todos: [
          { title: "ER図", priority: "low" as const, completed: false },
          { title: "ユースケース図", priority: "low" as const, completed: false },
          { title: "要件定義", priority: "high" as const, completed: true },
          { title: "機能要件", priority: "high" as const, completed: true },
          { title: "DB設計", priority: "high" as const, completed: true },
          { title: "工数・工期算出", priority: "high" as const, completed: true },
        ],
      },
      {
        name: "TODOリスト作成(実装)",
        sortOrder: 1,
        todos: [
          { title: "管理画面作成", priority: "medium" as const, completed: false },
          { title: "環境構築", priority: "high" as const, completed: true },
          { title: "TODOリスト画面", priority: "high" as const, completed: true },
          { title: "ログイン機能", priority: "high" as const, completed: true },
        ],
      },
      {
        name: "就職活動",
        sortOrder: 2,
        todos: [
          {
            title: "ナビゲーションブック",
            priority: "high" as const,
            completed: false,
            dueDate: "2026-12-14T15:00",
            showTime: true,
          },
          {
            title: "履歴書",
            priority: "medium" as const,
            completed: false,
            dueDate: "2026-12-21T00:00",
            showTime: false,
          },
          {
            title: "スキルシート",
            priority: "medium" as const,
            completed: false,
            dueDate: "2026-12-21T15:00",
            showTime: true,
          },
        ],
      },
    ];

    for (const listDataItem of listData) {
      const [list] = await db
        .insert(todoLists)
        .values({
          userId: user.id,
          name: listDataItem.name,
          sortOrder: listDataItem.sortOrder,
        })
        .returning({ id: todoLists.id });

      await db.insert(todos).values(
        listDataItem.todos.map((todo) => ({
          userId: user.id,
          listId: list.id,
          title: todo.title,
          priority: todo.priority,
          completed: todo.completed,
          dueDate: todo.dueDate ?? null,
          showTime: todo.showTime ?? false,
        }))
      );
    }

    console.log("初期データの登録が完了しました。");
    console.log("ユーザー名: user");
    console.log("パスワード: password");
  } catch (error) {
    console.error("初期データの登録に失敗しました。", error);
    throw error;
  } finally {
    await db.$client.end();
  }
}

seed().catch(() => {
  process.exitCode = 1;
});
