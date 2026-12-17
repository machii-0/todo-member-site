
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

        // 一般会員を確認
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.name, "user"))
      .limit(1);

    let userId: number;
    let isNewUser = false;

    if (existingUser.length > 0) {
      userId = existingUser[0].id;
      console.log("初期ユーザーはすでに存在します。");
    } else {
      const passwordHash = await hashPassword("password");

      const [user] = await db
        .insert(users)
        .values({
          name: "user",
          passwordHash,
          admin: false,
        })
        .returning({ id: users.id });

      userId = user.id;
      isNewUser = true;
    }

    // 管理者アカウントの設定を確認
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminUsername || !adminPassword) {
      throw new Error("管理者アカウントの環境変数が設定されていません。");
    }

    if (adminUsername === "user") {
      throw new Error("管理者のユーザー名に user は指定できません。");
    }

    if (adminPassword.length < 12) {
      throw new Error("管理者パスワードは12文字以上にしてください。");
    }

    const existingAdmin = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.name, adminUsername))
      .limit(1);

    if (existingAdmin.length === 0) {
      const adminPasswordHash = await hashPassword(adminPassword);

      await db.insert(users).values({
        name: adminUsername,
        passwordHash: adminPasswordHash,
        admin: true,
      });

      console.log("管理者アカウントを作成しました。");
      console.log(`管理者ユーザー名: ${adminUsername}`);
    } else {
      console.log("管理者アカウントはすでに存在します。");
    }

    // 一般会員が既存の場合、TODO初期データは登録しない
    if (!isNewUser) {
      console.log("初期ユーザーが存在するため、TODO初期データはスキップします。");
      return;
    }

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
          userId,
          name: listDataItem.name,
          sortOrder: listDataItem.sortOrder,
        })
        .returning({ id: todoLists.id });

      await db.insert(todos).values(
        listDataItem.todos.map((todo) => ({
          userId,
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
