

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";


type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  activity_date: string | null;
};
type EducationItem = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  sort_order: number;
};

type BoardMember = {
  id: string;
  full_name: string;
  position: string;
  photo_url: string | null;
  bio: string | null;
  sort_order: number;
};
type WebsiteSettings = {
  nama_yayasan: string;
  deskripsi_yayasan: string;
  alamat: string;
  whatsapp: string;
  instagram: string;
  google_maps: string;
};

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
const [galleryLoading, setGalleryLoading] = useState(true);
const [educationItems, setEducationItems] = useState<EducationItem[]>([]);
const [educationLoading, setEducationLoading] = useState(true);
const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
const [boardLoading, setBoardLoading] = useState(true);
const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>({
  nama_yayasan: "Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun",
  deskripsi_yayasan: "",
  alamat: "Sembalun, Lombok Timur, Nusa Tenggara Barat",
  whatsapp: "6287701165383",
  instagram: "https://www.instagram.com/tpq.daarulqurro/",
  google_maps: "https://www.google.com/maps/place/Yayasan+Pendidikan+Tahfidz+Al-Qur'an+Daarul+Qurro'/@-8.3718528,116.5372108,15.5z/data=!4m6!3m5!1s0x2dcc2f142e374eab:0x6faed50176c5ba0!8m2!3d-8.3666094!4d116.5391567!16s%2Fg%2F11s4t66fq3",
});
useEffect(() => {
  async function loadGallery() {
    const { data, error } = await supabase
      .from("dq_gallery")
      .select("id, title, description, image_url, activity_date")
      .eq("is_published", true)
      .order("activity_date", { ascending: false });

    if (error) {
      console.error("Gagal memuat galeri:", error.message);
    } else {
      setGalleryItems(data || []);
    }

    setGalleryLoading(false);
  }

  loadGallery();
}, []);

useEffect(() => {
  async function loadEducation() {
    const { data, error } = await supabase
      .from("dq_education")
      .select("id, title, description, image_url, sort_order")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Gagal memuat pendidikan:", error.message);
    } else {
      setEducationItems(data || []);
    }

    setEducationLoading(false);
  }

  loadEducation();
}, []);

useEffect(() => {
  async function loadBoardMembers() {
    const { data, error } = await supabase
      .from("dq_board_members")
      .select("id, full_name, position, photo_url, bio, sort_order")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("Gagal memuat pengurus:", error.message);
    } else {
      setBoardMembers(data || []);
    }

    setBoardLoading(false);
  }

  loadBoardMembers();
}, []);
useEffect(() => {
  async function loadWebsiteSettings() {
    const { data, error } = await supabase
      .from("dq_settings")
      .select("setting_key, setting_value");

    if (error) {
      console.error("Gagal memuat pengaturan website:", error.message);
      return;
    }

    if (data) {
      const savedSettings = Object.fromEntries(
        data.map((item) => [item.setting_key, item.setting_value])
      );

      setWebsiteSettings((current) => ({
        ...current,
        ...savedSettings,
      }));
    }
  }

  loadWebsiteSettings();
}, []);

  

