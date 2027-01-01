
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Admin = {
  full_name: string;
  role: string;
};

type Menu = {
  title: string;
  description: string;
  icon: string;
  href: string;
  superAdminOnly?: boolean;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data, error } = await supabase
        .from("dq_admins")
        .select("full_name, role, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (error || !data || !data.is_active) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      setAdmin(data);
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="font-semibold text-green-900">
          Memeriksa akses admin...
        </p>
      </main>
    );
  }

  const allMenus: Menu[] = [
    {
      title: "Berita",
      description: "Kelola berita yayasan",
      icon: "📰",
      href: "/admin/berita",
    },
    {
      title: "Galeri",
      description: "Kelola foto kegiatan",
      icon: "🖼️",
      href: "/admin/galeri",
    },
    {
      title: "Pendidikan",
      description: "Kelola program pendidikan",
      icon: "📚",
      href: "/admin/pendidikan",
    },
    {
      title: "Pengumuman",
      description: "Kelola pengumuman",
      icon: "📢",
      href: "/admin/pengumuman",
    },
    {
      title: "Pengurus",
      description: "Informasi pengurus yayasan",
      icon: "👥",
      href: "/admin/pengurus",
    },
    {
      title: "Pengaturan",
      description: "Pengaturan website",
      icon: "⚙️",
      href: "/admin/pengaturan",
      superAdminOnly: true,
    },
{
  title: "Manajemen Akun",
  description: "Kelola akun dan hak akses admin",
  icon: "🔐",
  href: "/admin/akun",
  superAdminOnly: true,
},
  ];

  const menus = allMenus.filter(
    (menu) => !menu.superAdminOnly || admin?.role === "super_admin"
  );

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-green-950 px-6 py-5 text-white">
        <div>
          <h1 className="text-xl font-bold">
            Dashboard Daarul Qurro'
          </h1>
          <p className="mt-1 text-sm text-green-100">
            Panel Pengelola Yayasan
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-green-950 hover:bg-green-100"
        >
          Keluar
        </button>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Selamat datang,</p>
          <h2 className="mt-1 text-2xl font-bold text-green-950">
            {admin?.full_name}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Peran:{" "}
            {admin?.role === "super_admin" ? "Super Admin" : "Editor"}
          </p>
        </div>

        <h2 className="mb-5 text-xl font-bold text-gray-900">
          Menu Pengelolaan
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {menus.map((menu) => (
            <Link key={menu.title} href={menu.href}>
              <div className="h-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                <div className="text-3xl">{menu.icon}</div>

                <h3 className="mt-4 font-bold text-gray-900">
                  {menu.title}
                </h3>

                <p className="mt-2 text-sm text-gray-600">
                  {menu.description}
                </p>

                <p className="mt-4 text-xs font-semibold text-green-700">
                  Buka halaman →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
