"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { useRouter } from "next/navigation";

import { useState } from "react";
import type { FormEvent } from "react";
import TodoColumn from "./TodoColumn";
import { useTodoBoard } from "@/hooks/todo/useTodoBoard";

type Props = {
  isAdmin: boolean;
  userName: string;
};

export default function TodoBoard({ isAdmin, userName }: Props) {
  const router = useRouter();
  const [logoutLoading, setLogoutLoading] = useState(false);
  // 新しいTODOリスト名
  const [listName, setListName] = useState("");

  // ログアウト処理
  async function handleLogout() {
    if (logoutLoading) return;

    setLogoutLoading(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "ログアウトに失敗しました。");
      }

      router.push("/login");
      router.refresh();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "ログアウトに失敗しました。"
      );
      setLogoutLoading(false);
    }
  }
  const {
    lists,
    setLists,
    todosByList,
    loading,
    handleAddTodo,
    handleUpdateTodo,
    handleDeleteTodo,
    handleAddList: addList,
    handleUpdateList,
    handleDeleteList: deleteList,
    handleReorderLists,
  } = useTodoBoard();

// TODOリストを作成
  async function handleAddList(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      await addList(listName);
      setListName("");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "リスト作成に失敗しました"
      );
    }
  }

 // TODOリストを削除
  async function handleDeleteList(id: number) {
    const targetList = lists.find((list) => list.id === id);

    if (!targetList) return;

    const confirmed = window.confirm(
      `「${targetList.name}」を削除しますか？\nリスト内のTODOもすべて削除されます。`
    );

    if (!confirmed) return;

    try {
      await deleteList(id);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "リスト削除に失敗しました"
      );
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        読み込み中...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-screen-2xl">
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
          <form
            onSubmit={handleAddList}
            className="flex gap-2"
          >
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
            onClick={handleLogout}
            disabled={logoutLoading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {logoutLoading ? "ログアウト中..." : "ログアウト"}
          </button>
        </div>
      </div>

        {lists.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
            <p className="text-gray-600">
              TODOリストがありません。
            </p>
            <p className="mt-2 text-sm text-gray-400">
              上の入力欄から最初のリストを作成してください。
            </p>
          </div>
        ) : (
          <DragDropProvider onDragEnd={handleReorderLists}>
            <div className="grid grid-cols-1 gap-4 pb-6 sm:grid-cols-2 xl:grid-cols-3">
              {lists.map((list, index) => (
                <TodoColumn
                  key={list.id}
                  list={list}
                  index={index}
                  todos={todosByList[list.id] ?? []}
                  onAddTodo={handleAddTodo}
                  onUpdateTodo={handleUpdateTodo}
                  onUpdateList={handleUpdateList}
                  onDeleteTodo={handleDeleteTodo}
                  onDeleteList={handleDeleteList}
                />
              ))}
            </div>
          </DragDropProvider>
        )}
      </div>
    </main>
  );
}
