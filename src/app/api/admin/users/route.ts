import { NextResponse } from "next/server";
import { eq, asc } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getSession } from "@/lib/auth/session";

// GET：ユーザー一覧取得
export async function GET() {
  try {
    // ログイン状態を確認
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "ログインしてください。",
        },
        { status: 401 }
      );
    }

    // DBから管理者権限を確認
    const [currentUser] = await db
      .select({
        admin: users.admin,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "ユーザーが見つかりません。",
        },
        { status: 401 }
      );
    }

    if (!currentUser.admin) {
      return NextResponse.json(
        {
          success: false,
          message: "管理者権限が必要です。",
        },
        { status: 403 }
      );
    }

    // ユーザー一覧を取得
    const userList = await db
      .select({
        id: users.id,
        name: users.name,
        admin: users.admin,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(asc(users.id));

    return NextResponse.json({
      success: true,
      users: userList,
    });
  } catch (error) {
    console.error("ユーザー一覧取得エラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "ユーザー一覧の取得に失敗しました。",
      },
      { status: 500 }
    );
  }
}