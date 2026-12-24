
export type Priority = "high" | "medium" | "low";

// TODOリスト
export type TodoList = {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
};

// TODO
export type Todo = {
  id: number;
  userId: number;
  listId: number | null;
  title: string;
  completed: boolean;
  createdAt: string;
  dueDate: string | null;
  priority: Priority;
  showTime: boolean;
};

// TODO追加時のデータ
export type TodoCreateData = {
  title: string;
  dueDate: string | null;
  showTime: boolean;
  priority: Priority;
};

// TODO更新時のデータ
export type TodoUpdateData = {
  title?: string;
  completed?: boolean;
  dueDate?: string | null;
  priority?: Priority;
  showTime?: boolean;
};

// TODO追加処理の型
export type AddTodoHandler = (
  listId: number,
  data: TodoCreateData
) => Promise<void>;

// TODO更新処理の型
export type UpdateTodoHandler = (
  id: number,
  data: TodoUpdateData
) => Promise<void>;

// TODO削除処理の型
export type DeleteTodoHandler = (
  id: number
) => Promise<void>;

// TODOリスト更新処理の型
export type UpdateTodoListHandler = (
  id: number,
  name: string
) => Promise<void>;

// TODOリスト削除処理の型
export type DeleteTodoListHandler = (
  id: number
) => Promise<void>;

// TODOリスト並び替え処理の型
export type ReorderTodoListsHandler = (
  listIds: number[]
) => Promise<void>;

// APIレスポンス
export type TodoListResponse = {
  success: boolean;
  lists: TodoList[];
};

// APIレスポンス
export type TodoResponse = {
  success: boolean;
  todos: Todo[];
};

// TODOリスト追加処理の型
export type AddTodoListHandler = (
  name: string
) => Promise<void>;
