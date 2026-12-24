
"use client";

import { DragDropProvider } from "@dnd-kit/react";
import type { ComponentProps } from "react";

import TodoColumn from "./TodoColumn";
import type {
  TodoList,
  Todo,
  AddTodoHandler,
  UpdateTodoHandler,
  DeleteTodoHandler,
  UpdateTodoListHandler,
  DeleteTodoListHandler,
} from "@/types/todo";

type DragEndHandler = NonNullable<
  ComponentProps<typeof DragDropProvider>["onDragEnd"]
>;

type Props = {
  lists: TodoList[];
  todosByList: Record<number, Todo[]>;
  onDragEnd: DragEndHandler;
  onAddTodo: AddTodoHandler;
  onUpdateTodo: UpdateTodoHandler;
  onDeleteTodo: DeleteTodoHandler;
  onUpdateList: UpdateTodoListHandler;
  onDeleteList: DeleteTodoListHandler;
};

export default function TodoListSection({
  lists,
  todosByList,
  onDragEnd,
  onAddTodo,
  onUpdateTodo,
  onDeleteTodo,
  onUpdateList,
  onDeleteList,
}: Props) {
  if (lists.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="text-gray-600">
          TODOリストがありません。
        </p>

        <p className="mt-2 text-sm text-gray-400">
          上の入力欄から最初のリストを作成してください。
        </p>
      </div>
    );
  }

  return (
    <DragDropProvider onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 gap-4 pb-6 sm:grid-cols-2 xl:grid-cols-3">
        {lists.map((list, index) => (
          <TodoColumn
            key={list.id}
            list={list}
            index={index}
            todos={todosByList[list.id] ?? []}
            onAddTodo={onAddTodo}
            onUpdateTodo={onUpdateTodo}
            onUpdateList={onUpdateList}
            onDeleteTodo={onDeleteTodo}
            onDeleteList={onDeleteList}
          />
        ))}
      </div>
    </DragDropProvider>
  );
}
