
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { todoLists } from "@/lib/db/schema";

// TODOリスト一覧を取得
export async function GET() {
  try {
    // 仮のユーザーID
    // 認証機能を実装したらログインユーザーのIDに変更する
    const userId = 1;

    const lists = await db
      .select()
      .from(todoLists)
      .where(eq(todoLists.userId, userId));

    return NextResponse.json({
      success: true,
      lists,
    });
  } catch (error) {
    console.error("TODOリスト取得エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOリストの取得に失敗しました" },
      { status: 500 }
    );
  }
}

// TODOリストを新規作成
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json(
        { success: false, message: "リスト名を入力してください" },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { success: false, message: "リスト名は100文字以内で入力してください" },
        { status: 400 }
      );
    }

    // 仮のユーザーID
    const userId = 1;

    const [newList] = await db
      .insert(todoLists)
      .values({
        userId,
        name,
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
      { success: false, message: "TODOリストの作成に失敗しました" },
      { status: 500 }
    );
  }
}
