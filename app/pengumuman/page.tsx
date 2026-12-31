
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Announcement = {
  id: string;
  title: string;
  content: string;
  published_at: string;
};

async function AnnouncementList() {
  await connection();

  const { data, error } = await supabase
    .from("dq_announcements")
    .select("id, title, content, published_at")
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
        Pengumuman belum dapat dimuat. Silakan coba beberapa saat lagi.
      </div>
    );
  }

  const announcements = (data || []) as Announcement[];

  if (announcements.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-green-200 bg-green-50 px-6 py-16 text-center">
        <div className="text-5xl">📢</div>
        <h2 className="mt-4 text-xl font-bold text-green-950">
          Belum Ada Pengumuman
        </h2>
        <p className="mt-2 text-gray-600">
          Informasi dan pengumuman yayasan akan ditampilkan di halaman ini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {announcements.map((item) => (
        <article
          key={item.id}
          className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8"
        >
          <p className="text-sm font-semibold text-green-700">
            {new Date(item.published_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <h2 className="mt-3 text-xl font-bold text-green-950 sm:text-2xl">
            {item.title}
          </h2>

          <div className="mt-5 whitespace-pre-wrap leading-8 text-gray-700">
            {item.content}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function PengumumanPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-green-950 px-6 py-16 text-center text-white">
        <p className="font-semibold uppercase tracking-widest text-yellow-400">
          Daarul Qurro' Sembalun
        </p>

        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
          Pengumuman Yayasan
        </h1>

        <p className="mx-auto mt-4 max-w-2xl leading-7 text-green-100">
          Informasi kegiatan, pendidikan, dan pemberitahuan resmi
          Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun.
        </p>
      </header>

      <section className="mx-auto max-w-4xl px-5 py-12">
        <Link
          href="/"
          className="mb-8 inline-block font-semibold text-green-700 hover:underline"
        >
          ← Kembali ke Beranda
        </Link>

        <Suspense
          fallback={
            <p className="py-12 text-center text-gray-500">
              Memuat pengumuman...
            </p>
          }
        >
          <AnnouncementList />
        </Suspense>
      </section>
    </main>
  );
}
