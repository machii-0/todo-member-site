import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import TodoBoard from "@/components/todo/TodoBoard";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export default async function Home() {
  // ログイン状態を確認
  const session = await getSession();

  // 未ログインならログイン画面へ移動
  if (!session) {
    redirect("/login");
  }

  // ログイン中のユーザー情報を取得
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      admin: users.admin,
    })
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  // ユーザーが存在しない場合
  if (!user) {
    redirect("/login");
  }

  return <TodoBoard isAdmin={user.admin} userName={user.name} />;
}