
import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth/session";

export async function POST() {
  try {
    // セッション情報とCookieを削除
    await deleteSession();

    return NextResponse.json({
      success: true,
      message: "ログアウトしました。",
    });
  } catch (error) {
    console.error("ログアウトエラー:", error);

    return NextResponse.json(
      {
        success: false,
        message: "ログアウトに失敗しました。",
      },
      { status: 500 }
    );
  }
}
