
import type { Todo } from "@/types/todo";

// TODOの並び替え
export function sortTodos(todos: Todo[]): Todo[] {
  const priorityOrder = {
    high: 1,
    medium: 2,
    low: 3,
  };

  return [...todos].sort((a, b) => {
    // ① 未完了を上、完了済みを下
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // ② 優先度：高 → 中 → 低
    const priorityDiff =
      priorityOrder[a.priority] - priorityOrder[b.priority];

    if (priorityDiff !== 0) return priorityDiff;

    // ③ 時刻表示ありを上にする
    if (a.showTime !== b.showTime) {
      return a.showTime ? -1 : 1;
    }

    // ④ 期限：近い順（期限なしは最後）
    const aDueDate = a.dueDate || null;
    const bDueDate = b.dueDate || null;

    if (aDueDate === null && bDueDate !== null) return 1;
    if (aDueDate !== null && bDueDate === null) return -1;

    if (aDueDate !== null && bDueDate !== null) {
      const dueDateDiff = aDueDate.localeCompare(bDueDate);

      if (dueDateDiff !== 0) return dueDateDiff;
    }

    // ⑤ 作成日：古い順
    const createdAtDiff =
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime();

    if (createdAtDiff !== 0) return createdAtDiff;

    // 作成日時が同じ場合はIDが小さいものを先にする
    return a.id - b.id;
  });
}
