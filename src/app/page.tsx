
import { redirect } from "next/navigation";
import TodoBoard from "@/components/todo/TodoBoard";
import { getSession } from "@/lib/auth/session";

export default async function Home() {
  // ログイン状態を確認
  const session = await getSession();

  // 未ログインならログイン画面へ移動
  if (!session) {
    redirect("/login");
  }

  return <TodoBoard />;
}
