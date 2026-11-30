
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { todos, todoLists } from "@/lib/db/schema";

// 現在は動作確認用のユーザーID
// ログイン機能実装後はセッションから取得する
const userId = 1;

// TODO編集 API
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const todoId = Number(id);

    if (!Number.isInteger(todoId) || todoId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なTODO IDです" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { title, completed, listId } = body;

    const updateData: {
      title?: string;
      completed?: boolean;
      listId?: number;
    } = {};

    // タイトルの更新
    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length === 0 ||
        title.trim().length > 255
      ) {
        return NextResponse.json(
          { success: false, message: "タイトルは1〜255文字で入力してください" },
          { status: 400 },
        );
      }

      updateData.title = title.trim();
    }

    // 完了状態の更新
    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return NextResponse.json(
          { success: false, message: "completedはbooleanで指定してください" },
          { status: 400 },
        );
      }

      updateData.completed = completed;
    }

    // 所属リストの変更
    if (listId !== undefined) {
      if (!Number.isInteger(listId) || listId <= 0) {
        return NextResponse.json(
          { success: false, message: "リストIDが不正です" },
          { status: 400 },
        );
      }

      // 変更先リストがユーザーの所有物か確認
      const [list] = await db
        .select()
        .from(todoLists)
        .where(
          and(
            eq(todoLists.id, listId),
            eq(todoLists.userId, userId),
          ),
        );

      if (!list) {
        return NextResponse.json(
          { success: false, message: "変更先のTODOリストが見つかりません" },
          { status: 404 },
        );
      }

      updateData.listId = listId;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "更新内容がありません" },
        { status: 400 },
      );
    }

    const result = await db
      .update(todos)
      .set(updateData)
      .where(
        and(
          eq(todos.id, todoId),
          eq(todos.userId, userId),
        ),
      )
      .returning();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, message: "TODOが見つかりません" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "TODOを更新しました",
      todo: result[0],
    });
  } catch (error) {
    console.error("TODO更新エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOの更新に失敗しました" },
      { status: 500 },
    );
  }
}

// TODO削除 API
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const todoId = Number(id);

    if (!Number.isInteger(todoId) || todoId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なTODO IDです" },
        { status: 400 },
      );
    }

    const result = await db
      .delete(todos)
      .where(
        and(
          eq(todos.id, todoId),
          eq(todos.userId, userId),
        ),
      )
      .returning();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, message: "TODOが見つかりません" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "TODOを削除しました",
      todo: result[0],
    });
  } catch (error) {
    console.error("TODO削除エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOの削除に失敗しました" },
      { status: 500 },
    );
  }
}
