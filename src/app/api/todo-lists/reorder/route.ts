
import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { todoLists } from "@/lib/db/schema";

// TODOリストの並び順を更新
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const listIds: unknown = body.listIds;

    // 入力チェック
    if (
      !Array.isArray(listIds) ||
      !listIds.every(
        (id) => Number.isSafeInteger(id) && id > 0
      ) ||
      new Set(listIds).size !== listIds.length
    ) {
      return NextResponse.json(
        { success: false, message: "リストIDの指定が正しくありません" },
        { status: 400 }
      );
    }

    const userId = 1;

    // ユーザーが所有するリストを取得
    const currentLists = await db
      .select({ id: todoLists.id })
      .from(todoLists)
      .where(eq(todoLists.userId, userId));

    // 送信されたIDが全リストと一致するか確認
    const currentIds = currentLists.map((list) => list.id);

    if (
      currentIds.length !== listIds.length ||
      !currentIds.every((id) => listIds.includes(id))
    ) {
      return NextResponse.json(
        { success: false, message: "リストの指定が正しくありません" },
        { status: 400 }
      );
    }

    // トランザクションで順番を更新
    await db.transaction(async (tx) => {
      for (const [index, id] of listIds.entries()) {
        await tx
          .update(todoLists)
          .set({ sortOrder: index })
          .where(
            and(
              eq(todoLists.id, id),
              eq(todoLists.userId, userId)
            )
          );
      }
    });

    // 更新後のリストを取得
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
    console.error("TODOリスト並び替えエラー:", error);

    return NextResponse.json(
      { success: false, message: "リストの並び替えに失敗しました" },
      { status: 500 }
    );
  }
}
