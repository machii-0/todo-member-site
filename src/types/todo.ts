
export type TodoList = {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
};

export type Todo = {
  id: number;
  userId: number;
  listId: number | null;
  title: string;
  completed: boolean;
  createdAt: string;
  dueDate: string | null;
  priority: "high" | "medium" | "low";
  showTime: boolean;
};

export type TodoListResponse = {
  success: boolean;
  lists: TodoList[];
};

export type TodoResponse = {
  success: boolean;
  todos: Todo[];
};
