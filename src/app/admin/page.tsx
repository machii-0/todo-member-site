import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import UserList from "@/components/admin/UserList";

export default async function AdminPage() {
  // ログイン状態を確認
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // DBからユーザーの権限を確認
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

  // 管理者以外はTODO管理画面へ戻す
  if (!user.admin) {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-screen-xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              管理画面
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              管理者：{user.name}
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            TODO管理に戻る
          </Link>
        </header>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <UserList />
        </section>
      </div>
    </main>
  );
}