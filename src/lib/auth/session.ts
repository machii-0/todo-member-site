
import { randomBytes, createHash } from "crypto";
import { cookies } from "next/headers";
import { getRedisClient } from "@/lib/redis";

// セッション有効期限（7日間）
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

// Cookie名
const SESSION_COOKIE_NAME = "session_id";

// セッション情報
type Session = {
  userId: number;
};

// セッションIDからRedisのキーを生成
function getSessionKey(sessionId: string): string {
  return `session:${createHash("sha256")
    .update(sessionId)
    .digest("hex")}`;
}

// セッション作成
export async function createSession(userId: number): Promise<string> {
  const redis = await getRedisClient();

  // 推測されにくいセッションIDを生成
  const sessionId = randomBytes(32).toString("hex");

  const session: Session = {
    userId,
  };

  await redis.set(
    getSessionKey(sessionId),
    JSON.stringify(session),
    {
      EX: SESSION_MAX_AGE,
    }
  );

  return sessionId;
}

// セッション取得
export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId || !/^[a-f0-9]{64}$/.test(sessionId)) {
    return null;
  }

  const redis = await getRedisClient();

  const sessionData = await redis.get(getSessionKey(sessionId));

  if (!sessionData) {
    return null;
  }

  try {
    const session = JSON.parse(sessionData) as Session;

    if (
      !Number.isSafeInteger(session.userId) ||
      session.userId <= 0
    ) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

// Cookie設定
export async function setSessionCookie(sessionId: string): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

// セッション削除
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId && /^[a-f0-9]{64}$/.test(sessionId)) {
    const redis = await getRedisClient();

    await redis.del(getSessionKey(sessionId));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}
