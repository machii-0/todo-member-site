
"use client";

import type { Todo, TodoList } from "@/types/todo";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

type Priority = "high" | "medium" | "low";

type Props = {
  list: TodoList;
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
    }
  ) => Promise<void>;

  onDeleteTodo: (id: number) => Promise<void>;
  onDeleteList: (id: number) => Promise<void>;
};

export default function TodoColumn({
  list,
  todos,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
  onDeleteList,
}: Props) {
  const completedCount = todos.filter(
    (todo) => todo.completed
  ).length;

  return (
    <section className="flex w-full min-w-0 flex-col rounded-xl bg-gray-100 p-3 sm:p-4">
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 break-words text-lg font-bold text-gray-800">
            {list.name}
          </h2>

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
        onAdd={(title, dueDate, priority, showTime) =>
          onAddTodo(list.id, title, dueDate, priority, showTime)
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
