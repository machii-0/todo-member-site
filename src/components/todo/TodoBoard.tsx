
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isSortable } from "@dnd-kit/react/sortable";
import type { ComponentProps } from "react";
import { DragDropProvider } from "@dnd-kit/react";

import TodoHeader from "./TodoHeader";
import TodoListSection from "./TodoListSection";
import { useTodoBoard } from "@/hooks/todo/useTodoBoard";

type Props = {
  isAdmin: boolean;
  userName: string;
};

export default function TodoBoard({ isAdmin, userName }: Props) {
  const router = useRouter();
  const [logoutLoading, setLogoutLoading] = useState(false);

  const {
    lists,
    todosByList,
    loading,
    handleAddTodo,
    handleUpdateTodo,
    handleDeleteTodo,
    handleAddList,
    handleUpdateList,
    handleDeleteList,
    handleReorderLists,
  } = useTodoBoard();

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

  // TODOリストの並び替え
  type DragEndHandler = NonNullable<
    ComponentProps<typeof DragDropProvider>["onDragEnd"]
  >;

  async function handleDragEnd(
    event: Parameters<DragEndHandler>[0]
  ) {
    if (event.canceled) return;

    const { source } = event.operation;

    if (!isSortable(source)) return;

    const fromIndex = source.initialIndex;
    const toIndex = source.index;

    if (fromIndex === toIndex) return;

    const reorderedLists = [...lists];
    const [movedList] = reorderedLists.splice(fromIndex, 1);

    if (!movedList) return;

    reorderedLists.splice(toIndex, 0, movedList);

    try {
      await handleReorderLists(
        reorderedLists.map((list) => list.id)
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "リストの並び替えに失敗しました"
      );
    }
  }

  // TODOリストを削除
  async function handleDeleteListWithConfirm(id: number) {
    const targetList = lists.find((list) => list.id === id);

    if (!targetList) return;

    const confirmed = window.confirm(
      `「${targetList.name}」を削除しますか？\nリスト内のTODOもすべて削除されます。`
    );

    if (!confirmed) return;

    try {
      await handleDeleteList(id);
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
        <TodoHeader
          isAdmin={isAdmin}
          userName={userName}
          logoutLoading={logoutLoading}
          onLogout={handleLogout}
          onAddList={handleAddList}
        />

        <TodoListSection
          lists={lists}
          todosByList={todosByList}
          onAddTodo={handleAddTodo}
          onUpdateTodo={handleUpdateTodo}
          onUpdateList={handleUpdateList}
          onDeleteTodo={handleDeleteTodo}
          onDeleteList={handleDeleteListWithConfirm}
          onDragEnd={handleDragEnd}
        />
      </div>
    </main>
  );
}
