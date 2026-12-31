
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  activity_date: string | null;
  is_published: boolean;
};

export default function AdminGaleriPage() {
  const router = useRouter();

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [activityDate, setActivityDate] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

      if (error || !admin?.is_active) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      await loadGallery();
    }

    checkAdmin();
  }, [router]);

  async function loadGallery() {
    setLoading(true);

    const { data, error } = await supabase
      .from("dq_gallery")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal memuat galeri: " + error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setActivityDate("");
    setImage(null);
    setEditingId(null);
    setCurrentImage("");
    setIsPublished(false);

    const input = document.getElementById(
      "gallery-image"
    ) as HTMLInputElement | null;

    if (input) input.value = "";
  }

  function startEdit(item: GalleryItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || "");
    setActivityDate(item.activity_date || "");
    setCurrentImage(item.image_url);
    setIsPublished(item.is_published);
    setImage(null);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!title.trim()) {
      setMessage("Judul kegiatan wajib diisi.");
      return;
    }

    if (!editingId && !image) {
      setMessage("Silakan pilih foto kegiatan terlebih dahulu.");
      return;
    }

    if (image && !image.type.startsWith("image/")) {
      setMessage("File harus berupa gambar.");
      return;
    }

    if (image && image.size > 10 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 10 MB.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = currentImage;

      if (image) {
        const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
        const filePath = `galeri/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("dq-media")
          .upload(filePath, image, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrl } = supabase.storage
          .from("dq-media")
          .getPublicUrl(filePath);

        imageUrl = publicUrl.publicUrl;
      }

      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        image_url: imageUrl,
        activity_date: activityDate || null,
        is_published: isPublished,
      };

      if (editingId) {
        const { error } = await supabase
          .from("dq_gallery")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("dq_gallery")
          .insert(payload);

        if (error) throw error;
      }

      setMessage(
        editingId
          ? "Foto galeri berhasil diperbarui."
          : "Foto galeri berhasil ditambahkan."
      );

      resetForm();
      await loadGallery();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan galeri."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: GalleryItem) {
    const confirmed = window.confirm(
      `Hapus foto "${item.title}" dari galeri?`
    );

    if (!confirmed) return;

    setMessage("");

    const { error } = await supabase
      .from("dq_gallery")
      .delete()
      .eq("id", item.id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
      return;
    }

    if (editingId === item.id) resetForm();

    setMessage("Foto berhasil dihapus dari daftar galeri.");
    await loadGallery();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 text-gray-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-green-950">
              Kelola Galeri
            </h1>
            <p className="mt-2 text-gray-600">
              Foto kegiatan Daarul Qurro&apos; Sembalun
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push("/admin")}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold"
            >
              Dashboard
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white"
            >
              Keluar
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border bg-white p-6 shadow-sm"
        >
          <h2 className="mb-5 text-xl font-bold">
            {editingId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block font-semibold">
                Judul Kegiatan
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
                placeholder="Contoh: Kegiatan Pembelajaran Al-Qur'an"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Deskripsi Kegiatan
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
                placeholder="Ceritakan singkat kegiatan ini..."
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Tanggal Kegiatan
              </label>
              <input
                type="date"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Foto Kegiatan
              </label>
              <input
                id="gallery-image"
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900"
              />
              <p className="mt-1 text-sm text-gray-500">
                Format gambar, maksimal 10 MB.
                {editingId && " Kosongkan jika tidak ingin mengganti foto."}
              </p>

              {currentImage && !image && (
                <div className="mt-3">
                  <p className="mb-2 text-sm text-gray-600">
                    Foto saat ini:
                  </p>
                  <Image
                    src={currentImage}
                    alt="Foto galeri saat ini"
                    width={300}
                    height={200}
                    unoptimized
                    className="h-40 w-auto rounded-lg object-cover"
                  />
                </div>
              )}
            </div>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-5 w-5"
              />
              <span className="font-semibold">
                Tampilkan di website publik
              </span>
            </label>

            {message && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                {message}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-800 px-6 py-3 font-bold text-white disabled:opacity-50"
              >
                {saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Simpan Foto"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border px-6 py-3 font-semibold"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </div>
        </form>

        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold">
            Daftar Foto Galeri
          </h2>

          {loading ? (
            <p>Memuat galeri...</p>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white p-10 text-center text-gray-500">
              Belum ada foto galeri.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-xl border bg-white shadow-sm"
                >
                  <Image
                    src={item.image_url}
                    alt={item.title}
                    width={600}
                    height={400}
                    unoptimized
                    className="h-52 w-full object-cover"
                  />

                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.is_published
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {item.is_published ? "Terbit" : "Draft"}
                      </span>

                      {item.activity_date && (
                        <span className="text-xs text-gray-500">
                          {new Date(item.activity_date).toLocaleDateString(
                            "id-ID"
                          )}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold">{item.title}</h3>

                    {item.description && (
                      <p className="mt-2 text-sm text-gray-600">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => startEdit(item)}
                        className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(item)}
                        className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white"
                      >
                        Hapus
                      </button>
                    </div>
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
