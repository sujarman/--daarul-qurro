
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { supabase } from "@/lib/supabase";

type News = {
  id: string;
  title: string;
  slug: string;
  content: string;
  image_url: string | null;
  published_at: string | null;
};

async function NewsList() {
  await connection();

  const { data: news, error } = await supabase
    .from("dq_news")
    .select("id, title, slug, content, image_url, published_at")
    .eq("status", "published")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
        Berita belum dapat dimuat. Silakan coba kembali nanti.
      </div>
    );
  }

  if (!news || news.length === 0) {
    return (
      <div className="rounded-xl bg-white p-10 text-center shadow-sm">
        <h2 className="text-xl font-bold text-green-950">
          Belum Ada Berita
        </h2>
        <p className="mt-3 text-gray-600">
          Berita dan kegiatan terbaru akan ditampilkan di halaman ini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {news.map((item: News) => (
        <article
          key={item.id}
          className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          {item.image_url && (
            <Link href={`/berita/${item.slug}`}>
              <div className="relative h-56 w-full">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </Link>
          )}

          <div className="p-6">
            <p className="text-xs font-semibold text-green-700">
              {item.published_at
                ? new Date(item.published_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : ""}
            </p>

            <h2 className="mt-3 text-xl font-bold text-green-950 hover:text-green-700">
              <Link href={`/berita/${item.slug}`}>
                {item.title}
              </Link>
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600">
              {item.content.slice(0, 180)}
              {item.content.length > 180 ? "..." : ""}
            </p>

            <Link
              href={`/berita/${item.slug}`}
              className="mt-5 inline-block font-semibold text-green-800 hover:text-green-600"
            >
              Baca Selengkapnya →
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function BeritaPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-green-950 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            DAARUL QURRO' SEMBALUN
          </Link>

          <Link
            href="/"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-green-950"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <section className="bg-green-900 px-5 py-16 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-green-200">
          Informasi dan Kegiatan
        </p>

        <h1 className="text-3xl font-bold md:text-5xl">
          Berita Daarul Qurro'
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-green-100">
          Informasi terbaru, kegiatan pendidikan, dan aktivitas Yayasan
          Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <Suspense
          fallback={
            <div className="rounded-xl bg-white p-10 text-center text-gray-600">
              Memuat berita...
            </div>
          }
        >
          <NewsList />
        </Suspense>
      </section>

      <footer className="bg-green-950 px-5 py-8 text-center text-sm text-green-100">
        © 2026 Daarul Qurro' Sembalun.
        Seluruh hak cipta dilindungi.
      </footer>
    </main>
  );
}
