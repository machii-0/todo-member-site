
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { name, password } = body;

    // 入力チェック
    if (
      typeof name !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "ユーザー名とパスワードを入力してください。",
        },
        { status: 400 }
      );
    }

    const normalizedName = name.trim();

    if (
      normalizedName.length === 0 ||
      normalizedName.length > 100 ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "ユーザー名は1～100文字、パスワードは8文字以上72バイト以内にしてください。",
        },
        { status: 400 }
      );
    }

    // ユーザー名の重複チェック
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.name, normalizedName))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "このユーザー名は既に使用されています。",
        },
        { status: 409 }
      );
    }

    // パスワードをハッシュ化
    const passwordHash = await hashPassword(password);

    // ユーザー登録
    const [newUser] = await db
      .insert(users)
      .values({
        name: normalizedName,
        passwordHash,
        admin: false,
      })
      .returning({
        id: users.id,
        name: users.name,
      });

    return NextResponse.json(
      {
        success: true,
        message: "ユーザー登録が完了しました。",
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("ユーザー登録エラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "ユーザー登録に失敗しました。",
      },
      { status: 500 }
    );
  }
}
