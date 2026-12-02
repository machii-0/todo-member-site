
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { todoLists } from "@/lib/db/schema";

// 現在は動作確認用のユーザーID
// ログイン機能実装後はセッションから取得する
const userId = 1;

// TODOリスト削除 API
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const listId = Number(id);

    if (!Number.isInteger(listId) || listId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なリストIDです" },
        { status: 400 }
      );
    }

    const result = await db
      .delete(todoLists)
      .where(
        and(
          eq(todoLists.id, listId),
          eq(todoLists.userId, userId)
        )
      )
      .returning();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, message: "TODOリストが見つかりません" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "TODOリストを削除しました",
    });
  } catch (error) {
    console.error("TODOリスト削除エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOリストの削除に失敗しました" },
      { status: 500 }
    );
  }
}
