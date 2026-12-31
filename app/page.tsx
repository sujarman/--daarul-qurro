
"use client";

import Image from "next/image";
import { useState } from "react";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
  { name: "Beranda", href: "#" },
  { name: "Profil", href: "#profil" },
  { name: "Visi & Misi", href: "#visi-misi" },
  { name: "Pendidikan", href: "#program" },
  { name: "Kegiatan", href: "#kegiatan" },
  { name: "Kontak", href: "#kontak" },
  { name: "Lokasi", href: "#lokasi" },
];

  return (
    <main className="min-h-screen bg-white text-gray-800">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">

          <a href="#" className="flex items-center gap-3">
            <Image
              src="/logo-daarul-qurro.jpg"
              alt="Logo Daarul Qurro'"
              width={55}
              height={55}
              className="rounded-full object-contain"
            />
            <div>
              <h1 className="text-lg font-bold text-green-900">
                DAARUL QURRO'
              </h1>
              <p className="text-xs tracking-widest text-green-700">
                SEMBALUN
              </p>
            </div>
          </a>

          {/* MENU DESKTOP */}
          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-green-800 transition hover:text-yellow-600"
              >
                {item.name}
              </a>
            ))}
          </nav>

          {/* TOMBOL DESKTOP */}
          <a
            href="#kontak"
            className="hidden rounded-full bg-green-800 px-5 py-2 text-sm font-semibold text-white transition hover:bg-green-900 md:block"
          >
            Hubungi Kami
          </a>

          {/* TOMBOL MENU HP */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            className="rounded-lg border border-green-200 px-3 py-2 text-2xl text-green-900 md:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* MENU MOBILE */}
        {menuOpen && (
          <nav className="border-t border-green-100 bg-white px-5 py-4 shadow-lg md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 font-medium text-green-900 transition hover:bg-green-50"
                >
                  {item.name}
                </a>
              ))}

              <a
                href="#kontak"
                onClick={() => setMenuOpen(false)}
                className="mt-2 rounded-full bg-green-800 px-5 py-3 text-center font-semibold text-white"
              >
                Hubungi Kami
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* HERO */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden bg-green-950">
        <Image
          src="/foto-utama.jpg"
          alt="Lingkungan Yayasan Daarul Qurro' Sembalun"
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/30" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24 md:py-32">
          <div className="text-center md:text-left">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[4px] text-yellow-400">
              Yayasan Pendidikan Islam
            </p>

            <h2 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Membangun Generasi
              <span className="block text-yellow-400">
                Qur'ani
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-green-100 md:mx-0 md:text-lg">
              Mewujudkan generasi yang berilmu, berakhlak mulia,
              dan mencintai Al-Qur'an.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4 md:justify-start">
              <a
                href="#profil"
                className="rounded-full bg-yellow-500 px-7 py-3 font-bold text-green-950 transition hover:bg-yellow-400"
              >
                Mengenal Yayasan
              </a>
              <a
                href="#kontak"
                className="rounded-full border border-white/50 px-7 py-3 font-semibold text-white transition hover:bg-white hover:text-green-900"
              >
                Hubungi Kami
              </a>
            </div>
          </div>
        </div>
      </section>

            {/* PROFIL */}
      <section id="profil" className="scroll-mt-24 bg-white px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-green-700">
              Tentang Kami
            </p>

            <h2 className="mt-3 text-3xl font-bold text-green-950 md:text-4xl">
              Mengenal Daarul Qurro'
            </h2>

            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-yellow-500" />
          </div>

          <div className="mt-10 rounded-3xl border border-green-100 bg-green-50 p-8 shadow-sm md:p-12">
            <p className="text-center text-lg leading-9 text-gray-700">
              Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro'
              Sembalun merupakan wadah pendidikan dan pembinaan
              generasi Qur'ani melalui pendidikan Al-Qur'an dan
              pendidikan formal.
            </p>

            <p className="mt-6 text-center text-lg leading-9 text-gray-700">
              Melalui lembaga pendidikan TPQ dan SMP Daarul Qurro',
              yayasan berupaya menanamkan kecintaan terhadap
              Al-Qur'an, membangun semangat menuntut ilmu, serta
              membentuk pribadi yang berakhlak mulia.
            </p>

            <p className="mt-6 text-center text-lg leading-9 text-gray-700">
              Kami berharap Daarul Qurro' dapat menjadi bagian
              dari ikhtiar bersama dalam melahirkan generasi
              yang mencintai Al-Qur'an, berilmu, dan memberikan
              manfaat bagi agama, masyarakat, dan bangsa.
            </p>
          </div>
        </div>
      </section>

      
{/* VISI, MISI, DAN TUJUAN */}
<section id="visi-misi" className="scroll-mt-24 bg-green-50 px-6 py-20">
  <div className="mx-auto max-w-7xl">

    {/* JUDUL */}
    <div className="mb-12 text-center">
      <p className="font-bold uppercase tracking-widest text-green-700">
        Arah Pendidikan Yayasan
      </p>
      <h2 className="mt-3 text-3xl font-bold text-green-950 md:text-4xl">
        Visi, Misi & Tujuan
      </h2>
      <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-yellow-500" />
    </div>

    {/* VISI */}
    <div className="rounded-3xl bg-green-900 p-8 text-center shadow-lg md:p-12">
      <h3 className="text-2xl font-bold text-yellow-400">
        Visi
      </h3>
      <p className="mx-auto mt-5 max-w-4xl text-lg leading-9 text-white">
        Terwujudnya generasi Qur'ani yang beriman, berilmu,
        berakhlak mulia, cinta Al-Qur'an, serta mampu memberikan
        manfaat bagi agama, masyarakat, dan bangsa.
      </p>
    </div>

    {/* MISI */}
    <div className="mt-10">
      <h3 className="mb-7 text-center text-2xl font-bold text-green-950">
        Misi Yayasan
      </h3>

      <div className="grid gap-5 md:grid-cols-2">
        {[
          "Menyelenggarakan pendidikan Al-Qur'an yang berkualitas untuk menumbuhkan kecintaan terhadap kitabullah.",
          "Membina peserta didik agar mampu membaca, memahami, menghafal, dan mengamalkan nilai-nilai Al-Qur'an.",
          "Menyelenggarakan pendidikan formal yang mengembangkan ilmu pengetahuan, keterampilan, dan karakter peserta didik.",
          "Menanamkan nilai-nilai keislaman, kedisiplinan, tanggung jawab, dan akhlakul karimah.",
          "Menciptakan lingkungan pendidikan yang Islami, nyaman, aman, dan mendukung perkembangan peserta didik.",
          "Membangun kerja sama dengan orang tua, masyarakat, dan berbagai pihak dalam mendukung pendidikan generasi Qur'ani."
        ].map((item, index) => (
          <div
            key={index}
            className="flex gap-4 rounded-2xl border border-green-100 bg-white p-6 shadow-sm"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-800 font-bold text-white">
              {index + 1}
            </div>
            <p className="leading-8 text-gray-700">{item}</p>
          </div>
        ))}
      </div>
    </div>

    {/* TUJUAN */}
    <div className="mt-10 rounded-3xl border border-yellow-200 bg-white p-8 text-center shadow-sm md:p-10">
      <h3 className="text-2xl font-bold text-green-900">
        Tujuan
      </h3>
      <p className="mx-auto mt-5 max-w-4xl text-lg leading-9 text-gray-700">
        Membentuk generasi yang dekat dengan Al-Qur'an,
        memiliki keimanan yang kuat, berpengetahuan luas,
        berakhlak mulia, mandiri, dan bermanfaat bagi
        lingkungan sekitarnya.
      </p>
    </div>

  </div>