const navItems = [
  { name: "Beranda", href: "#" },
  { name: "Profil", href: "#profil" },
  { name: "Visi & Misi", href: "#visi-misi" },
  { name: "Pengurus", href: "#pengurus" },
  { name: "Pendidikan", href: "#program" },
  { name: "Berita & Kegiatan", href: "/berita" },
  { name: "Pengumuman", href: "/pengumuman" },
  { name: "Dokumentasi", href: "#kegiatan" },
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
{/* PENGURUS YAYASAN */}
<section id="pengurus" className="bg-white px-6 py-20">
  <div className="mx-auto max-w-7xl">
    <div className="mb-12 text-center">
      <p className="font-semibold uppercase tracking-widest text-green-700">
        Pengelola Yayasan
      </p>

      <h2 className="mt-3 text-3xl font-bold text-green-950 md:text-4xl">
        Struktur Pengurus Yayasan
      </h2>

      <p className="mx-auto mt-4 max-w-2xl leading-8 text-gray-600">
        Para pengurus yang berperan dalam mengelola dan mendukung
        kegiatan pendidikan Yayasan Daarul Qurro' Sembalun.
      </p>
    </div>

    {boardLoading ? (
      <p className="text-center text-gray-500">
        Memuat data pengurus...
      </p>
    ) : boardMembers.length === 0 ? (
      <p className="text-center text-gray-500">
        Informasi pengurus yayasan akan segera ditampilkan.
      </p>
    ) : (
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {boardMembers.map((member) => (
          <div
            key={member.id}
            className="overflow-hidden rounded-2xl border border-green-100 bg-white text-center shadow-sm"
          >
            {member.photo_url ? (
              <div className="relative h-72 w-full bg-gray-100">
                <Image
                  src={member.photo_url}
                  alt={member.full_name}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center bg-green-50">
                <span className="text-6xl text-green-800">
                  {member.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}

            <div className="p-6">
              <h3 className="text-xl font-bold text-green-950">
                {member.full_name}
              </h3>

              <p className="mt-2 font-semibold text-yellow-700">
                {member.position}
              </p>

              {member.bio && (
                <p className="mt-4 leading-7 text-gray-600">
                  {member.bio}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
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

    {educationLoading ? (
      <p className="mt-12 text-center text-gray-600">
        Memuat informasi pendidikan...
      </p>
    ) : educationItems.length === 0 ? (
      <p className="mt-12 text-center text-gray-600">
        Informasi pendidikan segera hadir.
      </p>
    ) : (
      <div className="mt-12 grid gap-7 md:grid-cols-3">
        {educationItems.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-green-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            {item.image_url && (
              <div className="relative mb-5 h-44 w-full overflow-hidden rounded-xl">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}

            <h3 className="text-xl font-bold text-green-900">
              {item.title}
            </h3>

            <p className="mt-3 leading-7 text-gray-600">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    )}
  </div>
</section>


      

{/* KEGIATAN */}
<section id="kegiatan" className="scroll-mt-24 bg-white px-6 py-20">
  <div className="mx-auto max-w-7xl">

    <div className="text-center">
      <p className="font-bold uppercase tracking-widest text-green-700">
        Dokumentasi
      </p>

      <h2 className="mt-3 text-3xl font-bold text-green-950 md:text-4xl">
        Kegiatan Yayasan
      </h2>

      <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-yellow-500" />

      <p className="mx-auto mt-5 max-w-3xl leading-8 text-gray-600">
        Berbagai kegiatan pendidikan, pembinaan santri, pembelajaran
        Al-Qur'an, serta aktivitas Yayasan Pendidikan Tahfidz Al-Qur'an
        Daarul Qurro' Sembalun.
      </p>
    </div>

    {galleryLoading ? (
      <div className="mt-12 py-12 text-center text-gray-500">
        Memuat dokumentasi kegiatan...
      </div>
    ) : galleryItems.length === 0 ? (
      <div className="mt-12 rounded-2xl border-2 border-dashed border-green-200 bg-green-50 px-6 py-16 text-center">
        <div className="text-5xl">📷</div>
        <p className="mt-4 text-lg font-bold text-green-900">
          Dokumentasi Kegiatan Segera Hadir
        </p>
        <p className="mt-2 text-sm text-gray-500">
          Dokumentasi kegiatan yayasan akan ditampilkan di sini.
        </p>
      </div>
    ) : (
      <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {galleryItems.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative h-64 w-full">
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            <div className="p-6">
              {item.activity_date && (
                <p className="text-sm font-medium text-green-700">
                  {new Date(
                    item.activity_date + "T12:00:00"
                  ).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}

              <h3 className="mt-2 text-xl font-bold text-green-950">
                {item.title}
              </h3>

              {item.description && (
                <p className="mt-3 leading-7 text-gray-600">
                  {item.description}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    )}

  </div>
</section>



      
{/* KONTAK */}
<section
  id="kontak"
  className="scroll-mt-24 bg-green-950 px-6 py-16 text-center text-white"
>
  <p className="font-bold uppercase tracking-widest text-yellow-400">
    Informasi
  </p>

  <h2 className="mt-3 text-3xl font-bold">
    {websiteSettings.nama_yayasan}
  </h2>

  <p className="mx-auto mt-5 max-w-xl leading-8 text-green-100">
    {websiteSettings.deskripsi_yayasan ||
      "Yayasan Pendidikan Tahfidz Al-Qur'an"}
    <br />
    {websiteSettings.alamat}
  </p>

  <p className="mt-6 text-sm text-green-200">
    Hubungi pengurus yayasan melalui WhatsApp.
  </p>

  <a
    href={`https://wa.me/${websiteSettings.whatsapp.replace(/\D/g, "")}`}
    target="_blank"
    rel="noopener noreferrer"
    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-500 px-6 py-3 font-semibold text-white transition hover:bg-green-600"
  >
    Hubungi WhatsApp
  </a>

  {websiteSettings.instagram && (
    <div className="mt-5">
      <a
        href={websiteSettings.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className="text-green-100 underline hover:text-yellow-400"
      >
        Instagram Daarul Qurro'
      </a>
    </div>
  )}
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
        {websiteSettings.nama_yayasan}
      </p>
    </div>

    <div className="mt-10 overflow-hidden rounded-2xl border border-green-200 bg-white shadow-lg">
      <iframe
        src={`https://maps.google.com/maps?q=${encodeURIComponent(
          websiteSettings.google_maps
        )}&output=embed`}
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
            {websiteSettings.alamat}
          </p>
        </div>

        <a
          href={websiteSettings.google_maps}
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
