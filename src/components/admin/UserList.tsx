"use client";

import { useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  admin: boolean;
  createdAt: string;
};

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ユーザー一覧を取得
  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch("/api/admin/users");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ?? "ユーザー一覧の取得に失敗しました。"
          );
        }

        setUsers(data.users);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "ユーザー一覧の取得に失敗しました。"
        );
      } finally {
        setLoading(false);
      }
    }

    void loadUsers();
  }, []);

  if (loading) {
    return (
      <p className="py-8 text-center text-gray-500">
        ユーザー一覧を読み込み中...
      </p>
    );
  }

  if (error) {
    return (
      <p className="py-8 text-center text-red-600">
        {error}
      </p>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">
          ユーザー一覧
        </h2>

        <p className="text-sm text-gray-500">
          {users.length} 人
        </p>
      </div>

      {users.length === 0 ? (
        <p className="py-8 text-center text-gray-500">
          登録ユーザーはいません。
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="whitespace-nowrap px-4 py-3">ID</th>
                <th className="whitespace-nowrap px-4 py-3">
                  ユーザー名
                </th>
                <th className="whitespace-nowrap px-4 py-3">
                  権限
                </th>
                <th className="whitespace-nowrap px-4 py-3">
                  登録日時
                </th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    {user.id}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 font-medium">
                    {user.name}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    {user.admin ? (
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                        管理者
                      </span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                        一般会員
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                    {new Date(user.createdAt).toLocaleString("ja-JP")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}