
"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { useRouter } from "next/navigation";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Todo, TodoList } from "@/types/todo";
import TodoColumn from "./TodoColumn";

type Priority = "high" | "medium" | "low";

type Props = {
  isAdmin: boolean;
  userName: string;
};

export default function TodoBoard({ isAdmin, userName }: Props) {
  const router = useRouter();
  const [logoutLoading, setLogoutLoading] = useState(false);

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
  const [lists, setLists] = useState<TodoList[]>([]);
  const [todosByList, setTodosByList] = useState<
    Record<number, Todo[]>
  >({});
  const [listName, setListName] = useState("");
  const [loading, setLoading] = useState(true);

  // TODOリストと各リストのTODOを取得
  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const listResponse = await fetch("/api/todo-lists");
      const listData = await listResponse.json();

      if (!listResponse.ok || !listData.success) {
        throw new Error(listData.message ?? "リスト取得に失敗しました");
      }

      const fetchedLists: TodoList[] = listData.lists;
      setLists(fetchedLists);

      const entries = await Promise.all(
        fetchedLists.map(async (list) => {
          const response = await fetch(
            `/api/todos?listId=${list.id}`
          );
          const data = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message ?? "TODO取得に失敗しました");
          }

          const todos = data.todos as Todo[];

          const priorityOrder = {
            high: 1,
            medium: 2,
            low: 3,
          };

          todos.sort((a, b) => {
            // ① 未完了を上、完了済みを下
            if (a.completed !== b.completed) {
              return a.completed ? 1 : -1;
            }

            // ② 優先度：高 → 中 → 低
            const priorityDiff =
              priorityOrder[a.priority] - priorityOrder[b.priority];

            if (priorityDiff !== 0) return priorityDiff;

            // ③ 時刻表示ありを上にする
            if (a.showTime !== b.showTime) {
              return a.showTime ? -1 : 1;
            }

            // ③ 期限：近い順（期限なしは最後）
            const aDueDate = a.dueDate || null;
            const bDueDate = b.dueDate || null;

            if (aDueDate === null && bDueDate !== null) return 1;
            if (aDueDate !== null && bDueDate === null) return -1;

            if (aDueDate !== null && bDueDate !== null) {
              const dueDateDiff = aDueDate.localeCompare(bDueDate);

              if (dueDateDiff !== 0) return dueDateDiff;
            }

            // ④ 作成日：古い順
            return (
              new Date(a.createdAt).getTime() -
              new Date(b.createdAt).getTime()
            );
          });
          return [list.id, todos] as const;
        })
      );

      setTodosByList(Object.fromEntries(entries));
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "データの取得に失敗しました"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // TODOリストを作成
  async function handleAddList(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = listName.trim();

    if (!name || name.length > 100) return;

    try {
      const response = await fetch("/api/todo-lists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "リスト作成に失敗しました");
      }

      const newList: TodoList = data.list;

      setLists((prev) => [...prev, newList]);
      setTodosByList((prev) => ({
        ...prev,
        [newList.id]: [],
      }));

      setListName("");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "リスト作成に失敗しました"
      );
    }
  }

  // TODOを登録
  async function handleAddTodo(
    listId: number,
    title: string,
    dueDate: string | null,
    showTime: boolean,
    priority: Priority
  ) {
    const response = await fetch("/api/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        listId,
        dueDate,
        showTime,
        priority,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "TODO登録に失敗しました");
    }

    const newTodo: Todo = data.todo;

    setTodosByList((prev) => ({
      ...prev,
      [listId]: [...(prev[listId] ?? []), newTodo],
    }));
  }

  // TODOを編集・完了
  async function handleUpdateTodo(
  id: number,
  updateData: {
    title?: string;
    completed?: boolean;
    dueDate?: string | null;
    priority?: Priority;
    showTime?: boolean;
  }
  ) {
    const response = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "TODO更新に失敗しました");
    }

    // 更新されたTODOを取得
    const updatedTodo: Todo = data.todo;

    if (updatedTodo.listId === null) return;

    const priorityOrder = {
      high: 1,
      medium: 2,
      low: 3,
    };

    setTodosByList((prev) => {
      const currentTodos = prev[updatedTodo.listId!] ?? [];

      // 更新したTODOを置き換える
      const updatedTodos = currentTodos.map((todo) =>
        todo.id === id ? updatedTodo : todo
      );

      // 並び替え
      updatedTodos.sort((a, b) => {
        // ① 未完了を上、完了済みを下
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }

        // ② 優先度：高 → 中 → 低
        const priorityDiff =
          priorityOrder[a.priority] - priorityOrder[b.priority];

        if (priorityDiff !== 0) return priorityDiff;

        // ③ 時刻表示ありを上にする
        if (a.showTime !== b.showTime) {
          return a.showTime ? -1 : 1;
        }

        // ③ 期限：近い順（期限なしは最後）
        const aDueDate = a.dueDate || null;
        const bDueDate = b.dueDate || null;

        if (aDueDate === null && bDueDate !== null) return 1;
        if (aDueDate !== null && bDueDate === null) return -1;

        if (aDueDate !== null && bDueDate !== null) {
          const dueDateDiff = aDueDate.localeCompare(bDueDate);

          if (dueDateDiff !== 0) return dueDateDiff;
        }

        // ④ 作成日：古い順
        return (
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
        );
      });

      return {
        ...prev,
        [updatedTodo.listId!]: updatedTodos,
      };
    });
  }

  // TODOを削除
  async function handleDeleteTodo(id: number) {
    const response = await fetch(`/api/todos/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "TODO削除に失敗しました");
    }

    const deletedTodo: Todo = data.todo;

    if (deletedTodo.listId === null) return;

    setTodosByList((prev) => ({
      ...prev,
      [deletedTodo.listId!]: (
        prev[deletedTodo.listId!] ?? []
      ).filter((todo) => todo.id !== id),
    }));
  }

  // TODOリスト名を編集
  async function handleUpdateList(id: number, name: string) {
    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 100) {
      throw new Error("リスト名は1〜100文字で入力してください。");
    }

    const response = await fetch(`/api/todo-lists/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: trimmedName,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "リスト名の更新に失敗しました。");
    }

    // 画面上のリスト名を更新
    setLists((prev) =>
      prev.map((list) =>
        list.id === id
          ? { ...list, name: data.list.name }
          : list
      )
    );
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
      const response = await fetch(`/api/todo-lists/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "リスト削除に失敗しました");
      }

      // 画面上のリストを削除
      setLists((prev) =>
        prev.filter((list) => list.id !== id)
      );

      // リストに紐づくTODOも画面から削除
      setTodosByList((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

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

  // TODOリストの並び替え
  async function handleReorderLists(
    event: Parameters<
      NonNullable<
        React.ComponentProps<typeof DragDropProvider>["onDragEnd"]
      >
    >[0]
  ) {
    if (event.canceled) return;

    const source = event.operation.source;

    if (!isSortable(source)) return;

    const { initialIndex, index } = source;

    if (initialIndex === index) return;

    const reorderedLists = [...lists];
    const [movedList] = reorderedLists.splice(initialIndex, 1);

    if (!movedList) return;

    reorderedLists.splice(index, 0, movedList);

    // 先に画面へ反映
    setLists(reorderedLists);

    try {
      const response = await fetch("/api/todo-lists/reorder", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listIds: reorderedLists.map((list) => list.id),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "並び替えに失敗しました");
      }

      setLists(data.lists);
    } catch (error) {
      // 保存に失敗したら元の順番に戻す
      setLists(lists);

      alert(
        error instanceof Error
          ? error.message
          : "並び替えに失敗しました"
      );
    }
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
