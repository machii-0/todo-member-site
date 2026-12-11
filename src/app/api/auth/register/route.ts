
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { name, email, password } = body;

    // 入力チェック
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "すべての項目を入力してください。" },
        { status: 400 }
      );
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "入力内容が正しくありません。" },
        { status: 400 }
      );
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedName.length === 0 ||
      normalizedName.length > 100 ||
      normalizedEmail.length === 0 ||
      normalizedEmail.length > 255 ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "入力内容を確認してください。パスワードは8文字以上72バイト以内にしてください。",
        },
        { status: 400 }
      );
    }

    // メールアドレスの形式チェック
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: "メールアドレスの形式が正しくありません。" },
        { status: 400 }
      );
    }

    // メールアドレスの重複チェック
    const existingUser = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { success: false, message: "このメールアドレスは既に登録されています。" },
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
        email: normalizedEmail,
        passwordHash,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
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
      { success: false, message: "ユーザー登録に失敗しました。" },
      { status: 500 }
    );
  }
}
