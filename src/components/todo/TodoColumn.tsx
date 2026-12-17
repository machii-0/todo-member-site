
"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { Todo, TodoList } from "@/types/todo";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

type Priority = "high" | "medium" | "low";

type Props = {
  list: TodoList;
  index: number;
  todos: Todo[];

  onAddTodo: (
    listId: number,
    title: string,
    dueDate: string | null,
    showTime: boolean,
    priority: Priority
  ) => Promise<void>;

  onUpdateTodo: (
    id: number,
    data: {
      title?: string;
      completed?: boolean;
      dueDate?: string | null;
      priority?: Priority;
      showTime?: boolean;
    }
  ) => Promise<void>;

  onDeleteTodo: (id: number) => Promise<void>;
  onDeleteList: (id: number) => Promise<void>;
  onUpdateList: (id: number, name: string) => Promise<void>;
};

export default function TodoColumn({
  list,
  index,
  todos,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
  onDeleteList,
  onUpdateList,
}: Props) {
  const {
    ref,
    handleRef,
    isDragging,
  } = useSortable({
    id: list.id,
    index,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(list.name);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const completedCount = todos.filter(
    (todo) => todo.completed
  ).length;

  // 編集開始
  const handleEdit = () => {
    setEditName(list.name);
    setError("");
    setIsEditing(true);
  };

  // 編集キャンセル
  const handleCancel = () => {
    setEditName(list.name);
    setError("");
    setIsEditing(false);
  };

  // リスト名保存
  const handleSave = async () => {
    const trimmedName = editName.trim();

    if (!trimmedName) {
      setError("リスト名を入力してください。");
      return;
    }

    if (trimmedName.length > 100) {
      setError("リスト名は100文字以内で入力してください。");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await onUpdateList(list.id, trimmedName);

      setIsEditing(false);
    } catch (error) {
      console.error("TODOリスト名更新エラー:", error);
      setError("リスト名の更新に失敗しました。");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section
      ref={ref}
      className={`flex w-full min-w-0 flex-col rounded-xl bg-gray-100 p-3 transition-shadow sm:p-4 ${
        isDragging ? "opacity-50 shadow-lg" : ""
      }`}
    >
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              ref={handleRef}
              type="button"
              aria-label={`${list.name}をドラッグして並び替え`}
              title="ドラッグして並び替え"
              className="shrink-0 cursor-grab touch-none rounded px-1 py-1 text-gray-500 hover:bg-gray-200 active:cursor-grabbing"
            >
              ⠿
            </button>

            {isEditing ? (
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={100}
                  autoFocus
                  className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      void handleSave();
                    }
                    if (e.key === "Escape") {
                      handleCancel();
                    }
                  }}
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    disabled={isSaving}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isSaving ? "保存中..." : "保存"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-300"
                  >
                    キャンセル
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-red-600">{error}</p>
                )}
              </div>
            ) : (
              <>
                <h2 className="min-w-0 break-words text-lg font-bold text-gray-800">
                  {list.name}
                </h2>


              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleEdit}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
            >
              編集
            </button>

            <button
              type="button"
              onClick={() => onDeleteList(list.id)}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
            >
              削除
            </button>
          </div>
        </div>

        <p className="mt-1 text-xs text-gray-500">
          {completedCount} / {todos.length} 件完了
        </p>
      </div>

      <TodoForm
        onAdd={(title, dueDate, showTime, priority) =>
          onAddTodo(
            list.id,
            title,
            dueDate,
            showTime,
            priority
          )
        }
      />

      <div className="mt-4 flex flex-col gap-3">
        {todos.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-400">
            TODOはありません
          </p>
        ) : (
          todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onUpdate={onUpdateTodo}
              onDelete={onDeleteTodo}
            />
          ))
        )}
      </div>
    </section>
  );
}
