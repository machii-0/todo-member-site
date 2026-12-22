
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    // パスワード確認
    if (password !== confirmPassword) {
      setError("パスワードが一致しません。");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "登録に失敗しました。");
        return;
      }

      // 登録成功後、ログイン画面へ移動
      router.push("/login");
    } catch {
      setError("通信エラーが発生しました。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow">
        <h1 className="mb-6 text-center text-2xl font-bold">
          新規ユーザー登録
        </h1>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="mb-1 block text-sm font-medium">
              ユーザー名
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              autoComplete="username"
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="ユーザー名を入力"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              パスワード
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={255}
              required
              autoComplete="new-password"
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="8文字以上"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              パスワード（確認用）
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              maxLength={255}
              required
              autoComplete="new-password"
              className="w-full rounded border border-gray-300 px-3 py-2"
              placeholder="もう一度入力"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "登録中..." : "登録する"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          すでにアカウントをお持ちですか？
          <Link
            href="/login"
            className="ml-1 text-blue-600 hover:underline"
          >
            ログイン
          </Link>
        </p>
      </div>
    </main>
  );
}
