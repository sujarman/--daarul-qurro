
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

type Education = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export default function AdminPendidikan() {
  const router = useRouter();

  const [items, setItems] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState("");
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

      loadEducation();
    }

    checkAdmin();
  }, [router]);

  async function loadEducation() {
    setLoading(true);

    const { data, error } = await supabase
      .from("dq_education")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setMessage("Gagal memuat data: " + error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setSortOrder("0");
    setIsPublished(true);
    setImageFile(null);
    setCurrentImage("");
    setEditingId(null);
    setMessage("");

    const fileInput = document.getElementById(
      "education-image"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    let imageUrl = currentImage || null;

    if (imageFile) {
      if (!imageFile.type.startsWith("image/")) {
        setMessage("File harus berupa gambar.");
        setSaving(false);
        return;
      }

      if (imageFile.size > 10 * 1024 * 1024) {
        setMessage("Ukuran gambar maksimal 10 MB.");
        setSaving(false);
        return;
      }

      const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `pendidikan/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("dq-media")
        .upload(filePath, imageFile);

      if (uploadError) {
        setMessage("Gagal mengunggah foto: " + uploadError.message);
        setSaving(false);
        return;
      }

      const { data: publicUrl } = supabase.storage
        .from("dq-media")
        .getPublicUrl(filePath);

      imageUrl = publicUrl.publicUrl;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      image_url: imageUrl,
      sort_order: Number(sortOrder) || 0,
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    };

    let error;

    if (editingId) {
      const result = await supabase
        .from("dq_education")
        .update(payload)
        .eq("id", editingId);

      error = result.error;
    } else {
      const result = await supabase
        .from("dq_education")
        .insert(payload);

      error = result.error;
    }

    if (error) {
      setMessage("Gagal menyimpan: " + error.message);
    } else {
      setMessage("Program pendidikan berhasil disimpan.");
      resetForm();
      await loadEducation();
    }

    setSaving(false);
  }

  function handleEdit(item: Education) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || "");
    setSortOrder(String(item.sort_order));
    setIsPublished(item.is_published);
    setCurrentImage(item.image_url || "");
    setImageFile(null);
    setMessage("");

    const fileInput = document.getElementById(
      "education-image"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus program pendidikan ini?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("dq_education")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
    } else {
      setMessage("Program pendidikan berhasil dihapus.");

      if (editingId === id) resetForm();

      await loadEducation();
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
            Kelola Pendidikan
          </h1>
          <p className="mt-2 text-gray-600">
            Kelola informasi program pendidikan Daarul Qurro' Sembalun.
          </p>
        </div>

        <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-green-950">
            {editingId ? "Edit Program Pendidikan" : "Tambah Program Pendidikan"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <label className="mb-2 block font-semibold">
                Nama Program Pendidikan
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: TPQ Daarul Qurro'"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Deskripsi Program
              </label>
              <textarea
                required
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tuliskan informasi program pendidikan..."
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-green-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Foto Program (Opsional)
              </label>
              <input
                id="education-image"
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 p-3"
              />

              {currentImage && !imageFile && (
                <div className="mt-3">
                  <p className="mb-2 text-sm text-gray-600">
                    Foto saat ini:
                  </p>
                  <Image
                    src={currentImage}
                    alt="Foto program pendidikan"
                    width={300}
                    height={180}
                    unoptimized
                    className="h-40 w-auto rounded-lg object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Urutan Tampilan
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
              <p className="mt-1 text-xs text-gray-500">
                Angka lebih kecil akan ditampilkan lebih dahulu.
              </p>
            </div>

            <label className="flex items-center gap-3 font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-5 w-5 accent-green-700"
              />
              Tampilkan di website publik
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
                className="rounded-lg bg-green-800 px-6 py-3 font-bold text-white hover:bg-green-900 disabled:opacity-50"
              >
                {saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Simpan Program"}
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
            Daftar Program Pendidikan
          </h2>

          {loading ? (
            <p className="mt-5 text-gray-500">Memuat program pendidikan...</p>
          ) : items.length === 0 ? (
            <div className="mt-5 rounded-xl border-2 border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">
              Belum ada program pendidikan.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border bg-white p-5 shadow-sm"
                >
                  {item.image_url && (
                    <Image
                      src={item.image_url}
                      alt={item.title}
                      width={700}
                      height={350}
                      unoptimized
                      className="mb-4 h-52 w-full rounded-lg object-cover"
                    />
                  )}

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-green-950">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Urutan: {item.sort_order}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.is_published
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {item.is_published ? "Tampil" : "Disembunyikan"}
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-gray-700">
                    {item.description}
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
