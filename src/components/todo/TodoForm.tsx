
"use client";

import { useState } from "react";
import type { TodoCreateData, Priority } from "@/types/todo";

type Props = {
  onAdd: (data: TodoCreateData) => Promise<void>;
};

export default function TodoForm({ onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [showTime, setShowTime] = useState(false);
  const [priority, setPriority] = useState<Priority>("medium");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle || loading) return;

    setLoading(true);

    try {
      const data: TodoCreateData = {
        title: trimmedTitle,
        dueDate: dueDate || null,
        showTime,
        priority,
      };

      await onAdd(data);

      setTitle("");
      setDueDate("");
      setShowTime(false);
      setPriority("medium");
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full text-left text-sm font-medium text-blue-600 hover:text-blue-700"
      >
        {isOpen ? "− 入力欄を閉じる" : "＋ TODOを追加"}
      </button>

      {isOpen && (
        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          {/* TODOタイトル */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="TODOを入力"
            maxLength={255}
            className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500"
          />

          {/* 期限・優先度 */}
          <div className="flex flex-col gap-2">
            <input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
            />

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showTime}
                onChange={(e) => setShowTime(e.target.checked)}
                className="h-4 w-4"
              />
              時刻も表示する
            </label>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500"
            >
              <option value="high">高優先度</option>
              <option value="medium">中優先度</option>
              <option value="low">低優先度</option>
            </select>
          </div>

          {/* 追加ボタン */}
          <button
            type="submit"
            disabled={!title.trim() || loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "追加中..." : "追加"}
          </button>
        </form>
      )}
    </div>
  );
}
