
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { todos, todoLists } from "@/lib/db/schema";
import { and, eq, desc } from "drizzle-orm";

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
      .orderBy(desc(todos.createdAt));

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

    // タイトルの入力チェック
    if (
      typeof body.title !== "string" ||
      body.title.trim().length === 0 ||
      body.title.trim().length > 255
    ) {
      return NextResponse.json(
        { success: false, message: "TODOのタイトルが不正です" },
        { status: 400 },
      );
    }

    // listIdの入力チェック
    if (
      !Number.isInteger(body.listId) ||
      body.listId <= 0
    ) {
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
          eq(todoLists.id, body.listId),
          eq(todoLists.userId, userId),
        ),
      );

    if (!list) {
      return NextResponse.json(
        { success: false, message: "TODOリストが見つかりません" },
        { status: 404 },
      );
    }

    // TODOを登録
    const result = await db
      .insert(todos)
      .values({
        userId,
        listId: body.listId,
        title: body.title.trim(),
        completed: false,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        todo: result[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("TODO登録エラー:", error);

    return NextResponse.json(
      { success: false, message: "TODOの登録に失敗しました" },
      { status: 500 },
    );
  }
}
