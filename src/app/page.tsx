
"use client";

import { useEffect, useState, FormEvent } from "react";

// TODOの型定義
type Todo = {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
  createdAt: string;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // TODO一覧取得
  const fetchTodos = async () => {
    try {
      setError("");

      const response = await fetch("/api/todos");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "TODOの取得に失敗しました");
      }

      setTodos(data.todos);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "エラーが発生しました"
      );
    } finally {
      setLoading(false);
    }
  };

  // 初回表示時にTODOを取得
  useEffect(() => {
    fetchTodos();
  }, []);

  // TODO新規登録
  const addTodo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "登録に失敗しました");
      }

      setTitle("");
      await fetchTodos();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "登録に失敗しました"
      );
    }
  };

  // 編集開始
  const startEdit = (todo: Todo) => {
    setEditId(todo.id);
    setEditTitle(todo.title);
  };

  // TODO編集
  const updateTodo = async (id: number) => {
    if (!editTitle.trim()) return;

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editTitle.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "更新に失敗しました");
      }

      setEditId(null);
      setEditTitle("");
      await fetchTodos();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "更新に失敗しました"
      );
    }
  };

  // TODO完了状態変更
  const toggleTodo = async (todo: Todo) => {
    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "更新に失敗しました");
      }

      await fetchTodos();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "更新に失敗しました"
      );
    }
  };

  // TODO削除
  const deleteTodo = async (id: number) => {
    const confirmed = window.confirm(
      "このTODOを削除してもよろしいですか？"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "削除に失敗しました");
      }

      await fetchTodos();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "削除に失敗しました"
      );
    }
  };

  // 件数集計
  const completedCount = todos.filter(
    (todo) => todo.completed
  ).length;

  const incompleteCount = todos.length - completedCount;

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-2xl">

        {/* ヘッダー */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            TODO管理
          </h1>
          <p className="mt-2 text-gray-500">
            今日やることを管理しましょう
          </p>
        </header>

        {/* 件数表示 */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-white p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-gray-800">
              {todos.length}
            </p>
            <p className="text-sm text-gray-500">すべて</p>
          </div>

          <div className="rounded-lg bg-white p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-blue-600">
              {incompleteCount}
            </p>
            <p className="text-sm text-gray-500">未完了</p>
          </div>

          <div className="rounded-lg bg-white p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-green-600">
              {completedCount}
            </p>
            <p className="text-sm text-gray-500">完了</p>
          </div>
        </div>

        {/* エラー表示 */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              className="ml-3 underline"
            >
              閉じる
            </button>
          </div>
        )}

        {/* TODO登録フォーム */}
        <form
          onSubmit={addTodo}
          className="mb-6 flex gap-2 rounded-lg bg-white p-4 shadow-sm"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="新しいTODOを入力してください"
            className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-gray-800 outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            追加
          </button>
        </form>

        {/* TODO一覧 */}
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-800">
            TODO一覧
          </h2>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              読み込み中...
            </p>
          ) : todos.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              TODOはありません
            </p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center gap-3 py-4"
                >
                  {/* 完了チェック */}
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo)}
                    className="h-5 w-5 cursor-pointer accent-blue-600"
                    aria-label={`${todo.title}の完了状態`}
                  />

                  {/* 編集中 */}
                  {editId === todo.id ? (
                    <div className="flex min-w-0 flex-1 gap-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) =>
                          setEditTitle(e.target.value)
                        }
                        className="min-w-0 flex-1 rounded-md border border-gray-300 px-2 py-1 text-gray-800 outline-none focus:border-blue-500"
                      />

                      <button
                        type="button"
                        onClick={() => updateTodo(todo.id)}
                        disabled={!editTitle.trim()}
                        className="text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
                      >
                        保存
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditId(null)}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* TODOタイトル */}
                      <span
                        className={`min-w-0 flex-1 break-words ${
                          todo.completed
                            ? "text-gray-400 line-through"
                            : "text-gray-800"
                        }`}
                      >
                        {todo.title}
                      </span>

                      {/* 編集ボタン */}
                      <button
                        type="button"
                        onClick={() => startEdit(todo)}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        編集
                      </button>

                      {/* 削除ボタン */}
                      <button
                        type="button"
                        onClick={() => deleteTodo(todo.id)}
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        削除
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

      </div>
    </main>
  );
}
