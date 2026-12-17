
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  setSessionCookie,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { name, password } = body;

    // 入力チェック
    if (
      typeof name !== "string" ||
      typeof password !== "string" ||
      name.trim().length === 0 ||
      password.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "ユーザー名とパスワードを入力してください。",
        },
        { status: 400 }
      );
    }

    const normalizedName = name.trim();

    // ユーザー名で検索
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.name, normalizedName))
      .limit(1);

    // ユーザーが存在しない場合
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "ユーザー名またはパスワードが正しくありません。",
        },
        { status: 401 }
      );
    }

    // パスワード照合
    const isValidPassword = await verifyPassword(
      password,
      user.passwordHash
    );

    if (!isValidPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "ユーザー名またはパスワードが正しくありません。",
        },
        { status: 401 }
      );
    }

    // セッション作成
    const sessionId = await createSession(user.id);

    // Cookie設定
    await setSessionCookie(sessionId);

    return NextResponse.json({
      success: true,
      message: "ログインしました。",
      user: {
        id: user.id,
        name: user.name,
        admin: user.admin,
      },
    });
  } catch (error) {
    console.error("ログインエラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "ログインに失敗しました。",
      },
      { status: 500 }
    );
  }
}
