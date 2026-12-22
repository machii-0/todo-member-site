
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

  // 編集中のユーザーID
  const [editingUserId, setEditingUserId] = useState<number | null>(null);

  // 編集フォーム
  const [editName, setEditName] = useState("");
  const [editAdmin, setEditAdmin] = useState(false);

  // 保存中の状態
  const [saving, setSaving] = useState(false);
  //検索
  const [searchName, setSearchName] = useState("");
  //並び替え
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("oldest");
  //権限ヒィルター
  const [roleFilter, setRoleFilter] = useState<
    "all" | "member" | "admin"
  >("all");

  // ユーザー一覧取得
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch("/api/admin/users");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "ユーザー一覧の取得に失敗しました。");
        }

        setUsers(data.users);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "ユーザー一覧の取得に失敗しました。"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // 編集フォームを開く
  const handleEdit = (user: User) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditAdmin(user.admin);
    setError("");
  };

  // 編集をキャンセル
  const handleCancel = () => {
    setEditingUserId(null);
    setEditName("");
    setEditAdmin(false);
    setError("");
  };

  // ユーザー情報を保存
  const handleSave = async (id: number) => {
    const name = editName.trim();

    if (!name) {
      setError("ユーザー名を入力してください。");
      return;
    }

    if (name.length > 100) {
      setError("ユーザー名は100文字以内で入力してください。");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          admin: editAdmin,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ユーザー情報の更新に失敗しました。");
      }

      // 一覧のユーザー情報を更新
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === id ? data.user : user
        )
      );

      setEditingUserId(null);
      setEditName("");
      setEditAdmin(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ユーザー情報の更新に失敗しました。"
      );
    } finally {
      setSaving(false);
    }
  };

  // ユーザー削除
  const handleDelete = async (user: User) => {
    const confirmed = window.confirm(
      `ユーザー「${user.name}」を削除しますか？\n\nこのユーザーのTODOリストとTODOも削除されます。`
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "ユーザーの削除に失敗しました。");
      }

      // 一覧から削除したユーザーを取り除く
      setUsers((prevUsers) =>
        prevUsers.filter((item) => item.id !== user.id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ユーザーの削除に失敗しました。"
      );
    }
  };

  // ユーザー名と権限で検索
  const filteredUsers = users.filter((user) => {
    const matchesName = user.name
      .toLowerCase()
      .includes(searchName.trim().toLowerCase());

    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "admin" && user.admin) ||
      (roleFilter === "member" && !user.admin);

    return matchesName && matchesRole;
  });

  // 検索結果を並び替え
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (sortOrder === "newest") {
      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    }

    return (
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
    );
  });

  // ユーザー数の集計
  const adminCount = users.filter((user) => user.admin).length;
  const memberCount = users.filter((user) => !user.admin).length;

  if (loading) {
    return <p className="text-gray-500">ユーザー一覧を読み込んでいます...</p>;
  }

  return (
    <div>
      {/* ユーザー一覧の見出し */}
      <h2 className="mb-4 text-center text-lg font-bold text-gray-800">
        ユーザー一覧
      </h2>
      {/* <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-500">総ユーザー数</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {users.length}
            <span className="ml-1 text-sm font-normal">人</span>
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-600">管理者</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">
            {adminCount}
            <span className="ml-1 text-sm font-normal">人</span>
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">一般会員</p>
          <p className="mt-2 text-2xl font-bold text-gray-800">
            {memberCount}
            <span className="ml-1 text-sm font-normal">人</span>
          </p>
        </div>
      </div> */}

      {/* 検索・並び替え・ユーザー数 */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-1 sm:items-center">
          {/* ユーザー検索 */}
          <input
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="ユーザー名で検索"
            maxLength={100}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500 sm:flex-1"
          />

          {/* 並び替え */}
          <div className="flex shrink-0 items-center gap-3">
            <label htmlFor="user-sort" className="text-sm text-gray-600">
              登録日時：
            </label>

            <select
              id="user-sort"
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value as "newest" | "oldest")
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="newest">新しい順</option>
              <option value="oldest">古い順</option>
            </select>
          </div>
        </div>
        {/* 権限フィルター */}
        <div className="flex shrink-0 items-center gap-2">
          <label htmlFor="role-filter" className="text-sm text-gray-600">
            権限：
          </label>

          <select
            id="role-filter"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "all" | "member" | "admin")
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="all">すべて</option>
            <option value="member">一般会員</option>
            <option value="admin">管理者</option>
          </select>
        </div>

        <span className="shrink-0 text-sm text-gray-500 sm:text-right">
          {sortedUsers.length} / {users.length} 人
        </span>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {filteredUsers.length === 0 ? (
        <p className="text-gray-500">
          {users.length === 0
            ? "ユーザーが登録されていません。"
            : "該当するユーザーが見つかりません。"}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-gray-600">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">ユーザー名</th>
                <th className="px-4 py-3">権限</th>
                <th className="px-4 py-3">登録日時</th>
                <th className="px-4 py-3">操作</th>
              </tr>
            </thead>

            <tbody>
              {sortedUsers.map((user) => (
                <tr key={user.id} className="border-b">
                  <td className="px-4 py-3">{user.id}</td>

                  <td className="px-4 py-3">
                    {editingUserId === user.id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={100}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    ) : (
                      <span className="font-medium text-gray-800">
                        {user.name}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    {editingUserId === user.id ? (
                      <select
                        value={editAdmin ? "admin" : "user"}
                        onChange={(e) =>
                          setEditAdmin(e.target.value === "admin")
                        }
                        className="rounded-lg border border-gray-300 px-3 py-2"
                      >
                        <option value="user">一般会員</option>
                        <option value="admin">管理者</option>
                      </select>
                    ) : (
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                          user.admin
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {user.admin ? "管理者" : "一般会員"}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-gray-600">
                    {new Date(user.createdAt).toLocaleString("ja-JP")}
                  </td>

                  <td className="px-4 py-3">
                    {editingUserId === user.id ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSave(user.id)}
                          disabled={saving}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {saving ? "保存中..." : "保存"}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancel}
                          disabled={saving}
                          className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                        >
                          キャンセル
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(user)}
                          className="rounded-lg border border-blue-600 px-3 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50"
                        >
                          編集
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          className="rounded-lg border border-red-600 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          削除
                        </button>
                      </div>
                    )}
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
