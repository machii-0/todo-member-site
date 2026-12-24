
"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  Todo,
  TodoList,
  TodoCreateData,
  TodoUpdateData,
  AddTodoHandler,
  UpdateTodoHandler,
  DeleteTodoHandler,
  AddTodoListHandler,
  UpdateTodoListHandler,
  DeleteTodoListHandler,
  ReorderTodoListsHandler,
} from "@/types/todo";
import { sortTodos } from "@/lib/todo/sortTodos";

export function useTodoBoard() {
  // TODOリスト
  const [lists, setLists] = useState<TodoList[]>([]);

  // リストごとのTODO
  const [todosByList, setTodosByList] = useState<
    Record<number, Todo[]>
  >({});

  // 読み込み状態
  const [loading, setLoading] = useState(true);

  // TODOリストと各リストのTODOを取得
  const loadData = useCallback(async () => {
    try {
      const listResponse = await fetch("/api/todo-lists");
      const listData = await listResponse.json();

      if (!listResponse.ok || !listData.success) {
        throw new Error(
          listData.message ?? "リスト取得に失敗しました"
        );
      }

      const fetchedLists: TodoList[] = listData.lists;
      setLists(fetchedLists);

      const entries = await Promise.all(
        fetchedLists.map(async (list) => {
          const response = await fetch(
            `/api/todos?listId=${list.id}`
          );

          const data = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(
              data.message ?? "TODO取得に失敗しました"
            );
          }

          const todos = sortTodos(data.todos as Todo[]);

          return [list.id, todos] as const;
        })
      );

      setTodosByList(Object.fromEntries(entries));
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "データの取得に失敗しました"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // 初回読み込み
  useEffect(() => {
    // 非同期データ取得後にstateを更新するため、この行の警告を抑制
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, [loadData]);

  // TODOを登録
  const handleAddTodo: AddTodoHandler = async (
    listId: number,
    todoData: TodoCreateData
  ) => {
    const response = await fetch("/api/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...todoData,
        listId,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message ?? "TODO登録に失敗しました"
      );
    }

    const newTodo: Todo = data.todo;

    setTodosByList((prev) => ({
      ...prev,
      [listId]: sortTodos([
        ...(prev[listId] ?? []),
        newTodo,
      ]),
    }));
  };

  // TODOを編集・完了
  const handleUpdateTodo: UpdateTodoHandler = async (
    id: number,
    updateData: TodoUpdateData
  ) => {
    const response = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message ?? "TODO更新に失敗しました"
      );
    }

    const updatedTodo: Todo = data.todo;

    const listId = updatedTodo.listId;

    if (listId === null) return;

    setTodosByList((prev) => {
      const currentTodos = prev[listId] ?? [];

      const updatedTodos = currentTodos.map((todo) =>
        todo.id === id ? updatedTodo : todo
      );

      return {
        ...prev,
        [listId]: sortTodos(updatedTodos),
      };
    });
  };

  // TODOを削除
  const handleDeleteTodo: DeleteTodoHandler = async (
    id: number
  ) => {
    const response = await fetch(`/api/todos/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message ?? "TODO削除に失敗しました"
      );
    }

    const deletedTodo: Todo = data.todo;

    const listId = deletedTodo.listId;

    if (listId === null) return;

    setTodosByList((prev) => ({
      ...prev,
      [listId]: (prev[listId] ?? []).filter(
        (todo) => todo.id !== id
      ),
    }));
  };

  // TODOリストを作成
  const handleAddList: AddTodoListHandler = async (
    name: string
  ) => {
    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 100) {
      throw new Error("リスト名は1〜100文字で入力してください。");
    }

    const response = await fetch("/api/todo-lists", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: trimmedName }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "リスト作成に失敗しました");
    }

    const newList: TodoList = data.list;

    setLists((prev) => [...prev, newList]);

    setTodosByList((prev) => ({
      ...prev,
      [newList.id]: [],
    }));
  };

  // TODOリスト名を編集
  const handleUpdateList: UpdateTodoListHandler = async (
    id: number,
    name: string
  ) => {
    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 100) {
      throw new Error("リスト名は1〜100文字で入力してください。");
    }

    const response = await fetch(`/api/todo-lists/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: trimmedName,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "リスト名の更新に失敗しました。");
    }

    setLists((prev) =>
      prev.map((list) =>
        list.id === id
          ? { ...list, name: data.list.name }
          : list
      )
    );
  };

  // TODOリストを削除
  const handleDeleteList: DeleteTodoListHandler = async (
    id: number
  ) => {
    const response = await fetch(`/api/todo-lists/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message ?? "リスト削除に失敗しました");
    }

    setLists((prev) =>
      prev.filter((list) => list.id !== id)
    );

    setTodosByList((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  };

  // TODOリストの並び替え
  const handleReorderLists: ReorderTodoListsHandler = async (
    listIds: number[]
  ) => {
    const response = await fetch("/api/todo-lists/reorder", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        listIds,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message ?? "リストの並び替えに失敗しました"
      );
    }

    // APIから返された並び替え後のリストで更新
    setLists(data.lists as TodoList[]);
  };

  return {
    lists,
    setLists,
    todosByList,
    setTodosByList,
    loading,
    loadData,
    handleAddTodo,
    handleUpdateTodo,
    handleDeleteTodo,
    handleAddList,
    handleUpdateList,
    handleDeleteList,
    handleReorderLists,
  };
}
