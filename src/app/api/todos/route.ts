
import { NextResponse } from "next/server";
import { and, eq, desc, asc, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { todos, todoLists } from "@/lib/db/schema";
import { getCurrentUserId } from "@/lib/auth/current-user";

// TODO一覧を取得
export async function GET(request: Request) {
  try {
    // ログインユーザーを取得
    const userId = await getCurrentUserId();

    if (userId === null) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    // URLからlistIdを取得
    const { searchParams } = new URL(request.url);
    const listId = Number(searchParams.get("listId"));

    if (!Number.isInteger(listId) || listId <= 0) {
      return NextResponse.json(
        { success: false, message: "リストIDが不正です。" },
        { status: 400 }
      );
    }

    // 指定されたリストがログインユーザーのものか確認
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
      return NextResponse.json(
        { success: false, message: "TODOリストが見つかりません。" },
        { status: 404 }
      );
    }

    // 指定されたリストのTODOだけ取得
    const result = await db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.userId, userId),
          eq(todos.listId, listId)
        )
      )
      .orderBy(
        // 未完了を先に表示
        sql`CASE
          WHEN ${todos.completed} = false THEN 0
          ELSE 1
        END`,

        // 優先度：高 → 中 → 低
        sql`CASE
          WHEN ${todos.priority} = 'high' THEN 1
          WHEN ${todos.priority} = 'medium' THEN 2
          WHEN ${todos.priority} = 'low' THEN 3
          ELSE 4
        END`,

        // ③ 時刻表示ありを先に表示
        sql`CASE
          WHEN ${todos.showTime} = true THEN 0
          ELSE 1
        END`,

        // 期限が近い順、期限なしは最後
        sql`${todos.dueDate} ASC NULLS LAST`,

        // 作成日時が古い順
        asc(todos.createdAt)
      );

    return NextResponse.json({
      success: true,
      todos: result,
    });
  } catch (error) {
    console.error("TODO取得エラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "TODOの取得に失敗しました。",
      },
      { status: 500 }
    );
  }
}

// TODO新規登録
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
      return NextResponse.json(
        { success: false, message: "タイトルを入力してください。" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(listId) || listId <= 0) {
      return NextResponse.json(
        { success: false, message: "リストIDが不正です。" },
        { status: 400 }
      );
    }

    if (!["high", "medium", "low"].includes(priority)) {
      return NextResponse.json(
        { success: false, message: "優先度が不正です。" },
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
      return NextResponse.json(
        { success: false, message: "期限の日時形式が不正です。" },
        { status: 400 }
      );
    }

    // 指定されたリストがログインユーザーのものか確認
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
      return NextResponse.json(
        { success: false, message: "リストが見つかりません。" },
        { status: 404 }
      );
    }

    // TODOを登録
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

    return NextResponse.json(
      {
        success: true,
        todo,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("TODO追加エラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "TODOの追加に失敗しました。",
      },
      { status: 500 }
    );
  }
}
