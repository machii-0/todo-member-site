
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { todos } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

// TODO一覧を取得
export async function GET() {
  try {
    const result = await db
      .select()
      .from(todos)
      .where(eq(todos.userId, 1))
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


export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      typeof body.title !== "string" ||
      body.title.trim().length === 0 ||
      body.title.length > 255
    ) {
      return NextResponse.json(
        { success: false, message: "TODOのタイトルが不正です" },
        { status: 400 },
      );
    }

    const result = await db
      .insert(todos)
      .values({
        userId: 1,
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
