
"use client";

import { useState } from "react";
import type { Todo } from "@/types/todo";

type Props = {
  todo: Todo;
  onUpdate: (
    id: number,
    data: { title?: string; completed?: boolean }
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function TodoItem({
  todo,
  onUpdate,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    const trimmedTitle = title.trim();

    if (!trimmedTitle || trimmedTitle.length > 255) return;

    setLoading(true);

    try {
      await onUpdate(todo.id, { title: trimmedTitle });
      setEditing(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("このTODOを削除しますか？")) return;

    setLoading(true);

    try {
      await onDelete(todo.id);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          checked={todo.completed}
          disabled={loading}
          onChange={(e) =>
            onUpdate(todo.id, { completed: e.target.checked })
          }
          className="mt-1 h-4 w-4 cursor-pointer"
        />

        <div className="min-w-0 flex-1">
          {editing ? (
            <div className="flex flex-col gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-900"
                autoFocus
              />

              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={loading || !title.trim()}
                  className="text-sm text-blue-600 hover:underline"
                >
                  保存
                </button>

                <button
                  onClick={() => {
                    setTitle(todo.title);
                    setEditing(false);
                  }}
                  className="text-sm text-gray-500 hover:underline"
                >
                  キャンセル
                </button>
              </div>
            </div>
          ) : (
            <p
              className={`break-words text-sm ${
                todo.completed
                  ? "text-gray-400 line-through"
                  : "text-gray-800"
              }`}
            >
              {todo.title}
            </p>
          )}
        </div>

        {!editing && (
          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => setEditing(true)}
              disabled={loading}
              className="text-xs text-blue-600 hover:underline"
            >
              編集
            </button>

            <button
              onClick={handleDelete}
              disabled={loading}
              className="text-xs text-red-600 hover:underline"
            >
              削除
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
