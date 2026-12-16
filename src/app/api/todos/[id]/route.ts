
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { todos } from "@/lib/db/schema";
import { getCurrentUserId } from "@/lib/auth/current-user";

// TODO編集 API
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // ログイン中のユーザーIDを取得
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const todoId = Number(id);
    const body = await request.json();

    if (!Number.isInteger(todoId) || todoId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なTODO IDです。" },
        { status: 400 }
      );
    }

    const updateData: {
      title?: string;
      completed?: boolean;
      dueDate?: string | null;
      showTime?: boolean;
      priority?: "high" | "medium" | "low";
    } = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, message: "タイトルが不正です。" },
          { status: 400 }
        );
      }

      updateData.title = body.title.trim();
    }

    if (body.completed !== undefined) {
      if (typeof body.completed !== "boolean") {
        return NextResponse.json(
          { success: false, message: "完了状態が不正です。" },
          { status: 400 }
        );
      }

      updateData.completed = body.completed;
    }

    if (body.dueDate !== undefined) {
      if (body.dueDate === null || body.dueDate === "") {
        updateData.dueDate = null;
      } else if (
        typeof body.dueDate === "string" &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(body.dueDate) &&
        !Number.isNaN(Date.parse(body.dueDate))
      ) {
        updateData.dueDate = body.dueDate;
      } else {
        return NextResponse.json(
          { success: false, message: "期限の日時形式が不正です。" },
          { status: 400 }
        );
      }
    }

    if (body.showTime !== undefined) {
      if (typeof body.showTime !== "boolean") {
        return NextResponse.json(
          { success: false, message: "時刻表示の設定が不正です。" },
          { status: 400 }
        );
      }

      updateData.showTime = body.showTime;
    }

    if (body.priority !== undefined) {
      if (!["high", "medium", "low"].includes(body.priority)) {
        return NextResponse.json(
          { success: false, message: "優先度が不正です。" },
          { status: 400 }
        );
      }

      updateData.priority = body.priority;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "更新する項目がありません。" },
        { status: 400 }
      );
    }

    const [todo] = await db
      .update(todos)
      .set(updateData)
      .where(
        and(
          eq(todos.id, todoId),
          eq(todos.userId, userId)
        )
      )
      .returning();

    if (!todo) {
      return NextResponse.json(
        { success: false, message: "TODOが見つかりません。" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, todo });
  } catch (error) {
    console.error("TODO更新エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOの更新に失敗しました。" },
      { status: 500 }
    );
  }
}

// TODO削除 API
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ログイン中のユーザーIDを取得
    const userId = await getCurrentUserId();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const todoId = Number(id);

    if (!Number.isInteger(todoId) || todoId <= 0) {
      return NextResponse.json(
        { success: false, message: "不正なTODO IDです。" },
        { status: 400 }
      );
    }

    const result = await db
      .delete(todos)
      .where(
        and(
          eq(todos.id, todoId),
          eq(todos.userId, userId)
        )
      )
      .returning();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, message: "TODOが見つかりません。" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "TODOを削除しました。",
      todo: result[0],
    });
  } catch (error) {
    console.error("TODO削除エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOの削除に失敗しました。" },
      { status: 500 }
    );
  }
}
