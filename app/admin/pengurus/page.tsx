
"use client";

import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type BoardMember = {
  id: string;
  full_name: string;
  position: string;
  photo_url: string | null;
  bio: string | null;
  sort_order: number;
  is_published: boolean;
};

const emptyForm = {
  full_name: "",
  position: "",
  bio: "",
  sort_order: "0",
  is_published: false,
};

export default function AdminPengurus() {
  const router = useRouter();

  const [members, setMembers] = useState<BoardMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data, error } = await supabase
        .from("dq_admins")
        .select("id, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (error || !data || !data.is_active) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      loadMembers();
    }

    checkAdmin();
  }, [router]);

  async function loadMembers() {
    const { data, error } = await supabase
      .from("dq_board_members")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setMessage("Gagal memuat data: " + error.message);
    } else {
      setMembers(data || []);
    }

    setLoading(false);
  }

  function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;

    if (!file) {
      setPhoto(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      setMessage("File harus berupa gambar.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Ukuran foto maksimal 10 MB.");
      e.target.value = "";
      return;
    }

    setPhoto(file);
    setMessage("");
  }

  function resetForm() {
    setForm(emptyForm);
    setPhoto(null);
    setEditingId(null);
    setMessage("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      let photoUrl: string | null = null;

      if (editingId) {
        const existing = members.find((member) => member.id === editingId);
        photoUrl = existing?.photo_url || null;
      }

      if (photo) {
        const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
        const filePath = `pengurus/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("dq-media")
          .upload(filePath, photo, {
            upsert: false,
            contentType: photo.type,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("dq-media")
          .getPublicUrl(filePath);

        photoUrl = urlData.publicUrl;
      }

      const payload = {
        full_name: form.full_name.trim(),
        position: form.position.trim(),
        bio: form.bio.trim() || null,
        photo_url: photoUrl,
        sort_order: Number(form.sort_order) || 0,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from("dq_board_members")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;

        setMessage("Data pengurus berhasil diperbarui.");
      } else {
        const { error } = await supabase
          .from("dq_board_members")
          .insert(payload);

        if (error) throw error;

        setMessage("Data pengurus berhasil ditambahkan.");
      }

      resetForm();
      await loadMembers();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Terjadi kesalahan.";

      setMessage("Gagal menyimpan: " + errorMessage);
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(member: BoardMember) {
    setEditingId(member.id);
    setForm({
      full_name: member.full_name,
      position: member.position,
      bio: member.bio || "",
      sort_order: String(member.sort_order),
      is_published: member.is_published,
    });
    setPhoto(null);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(member: BoardMember) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus data ${member.full_name}?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("dq_board_members")
      .delete()
      .eq("id", member.id);

    if (error) {
      setMessage("Gagal menghapus: " + error.message);
      return;
    }

    if (editingId === member.id) resetForm();

    setMessage("Data pengurus berhasil dihapus.");
    await loadMembers();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-semibold text-green-900">
          Memuat data pengurus...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-5 py-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="font-semibold text-green-800 hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="mb-8 mt-6">
          <h1 className="text-3xl font-bold text-green-950">
            Kelola Pengurus
          </h1>
          <p className="mt-2 text-gray-600">
            Kelola informasi pengurus Yayasan Daarul Qurro' Sembalun.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-bold text-gray-900">
            {editingId ? "Edit Data Pengurus" : "Tambah Pengurus"}
          </h2>

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Nama Lengkap
            </label>
            <input
              required
              value={form.full_name}
              onChange={(e) =>
                setForm({ ...form, full_name: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="Masukkan nama lengkap"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Jabatan
            </label>
            <input
              required
              value={form.position}
              onChange={(e) =>
                setForm({ ...form, position: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="Contoh: Ketua Yayasan"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Profil Singkat
            </label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) =>
                setForm({ ...form, bio: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
              placeholder="Tuliskan profil singkat (opsional)"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Foto Pengurus (Opsional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-800"
            />
            <p className="mt-1 text-sm text-gray-500">
              Format gambar, maksimal 10 MB.
            </p>
          </div>

          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Urutan Tampilan
            </label>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) =>
                setForm({ ...form, sort_order: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900"
            />
          </div>

          <label className="flex items-center gap-3 text-gray-800">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm({ ...form, is_published: e.target.checked })
              }
              className="h-5 w-5"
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
              className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
            >
              {saving
                ? "Menyimpan..."
                : editingId
                  ? "Perbarui Pengurus"
                  : "Simpan Pengurus"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-800"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>

        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Daftar Pengurus
          </h2>

          {members.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500">
              Belum ada data pengurus.
            </div>
          ) : (
            <div className="space-y-4">
              {members.map((member) => (
                <article
                  key={member.id}
                  className="flex flex-col gap-5 rounded-xl bg-white p-5 shadow-sm sm:flex-row"
                >
                  {member.photo_url && (
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={member.photo_url}
                        alt={member.full_name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-green-950">
                      {member.full_name}
                    </h3>
                    <p className="font-semibold text-green-700">
                      {member.position}
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      Urutan: {member.sort_order}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {member.is_published ? "Tampil" : "Disembunyikan"}
                    </p>
                    {member.bio && (
                      <p className="mt-2 text-sm leading-6 text-gray-600">
                        {member.bio}
                      </p>
                    )}

                    <div className="mt-4 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(member)}
                        className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(member)}
                        className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-800"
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
