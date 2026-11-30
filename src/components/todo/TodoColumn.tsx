
"use client";

import type { Todo, TodoList } from "@/types/todo";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";

type Props = {
  list: TodoList;
  todos: Todo[];
  onAddTodo: (listId: number, title: string) => Promise<void>;
  onUpdateTodo: (
    id: number,
    data: { title?: string; completed?: boolean }
  ) => Promise<void>;
  onDeleteTodo: (id: number) => Promise<void>;
};

export default function TodoColumn({
  list,
  todos,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
}: Props) {
  const completedCount = todos.filter(
    (todo) => todo.completed
  ).length;

  return (
    <section className="flex w-80 shrink-0 flex-col rounded-xl bg-gray-100 p-4">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-800">
          {list.name}
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          {completedCount} / {todos.length} 件完了
        </p>
      </div>

      <TodoForm
        onAdd={(title) => onAddTodo(list.id, title)}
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