</section>

      {/* PENDIDIKAN */}
      <section id="program" className="scroll-mt-24 bg-green-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-green-700">
              Pendidikan
            </p>
            <h2 className="mt-3 text-3xl font-bold text-green-950">
              Lembaga Pendidikan
            </h2>
            <p className="mt-4 text-gray-600">
              Lembaga pendidikan di bawah naungan Yayasan Daarul Qurro' Sembalun.
            </p>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="text-4xl">📖</div>
              <h3 className="mt-5 text-xl font-bold text-green-900">
                TPQ Daarul Qurro'
              </h3>
              <p className="mt-3 leading-7 text-gray-600">
                Lembaga pendidikan Al-Qur'an untuk pembelajaran dan pembinaan generasi Qur'ani.
              </p>
            </div>

            <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="text-4xl">🎓</div>
              <h3 className="mt-5 text-xl font-bold text-green-900">
                SMP Daarul Qurro'
              </h3>
              <p className="mt-3 leading-7 text-gray-600">
                Pendidikan tingkat Sekolah Menengah Pertama di lingkungan Yayasan Daarul Qurro' Sembalun.
              </p>
            </div>

            <div className="rounded-2xl border border-green-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="text-4xl">🌿</div>
              <h3 className="mt-5 text-xl font-bold text-green-900">
                Pembinaan Tahfidz
              </h3>
              <p className="mt-3 leading-7 text-gray-600">
                Pembinaan untuk menumbuhkan kecintaan terhadap Al-Qur'an dan semangat menghafalnya.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* KEGIATAN */}
      <section id="kegiatan" className="scroll-mt-24 px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="font-bold uppercase tracking-widest text-green-700">
            Dokumentasi
          </p>
          <h2 className="mt-3 text-3xl font-bold text-green-950">
            Kegiatan Yayasan
          </h2>
          <p className="mt-5 leading-8 text-gray-600">
            Berbagai informasi kegiatan, berita, dan dokumentasi
            pendidikan Daarul Qurro' Sembalun akan hadir di sini.
          </p>
          <div className="mt-10 rounded-2xl border-2 border-dashed border-green-200 bg-green-50 px-6 py-16">
            <div className="text-5xl">📷</div>
            <p className="mt-4 font-semibold text-green-900">
              Galeri kegiatan segera hadir
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Dokumentasi kegiatan yayasan akan ditambahkan kemudian.
            </p>
          </div>
        </div>
      </section>

      {/* KONTAK */}
      <section id="kontak" className="scroll-mt-24 bg-green-950 px-6 py-16 text-center text-white">
        <p className="font-bold uppercase tracking-widest text-yellow-400">
          Informasi
        </p>
        <h2 className="mt-3 text-3xl font-bold">
          Daarul Qurro' Sembalun
        </h2>
        <p className="mx-auto mt-5 max-w-xl leading-8 text-green-100">
          Yayasan Pendidikan Tahfidz Al-Qur'an
          <br />
          Sembalun, Lombok Timur, Nusa Tenggara Barat.
        </p>
        
