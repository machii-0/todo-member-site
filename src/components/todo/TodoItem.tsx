
"use client";

import { useState } from "react";
import type { Todo } from "@/types/todo";

type Priority = "high" | "medium" | "low";

type Props = {
  todo: Todo;
  onUpdate: (
    id: number,
    data: {
      title?: string;
      completed?: boolean;
      dueDate?: string | null;
      priority?: Priority;
      showTime?: boolean;
    }
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

// DBから取得した日時を日本時間のdatetime-local形式に変換
function toLocalDateTime(value: string | null): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
}

// 日本時間で日時を表示
function formatDateTime(value: string, showTime: boolean) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(showTime
      ? { hour: "2-digit", minute: "2-digit" }
      : {}),
  }).format(date);
}

const priorityLabels: Record<Priority, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const priorityColors: Record<Priority, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-green-100 text-green-700",
};


// ToDoに期限間近と期限切れの表示
type DueStatus = "overdue" | "soon" | "normal";

function getDueStatus(
  dueDate: string | null,
  showTime: boolean,
  completed: boolean
): DueStatus | null {
  if (!dueDate || completed) return null;

  const now = new Date();

  const due = new Date(dueDate.replace(" ", "T"));

  // 時刻を表示しない場合は、その日の終わりを期限とする
  if (!showTime) {
    due.setHours(23, 59, 59, 999);
  }

  const diff = due.getTime() - now.getTime();

  if (diff < 0) {
    return "overdue";
  }

  if (diff <= 3 * 24 * 60 * 60 * 1000) {
    return "soon";
  }

  return "normal";
}

export default function TodoItem({
  todo,
  onUpdate,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [dueDate, setDueDate] = useState(
    toLocalDateTime(todo.dueDate)
  );
  const [showTime, setShowTime] = useState(todo.showTime);
  const [priority, setPriority] = useState<Priority>(todo.priority);
  const [loading, setLoading] = useState(false);

  const dueStatus = getDueStatus(
    todo.dueDate,
    todo.showTime,
    todo.completed
  );

  async function handleSave() {
    const trimmedTitle = title.trim();

    if (!trimmedTitle || trimmedTitle.length > 255 || loading) return;

    setLoading(true);

    try {
      await onUpdate(todo.id, {
        title: trimmedTitle,
        dueDate: dueDate || null,
        showTime,
        priority,
      });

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

  function handleCancel() {
    setTitle(todo.title);
    setDueDate(toLocalDateTime(todo.dueDate));
    setShowTime(todo.showTime);
    setPriority(todo.priority);
    setEditing(false);
  }

  return (
    <div className="w-full min-w-0 rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex min-w-0 items-start gap-2">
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
            <div className="flex flex-col gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-900"
                autoFocus
              />

              <div>
                <label className="mb-1 block text-xs text-gray-500">
                  期限
                </label>
                <input
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-700"
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={showTime}
                    onChange={(e) => setShowTime(e.target.checked)}
                  />
                  時刻も表示する
                </label>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-500">
                  優先度
                </label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as Priority)
                  }
                  className="w-full rounded border border-gray-300 px-2 py-1 text-sm text-gray-700"
                >
                  <option value="high">高</option>
                  <option value="medium">中</option>
                  <option value="low">低</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={loading || !title.trim()}
                  className="text-sm text-blue-600 hover:underline disabled:opacity-50"
                >
                  保存
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="text-sm text-gray-500 hover:underline"
                >
                  キャンセル
                </button>
              </div>
            </div>
          ) : (
            <>
              <p
                className={`break-words text-sm ${
                  todo.completed
                    ? "text-gray-400 line-through"
                    : "text-gray-800"
                }`}
              >
                {todo.title}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span
                  className={`rounded px-2 py-1 ${priorityColors[todo.priority]}`}
                >
                  優先度：{priorityLabels[todo.priority]}
                </span>

                {dueStatus === "overdue" && (
                  <span className="rounded bg-red-100 px-2 py-1 text-red-700">
                    期限切れ
                  </span>
                )}

                {dueStatus === "soon" && (
                  <span className="rounded bg-orange-100 px-2 py-1 text-orange-700">
                    期限間近
                  </span>
                )}

                {todo.dueDate && (
                  <span className="text-gray-600">
                    期限：{formatDateTime(todo.dueDate, todo.showTime)}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {!editing && (
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={() => setEditing(true)}
              disabled={loading}
              className="rounded px-2 py-1 text-xs text-blue-600 hover:bg-blue-50"
            >
              編集
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
            >
              削除
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
