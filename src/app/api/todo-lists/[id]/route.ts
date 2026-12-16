
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { todoLists } from "@/lib/db/schema";
import { getCurrentUserId } from "@/lib/auth/current-user";

// TODOリスト名更新 API
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const listId = Number(id);

    if (!Number.isInteger(listId) || listId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なリストIDです。" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name || name.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "リスト名は1文字以上100文字以内で入力してください。",
        },
        { status: 400 }
      );
    }

    const result = await db
      .update(todoLists)
      .set({ name })
      .where(
        and(
          eq(todoLists.id, listId),
          eq(todoLists.userId, userId)
        )
      )
      .returning();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, message: "TODOリストが見つかりません。" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "TODOリスト名を更新しました。",
      list: result[0],
    });
  } catch (error) {
    console.error("TODOリスト名更新エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOリスト名の更新に失敗しました。" },
      { status: 500 }
    );
  }
}

// TODOリスト削除 API
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const listId = Number(id);

    if (!Number.isInteger(listId) || listId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なリストIDです。" },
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
        { success: false, message: "TODOリストが見つかりません。" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "TODOリストを削除しました。",
    });
  } catch (error) {
    console.error("TODOリスト削除エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOリストの削除に失敗しました。" },
      { status: 500 }
    );
  }
}
