
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AddTodoListHandler } from "@/types/todo";

type Props = {
  isAdmin: boolean;
  userName: string;
  logoutLoading: boolean;
  onLogout: () => void;
  onAddList: AddTodoListHandler;
};

export default function TodoHeader({
  isAdmin,
  userName,
  logoutLoading,
  onLogout,
  onAddList,
}: Props) {
  const [listName, setListName] = useState("");

  const router = useRouter();

  // TODOリストを作成
  async function handleAddList(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      await onAddList(listName);
      setListName("");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "リスト作成に失敗しました"
      );
    }
  }

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          TODO管理
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          リストごとにTODOを管理できます
        </p>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>ログイン中：</span>
          <span className="font-bold text-gray-800">
            {userName}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form onSubmit={handleAddList} className="flex gap-2">
          <input
            type="text"
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="新しいリスト名"
            maxLength={100}
            className="min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={!listName.trim()}
            className="shrink-0 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            リスト追加
          </button>
        </form>

        {isAdmin && (
        <button
            type="button"
            onClick={() => router.push("/admin")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
            管理画面
        </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          disabled={logoutLoading}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {logoutLoading ? "ログアウト中..." : "ログアウト"}
        </button>
      </div>
    </div>
  );
}
