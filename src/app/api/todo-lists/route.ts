
import { NextResponse } from "next/server";
import { eq, asc, desc } from "drizzle-orm";

import { db } from "@/lib/db";
import { todoLists } from "@/lib/db/schema";
import { getCurrentUserId } from "@/lib/auth/current-user";

// TODOリスト一覧を取得
export async function GET() {
  try {
    // ログインユーザーを取得
    const userId = await getCurrentUserId();

    if (userId === null) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    // ログインユーザー自身のリストだけ取得
    const lists = await db
      .select()
      .from(todoLists)
      .where(eq(todoLists.userId, userId))
      .orderBy(asc(todoLists.sortOrder), asc(todoLists.id));

    return NextResponse.json({
      success: true,
      lists,
    });
  } catch (error) {
    console.error("TODOリスト取得エラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "TODOリストの取得に失敗しました。",
      },
      { status: 500 }
    );
  }
}

// TODOリストを新規作成
export async function POST(request: Request) {
  try {
    // ログインユーザーを取得
    const userId = await getCurrentUserId();

    if (userId === null) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "リスト名を入力してください。",
        },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "リスト名は100文字以内で入力してください。",
        },
        { status: 400 }
      );
    }

    // 現在のリストの最大並び順を取得
    const [lastList] = await db
      .select({
        sortOrder: todoLists.sortOrder,
      })
      .from(todoLists)
      .where(eq(todoLists.userId, userId))
      .orderBy(desc(todoLists.sortOrder))
      .limit(1);

    const nextSortOrder = (lastList?.sortOrder ?? -1) + 1;

    // ログインユーザーのリストとして登録
    const [newList] = await db
      .insert(todoLists)
      .values({
        userId,
        name,
        sortOrder: nextSortOrder,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        list: newList,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("TODOリスト作成エラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "TODOリストの作成に失敗しました。",
      },
      { status: 500 }
    );
  }
}
