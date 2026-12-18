
import { NextRequest, NextResponse } from "next/server";
import { and, count, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// ユーザー情報を編集
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // ログイン確認
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    // 管理者権限確認
    const [currentUser] = await db
      .select({ admin: users.admin })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!currentUser?.admin) {
      return NextResponse.json(
        { success: false, message: "管理者権限が必要です。" },
        { status: 403 }
      );
    }

    // ユーザーID確認
    const { id } = await params;
    const targetId = Number(id);

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json(
        { success: false, message: "ユーザーIDが不正です。" },
        { status: 400 }
      );
    }

    // リクエスト内容取得
    const body = await request.json();
    const updateData: Partial<{
      name: string;
      admin: boolean;
    }> = {};

    // ユーザー名の変更
    if (body.name !== undefined) {
      if (typeof body.name !== "string") {
        return NextResponse.json(
          { success: false, message: "ユーザー名が不正です。" },
          { status: 400 }
        );
      }

      const name = body.name.trim();

      if (name.length === 0 || name.length > 100) {
        return NextResponse.json(
          {
            success: false,
            message: "ユーザー名は1〜100文字で入力してください。",
          },
          { status: 400 }
        );
      }

      // ユーザー名の重複確認
      const [existingUser] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.name, name), ne(users.id, targetId)))
        .limit(1);

      if (existingUser) {
        return NextResponse.json(
          { success: false, message: "このユーザー名は既に使用されています。" },
          { status: 409 }
        );
      }

      updateData.name = name;
    }

    // 管理者権限の変更
    if (body.admin !== undefined) {
      if (typeof body.admin !== "boolean") {
        return NextResponse.json(
          { success: false, message: "権限の指定が不正です。" },
          { status: 400 }
        );
      }

      // 自分自身の管理者権限は解除できない
      if (targetId === session.userId && body.admin === false) {
        return NextResponse.json(
          {
            success: false,
            message: "自分自身の管理者権限は解除できません。",
          },
          { status: 400 }
        );
      }

      updateData.admin = body.admin;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, message: "変更内容がありません。" },
        { status: 400 }
      );
    }

    // 更新
    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, targetId))
      .returning({
        id: users.id,
        name: users.name,
        admin: users.admin,
        createdAt: users.createdAt,
      });

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "ユーザーが見つかりません。" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "ユーザー情報を更新しました。",
      user: updatedUser,
    });
  } catch (error) {
    console.error("ユーザー更新エラー:", error);

    return NextResponse.json(
      { success: false, message: "ユーザー情報の更新に失敗しました。" },
      { status: 500 }
    );
  }
}


// ユーザー削除
export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    // ログイン確認
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "ログインしてください。" },
        { status: 401 }
      );
    }

    // 管理者権限確認
    const [currentUser] = await db
      .select({ admin: users.admin })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (!currentUser?.admin) {
      return NextResponse.json(
        { success: false, message: "管理者権限が必要です。" },
        { status: 403 }
      );
    }

    // ユーザーID確認
    const { id } = await params;
    const targetId = Number(id);

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json(
        { success: false, message: "ユーザーIDが不正です。" },
        { status: 400 }
      );
    }

    // 自分自身は削除できない
    if (targetId === session.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "自分自身は削除できません。",
        },
        { status: 400 }
      );
    }

    // 削除対象のユーザーを確認
    const [targetUser] = await db
      .select({
        id: users.id,
        admin: users.admin,
      })
      .from(users)
      .where(eq(users.id, targetId))
      .limit(1);

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "ユーザーが見つかりません。" },
        { status: 404 }
      );
    }

    // 最後の管理者は削除できない
    if (targetUser.admin) {
      const [adminCount] = await db
        .select({ value: count() })
        .from(users)
        .where(eq(users.admin, true));

      if (Number(adminCount.value) <= 1) {
        return NextResponse.json(
          {
            success: false,
            message: "最後の管理者は削除できません。",
          },
          { status: 400 }
        );
      }
    }

    // ユーザー削除
    await db
      .delete(users)
      .where(eq(users.id, targetId));

    return NextResponse.json({
      success: true,
      message: "ユーザーを削除しました。",
    });
  } catch (error) {
    console.error("ユーザー削除エラー:", error);

    return NextResponse.json(
      { success: false, message: "ユーザーの削除に失敗しました。" },
      { status: 500 }
    );
  }
}

