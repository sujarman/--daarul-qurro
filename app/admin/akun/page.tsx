
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type AdminAccount = {
  id: string;
  full_name: string;
  email: string;
  role: "super_admin" | "editor";
  is_active: boolean;
  created_at: string;
};

export default function AdminAccountsPage() {
  const router = useRouter();

  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"super_admin" | "editor">("editor");

  async function apiRequest(
    method: "GET" | "POST" | "PATCH",
    body?: Record<string, unknown>
  ) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/admin/login");
      throw new Error("Sesi login berakhir. Silakan login kembali.");
    }

    const response = await fetch("/api/admin-users", {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Permintaan gagal.");
    }

    return result;
  }

  async function loadAdmins() {
    setLoading(true);
    setErrorMessage("");

    try {
      const result = await apiRequest("GET");
      setAdmins(result.admins || []);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat akun admin."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmins();
  }, []);

  async function addAdmin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const result = await apiRequest("POST", {
        full_name: fullName,
        email,
        password,
        role,
      });

      setMessage(result.message);
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("editor");
      await loadAdmins();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal membuat akun."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateAdmin(
    id: string,
    updates: Record<string, unknown>
  ) {
    setMessage("");
    setErrorMessage("");

    try {
      const result = await apiRequest("PATCH", {
        id,
        ...updates,
      });

      setMessage(result.message);
      await loadAdmins();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memperbarui akun."
      );
    }
  }

  async function editAdmin(admin: AdminAccount) {
    const newName = window.prompt("Nama lengkap admin:", admin.full_name);
    if (newName === null) return;

    const cleanName = newName.trim();
    if (!cleanName) {
      setErrorMessage("Nama admin tidak boleh kosong.");
      return;
    }

    const newRole = window.prompt(
      "Masukkan peran: super_admin atau editor",
      admin.role
    );

    if (newRole === null) return;

    if (newRole !== "super_admin" && newRole !== "editor") {
      setErrorMessage("Peran harus super_admin atau editor.");
      return;
    }

    await updateAdmin(admin.id, {
      full_name: cleanName,
      role: newRole,
    });
  }

  async function toggleStatus(admin: AdminAccount) {
    const action = admin.is_active ? "menonaktifkan" : "mengaktifkan";

    if (
      !window.confirm(
        `Apakah Anda yakin ingin ${action} akun ${admin.full_name}?`
      )
    ) {
      return;
    }

    await updateAdmin(admin.id, {
      is_active: !admin.is_active,
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-green-900">
              Manajemen Akun Admin
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Kelola akun Super Admin dan Editor Daarul Qurro&apos;.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold hover:bg-gray-100"
          >
            Kembali ke Dashboard
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-800">
            {message}
          </div>
        )}

        {errorMessage && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-800">
            {errorMessage}
          </div>
        )}

        <section className="mb-8 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-green-900">
            Tambah Akun Admin
          </h2>

          <form onSubmit={addAdmin} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold">
                Nama Lengkap
              </label>
              <input
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-900 outline-none focus:border-green-700"
                placeholder="Nama admin"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Email Login
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-900 outline-none focus:border-green-700"
                placeholder="admin@email.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-gray-900 outline-none focus:border-green-700"
                placeholder="Minimal 8 karakter"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Peran Admin
              </label>
              <select
                value={role}
                onChange={(event) =>
                  setRole(event.target.value as "super_admin" | "editor")
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-900"
              >
                <option value="editor">Editor</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-800 px-6 py-3 font-bold text-white hover:bg-green-900 disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Tambah Akun Admin"}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-6">
            <h2 className="text-xl font-bold text-green-900">
              Daftar Akun Admin
            </h2>

            <button
              onClick={loadAdmins}
              disabled={loading}
              className="rounded-lg border px-4 py-2 font-semibold hover:bg-gray-100 disabled:opacity-50"
            >
              Muat Ulang
            </button>
          </div>

          {loading ? (
            <p className="p-6 text-gray-600">Memuat data admin...</p>
          ) : admins.length === 0 ? (
            <p className="p-6 text-gray-600">Belum ada akun admin.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="p-4">Nama dan Email</th>
                    <th className="p-4">Peran</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Tindakan</th>
                  </tr>
                </thead>

                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id} className="border-t">
                      <td className="p-4">
                        <div className="font-semibold">{admin.full_name}</div>
                        <div className="mt-1 text-gray-500">{admin.email}</div>
                      </td>

                      <td className="p-4">
                        {admin.role === "super_admin"
                          ? "Super Admin"
                          : "Editor"}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            admin.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {admin.is_active ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => editAdmin(admin)}
                            className="rounded-lg bg-blue-100 px-3 py-2 font-semibold text-blue-800 hover:bg-blue-200"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => toggleStatus(admin)}
                            className={`rounded-lg px-3 py-2 font-semibold ${
                              admin.is_active
                                ? "bg-red-100 text-red-800 hover:bg-red-200"
                                : "bg-green-100 text-green-800 hover:bg-green-200"
                            }`}
                          >
                            {admin.is_active ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
