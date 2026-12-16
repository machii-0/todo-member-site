
import { getSession } from "@/lib/auth/session";

/**
 * ログイン中のユーザーIDを取得する
 * 未ログインの場合は null を返す
 */
export async function getCurrentUserId(): Promise<number | null> {
  const session = await getSession();

  if (!session) {
    return null;
  }

  return session.userId;
}