<p className="mt-6 text-sm text-green-200">
  Hubungi pengurus Yayasan Daarul Qurro' Sembalun melalui WhatsApp.
</p>

<a
  href="https://wa.me/6287701165383"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-500 px-6 py-3 font-semibold text-white transition hover:bg-green-600"
>
  Hubungi WhatsApp
</a>

      </section>

      
{/* LOKASI */}
<section id="lokasi" className="scroll-mt-24 bg-green-50 px-6 py-20">
  <div className="mx-auto max-w-7xl">
    <div className="text-center">
      <p className="font-bold uppercase tracking-widest text-green-700">
        Temukan Kami
      </p>
      <h2 className="mt-3 text-3xl font-bold text-green-950">
        Lokasi Yayasan
      </h2>
      <p className="mt-4 text-gray-600">
        Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun
      </p>
    </div>

    <div className="mt-10 overflow-hidden rounded-2xl border border-green-200 bg-white shadow-lg">
      <iframe
        src="https://maps.google.com/maps?q=-8.3666094,116.5391567&z=18&output=embed"
        width="100%"
        height="400"
        style={{ border: 0 }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Lokasi Yayasan Daarul Qurro' Sembalun"
        className="w-full"
      />

      <div className="flex flex-col items-center justify-between gap-4 p-6 sm:flex-row">
        <div>
          <h3 className="font-bold text-green-950">
            Daarul Qurro' Sembalun
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            Sembalun, Lombok Timur, Nusa Tenggara Barat
          </p>
        </div>

        <a
          href="https://www.google.com/maps/place/Yayasan+Pendidikan+Tahfidz+Al-Qur'an+Daarul+Qurro'/@-8.3718528,116.5372108,15.5z/data=!4m6!3m5!1s0x2dcc2f142e374eab:0x6faed50176c5ba0!8m2!3d-8.3666094!4d116.5391567!16s%2Fg%2F11s4t66fq3?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-green-800 px-6 py-3 text-center font-semibold text-white transition hover:bg-green-900"
        >
          Buka Petunjuk Arah
        </a>
      </div>
    </div>
  </div>
</section>


      
{/* FOOTER */}
<footer className="bg-green-950 px-6 py-12 text-green-100">
  <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">

    {/* IDENTITAS YAYASAN */}
    <div>
      <div className="flex items-center gap-3">
        <Image
          src="/logo-daarul-qurro.jpg"
          alt="Logo Daarul Qurro'"
          width={60}
          height={60}
          className="rounded-full border-2 border-yellow-400 object-cover"
        />
        <div>
          <h3 className="text-xl font-bold text-white">
            DAARUL QURRO'
          </h3>
          <p className="text-sm tracking-widest text-yellow-400">
            SEMBALUN
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7">
        Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun.
      </p>

      <p className="mt-3 text-sm italic leading-6 text-yellow-300">
        Membangun Generasi Qur'ani, Berilmu dan Berakhlak Mulia.
      </p>
    </div>

    {/* NAVIGASI */}
    <div>
      <h3 className="mb-5 font-bold text-white">
        Navigasi Website
      </h3>
      <ul className="space-y-3 text-sm">
        <li><a href="#" className="hover:text-yellow-400">Beranda</a></li>
        <li><a href="#profil" className="hover:text-yellow-400">Profil Yayasan</a></li>
        <li><a href="#visi-misi" className="hover:text-yellow-400">Visi & Misi</a></li>
        <li><a href="#program" className="hover:text-yellow-400">Pendidikan</a></li>
        <li><a href="#kegiatan" className="hover:text-yellow-400">Kegiatan</a></li>
        <li><a href="#lokasi" className="hover:text-yellow-400">Lokasi</a></li>
      </ul>
    </div>

    {/* KONTAK */}
    <div>
      <h3 className="mb-5 font-bold text-white">
        Hubungi Kami
      </h3>
      <p className="text-sm leading-7">
        Sembalun, Lombok Timur,
        Nusa Tenggara Barat.
      </p>

      <a
        href="https://wa.me/6287701165383"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex rounded-full bg-green-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-600"
      >
        Hubungi WhatsApp
      </a>
    </div>

  </div>

  <div className="mx-auto mt-10 max-w-7xl border-t border-green-800 pt-6 text-center text-xs text-green-300">
    © 2026 Daarul Qurro' Sembalun. Seluruh Hak Cipta Dilindungi.
  </div>
</footer>


    </main>
  );
}
