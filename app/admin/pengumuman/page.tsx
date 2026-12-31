
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Announcement = {
  id: string;
  title: string;
  content: string;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
};

export default function AdminPengumuman() {
  const router = useRouter();

  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin, error } = await supabase
        .from("dq_admins")
        .select("id, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (error || !admin || !admin.is_active) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      loadAnnouncements();
    }

    checkAdmin();
  }, [router]);

  async function loadAnnouncements() {
    setLoading(true);

    const { data, error } = await supabase
      .from("dq_announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal memuat pengumuman: " + error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  }

  function resetForm() {
    setTitle("");
    setContent("");
    setStatus("draft");
    setEditingId(null);
    setMessage("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const now = new Date().toISOString();

    const payload = {
      title: title.trim(),
      content: content.trim(),
      status,
      published_at: status === "published" ? now : null,
      updated_at: now,
    };

    let error;

    if (editingId) {
      const result = await supabase
        .from("dq_announcements")
        .update(payload)
        .eq("id", editingId);

      error = result.error;
    } else {
      const result = await supabase
        .from("dq_announcements")
        .insert(payload);

      error = result.error;
    }

    if (error) {
      setMessage("Gagal menyimpan: " + error.message);
    } else {
      setMessage("Pengumuman berhasil disimpan.");
      resetForm();
      await loadAnnouncements();
    }

    setSaving(false);
  }

  function handleEdit(item: Announcement) {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setStatus(item.status);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus pengumuman ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("dq_announcements")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
    } else {
      setMessage("Pengumuman berhasil dihapus.");
      if (editingId === id) resetForm();
      await loadAnnouncements();
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="font-semibold text-green-700 hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-green-950">
            Kelola Pengumuman
          </h1>
          <p className="mt-2 text-gray-600">
            Buat dan kelola informasi untuk santri, wali santri, dan masyarakat.
          </p>
        </div>

        <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-green-950">
            {editingId ? "Edit Pengumuman" : "Tambah Pengumuman"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <label className="mb-2 block font-semibold">
                Judul Pengumuman
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Jadwal Kegiatan Santri"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Isi Pengumuman
              </label>
              <textarea
                required
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tuliskan isi pengumuman di sini..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Status Pengumuman
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "draft" | "published")
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
              >
                <option value="draft">Simpan sebagai Draft</option>
                <option value="published">Terbitkan</option>
              </select>
            </div>

            {message && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                {message}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-800 px-6 py-3 font-bold text-white hover:bg-green-900 disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Pengumuman"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-green-950">
            Daftar Pengumuman
          </h2>

          {loading ? (
            <p className="mt-5 text-gray-500">Memuat pengumuman...</p>
          ) : items.length === 0 ? (
            <div className="mt-5 rounded-xl border-2 border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
              Belum ada pengumuman.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-green-950">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(item.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.status === "published"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {item.status === "published" ? "Terbit" : "Draft"}
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-gray-700">
                    {item.content}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      Hapus
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
