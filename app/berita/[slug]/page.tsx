
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

type News = {
  id: string;
  title: string;
  slug: string;
  content: string;
  image_url: string | null;
  published_at: string | null;
};

async function DetailBeritaContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;

  const { data: news, error } = await supabase
    .from("dq_news")
    .select("id, title, slug, content, image_url, published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .not("published_at", "is", null)
    .maybeSingle();

  if (error || !news) {
    notFound();
  }

  const item = news as News;

  return (
    <article className="mx-auto max-w-4xl px-5 py-12">
      <Link
        href="/berita"
        className="text-sm font-semibold text-green-800 hover:underline"
      >
        ← Semua Berita
      </Link>

      <p className="mt-8 text-sm font-semibold text-green-700">
        {item.published_at
          ? new Date(item.published_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : ""}
      </p>

      <h1 className="mt-3 text-3xl font-bold leading-tight text-green-950 md:text-5xl">
        {item.title}
      </h1>

      {item.image_url && (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-2xl">
          <Image
            src={item.image_url}
            alt={item.title}
            fill
            unoptimized
            priority
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-gray-700">
        {item.content}
      </div>

      <div className="mt-12 border-t border-gray-200 pt-8">
        <Link
          href="/berita"
          className="inline-block rounded-lg bg-green-900 px-6 py-3 font-semibold text-white hover:bg-green-800"
        >
          ← Kembali ke Daftar Berita
        </Link>
      </div>
    </article>
  );
}

export default function DetailBerita({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-green-950 px-5 py-5 text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold">
            DAARUL QURRO' SEMBALUN
          </Link>

          <Link
            href="/berita"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-green-950"
          >
            Kembali ke Berita
          </Link>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl px-5 py-20 text-center text-gray-600">
            Memuat detail berita...
          </div>
        }
      >
        <DetailBeritaContent params={params} />
      </Suspense>

      <footer className="bg-green-950 px-5 py-8 text-center text-sm text-green-100">
        © 2026 Daarul Qurro' Sembalun. Seluruh hak cipta dilindungi.
      </footer>
    </main>
  );
}
