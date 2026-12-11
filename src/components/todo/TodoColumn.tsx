
"use client";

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
};

export default function TodoColumn({
  list,
  index,
  todos,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
  onDeleteList,
}: Props) {
  const {
    ref,
    handleRef,
    isDragging,
  } = useSortable({
    id: list.id,
    index,
  });

  const completedCount = todos.filter(
    (todo) => todo.completed
  ).length;

  return (
    <section
      ref={ref}
      className={`flex w-full min-w-0 flex-col rounded-xl bg-gray-100 p-3 transition-shadow sm:p-4 ${
        isDragging ? "opacity-50 shadow-lg" : ""
      }`}
    >
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              ref={handleRef}
              type="button"
              aria-label={`${list.name}をドラッグして並び替え`}
              title="ドラッグして並び替え"
              className="shrink-0 cursor-grab touch-none rounded px-1 py-1 text-gray-500 hover:bg-gray-200 active:cursor-grabbing"
            >
              ⠿
            </button>

            <h2 className="min-w-0 break-words text-lg font-bold text-gray-800">
              {list.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onDeleteList(list.id)}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
          >
            削除
          </button>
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
