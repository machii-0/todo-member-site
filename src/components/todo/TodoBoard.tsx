
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Todo, TodoList } from "@/types/todo";
import TodoColumn from "./TodoColumn";

type Priority = "high" | "medium" | "low";

export default function TodoBoard() {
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

          return [list.id, data.todos as Todo[]] as const;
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

    const updatedTodo: Todo = data.todo;

    if (updatedTodo.listId === null) return;

    const priorityOrder = {
      high: 1,
      medium: 2,
      low: 3,
    };

    setTodosByList((prev) => {
      const currentTodos = prev[updatedTodo.listId!] ?? [];

      const updatedTodos = currentTodos.map((todo) =>
        todo.id === id ? updatedTodo : todo
      );

      updatedTodos.sort((a, b) => {
        const priorityDiff =
          priorityOrder[a.priority] - priorityOrder[b.priority];

        if (priorityDiff !== 0) {
          return priorityDiff;
        }

        return (
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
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
          </div>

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
          <div className="grid grid-cols-1 gap-4 pb-6 sm:grid-cols-2 xl:grid-cols-3">
            {lists.map((list) => (
              <TodoColumn
                key={list.id}
                list={list}
                todos={todosByList[list.id] ?? []}
                onAddTodo={handleAddTodo}
                onUpdateTodo={handleUpdateTodo}
                onDeleteTodo={handleDeleteTodo}
                onDeleteList={handleDeleteList}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
