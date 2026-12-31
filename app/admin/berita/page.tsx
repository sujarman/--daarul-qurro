
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type News = {
  id: string;
  title: string;
  slug: string;
  content: string;
  image_url: string | null;
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
};

export default function AdminBerita() {
  const router = useRouter();

  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [status, setStatus] = useState<"draft" | "published">("draft");

  useEffect(() => {
    async function checkAdminAccess() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("dq_admins")
        .select("id, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (adminError || !admin || !admin.is_active) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      setAuthorized(true);
      setCheckingAccess(false);
      await loadNews();
    }

    checkAdminAccess();
  }, [router]);

  async function loadNews() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("dq_news")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Gagal mengambil berita: " + error.message);
    } else {
      setNews(data ?? []);
    }

    setLoading(false);
  }

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setImageUrl("");
    setImageFile(null);
    setFileInputKey((key) => key + 1);
    setStatus("draft");
    setError("");
  }

  function editNews(item: News) {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setImageUrl(item.image_url ?? "");
    setImageFile(null);
    setFileInputKey((key) => key + 1);
    setStatus(item.status);
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveNews(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    let finalImageUrl = imageUrl.trim() || null;

    if (imageFile) {
      if (!imageFile.type.startsWith("image/")) {
        setError("File harus berupa gambar.");
        setSaving(false);
        return;
      }

      if (imageFile.size > 10 * 1024 * 1024) {
        setError("Ukuran foto maksimal 10 MB.");
        setSaving(false);
        return;
      }

      const extension =
        imageFile.name.split(".").pop()?.toLowerCase() || "jpg";

      const filePath = `berita/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("dq-media")
        .upload(filePath, imageFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: imageFile.type,
        });

      if (uploadError) {
        setError("Gagal mengunggah foto: " + uploadError.message);
        setSaving(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("dq-media")
        .getPublicUrl(filePath);

      finalImageUrl = publicUrlData.publicUrl;
    }

    const now = new Date().toISOString();

    const payload = {
      title: title.trim(),
      slug: makeSlug(title),
      content: content.trim(),
      image_url: finalImageUrl,
      status,
      published_at:
        status === "published" ? now : null,
      updated_at: now,
    };

    const result = editingId
      ? await supabase
          .from("dq_news")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("dq_news")
          .insert(payload);

    if (result.error) {
      setError("Gagal menyimpan berita: " + result.error.message);
    } else {
      resetForm();
      await loadNews();
    }

    setSaving(false);
  }

  async function deleteNews(id: string) {
    const confirmed = window.confirm(
      "Yakin ingin menghapus berita ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("dq_news")
      .delete()
      .eq("id", id);

    if (error) {
      setError("Gagal menghapus berita: " + error.message);
    } else {
      await loadNews();
    }
  }

  if (checkingAccess || !authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-medium text-gray-700">
          Memeriksa akses admin...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-green-950 px-6 py-5 text-white">
        <div>
          <h1 className="text-xl font-bold">Kelola Berita</h1>
          <p className="mt-1 text-sm text-green-100">
            Berita dan kegiatan Daarul Qurro'
          </p>
        </div>

        <Link
          href="/admin"
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-green-950"
        >
          Kembali ke Dashboard
        </Link>
      </header>

      <section className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-green-950">
            {editingId ? "Edit Berita" : "Tambah Berita"}
          </h2>

          <form onSubmit={saveNews} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Judul Berita
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
                placeholder="Masukkan judul berita"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Isi Berita
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={7}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
                placeholder="Tuliskan isi berita..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Unggah Foto Berita
              </label>

              <input
                key={fileInputKey}
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImageFile(e.target.files?.[0] ?? null)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
              />

              <p className="mt-1 text-xs text-gray-500">
                Pilih foto dari komputer. Ukuran maksimal 10 MB.
              </p>

              {imageFile && (
                <p className="mt-2 text-sm font-medium text-green-700">
                  Foto dipilih: {imageFile.name}
                </p>
              )}

              <label className="mb-2 mt-4 block text-sm font-semibold text-gray-800">
                Atau gunakan URL Foto
              </label>

              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
                placeholder="https://..."
              />

              <p className="mt-1 text-xs text-gray-500">
                Jika memilih foto dari komputer, foto tersebut akan digunakan.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Status Berita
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

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan Berita"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-green-950">
            Daftar Berita
          </h2>

          {loading ? (
            <p className="text-gray-600">Memuat berita...</p>
          ) : news.length === 0 ? (
            <p className="text-gray-600">
              Belum ada berita. Silakan tambahkan berita pertama.
            </p>
          ) : (
            <div className="space-y-4">
              {news.map((item) => (
                <article
                  key={item.id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-900">
                        {item.title}
                      </h3>

                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="mt-3 max-h-52 w-auto rounded-lg object-cover"
                        />
                      )}

                      <p className="mt-2 text-sm text-gray-600">
                        {item.content.slice(0, 180)}
                        {item.content.length > 180 ? "..." : ""}
                      </p>

                      <p className="mt-3 text-xs font-semibold text-green-700">
                        {item.status === "published"
                          ? "Diterbitkan"
                          : "Draft"}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => editNews(item)}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteNews(item.id)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
