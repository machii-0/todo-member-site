
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { todos, todoLists } from "@/lib/db/schema";
import { and, eq, asc, desc, sql } from "drizzle-orm";


// TODO一覧を取得
export async function GET(request: Request) {
  try {
    // 仮のユーザーID
    const userId = 1;

    // URLからlistIdを取得
    const { searchParams } = new URL(request.url);
    const listId = Number(searchParams.get("listId"));

    if (!Number.isInteger(listId) || listId <= 0) {
      return NextResponse.json(
        { success: false, message: "リストIDが不正です" },
        { status: 400 },
      );
    }

    // 指定されたリストがユーザーのものか確認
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
        { success: false, message: "TODOリストが見つかりません" },
        { status: 404 },
      );
    }

    // 指定されたリストのTODOだけ取得
    const result = await db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.userId, userId),
          eq(todos.listId, listId),
        ),
      )
      .orderBy(
        // ① 未完了を上、完了済みを下
        sql`CASE
          WHEN ${todos.completed} = false THEN 0
          ELSE 1
        END`,

        // ② 優先度：高 → 中 → 低
        sql`CASE
          WHEN ${todos.priority} = 'high' THEN 1
          WHEN ${todos.priority} = 'medium' THEN 2
          WHEN ${todos.priority} = 'low' THEN 3
          ELSE 4
        END`,

        // ③ 期限が近い順（NULLは最後）
        sql`${todos.dueDate} ASC NULLS LAST`,

        // ⑤ 作成日が新しい順
        desc(todos.createdAt)
      );

    return NextResponse.json({
      success: true,
      todos: result,
    });
  } catch (error) {
    console.error("TODO取得エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOの取得に失敗しました" },
      { status: 500 },
    );
  }
}

// TODO新規登録
export async function POST(request: Request) {
  try {
    const userId = 1;

    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const listId = Number(body.listId);
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate !== ""
        ? body.dueDate
        : null;
    const showTime =
      typeof body.showTime === "boolean" ? body.showTime : false;

    const priority = body.priority ?? "medium";

    if (!title) {
      return Response.json(
        { success: false, message: "タイトルを入力してください" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(listId) || listId <= 0) {
      return Response.json(
        { success: false, message: "リストIDが不正です" },
        { status: 400 }
      );
    }

    if (!["high", "medium", "low"].includes(priority)) {
      return Response.json(
        { success: false, message: "優先度が不正です" },
        { status: 400 }
      );
    }

    if (
      dueDate !== null &&
      (
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dueDate) ||
        Number.isNaN(Date.parse(dueDate))
      )
    ) {
      return Response.json(
        { success: false, message: "期限の日時形式が不正です" },
        { status: 400 }
      );
    }

    const [list] = await db
      .select()
      .from(todoLists)
      .where(
        and(
          eq(todoLists.id, listId),
          eq(todoLists.userId, userId)
        )
      );

    if (!list) {
      return Response.json(
        { success: false, message: "リストが見つかりません" },
        { status: 404 }
      );
    }

    const [todo] = await db
      .insert(todos)
      .values({
        userId,
        listId,
        title,
        completed: false,
        dueDate,
        showTime,
        priority,
      })
      .returning();

    return Response.json({ success: true, todo });
  } catch (error) {
    console.error("TODO追加エラー:", error);

    return Response.json(
      { success: false, message: "TODOの追加に失敗しました" },
      { status: 500 }
    );
  }
}
