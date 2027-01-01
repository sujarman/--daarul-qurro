
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Setting = {
  setting_key: string;
  setting_value: string;
};

const defaultSettings = [
  {
    key: "nama_yayasan",
    label: "Nama Yayasan",
    value: "Yayasan Pendidikan Tahfidz Al-Qur'an Daarul Qurro' Sembalun",
  },
  {
    key: "deskripsi_yayasan",
    label: "Deskripsi Yayasan",
    value: "",
  },
  {
    key: "alamat",
    label: "Alamat Yayasan",
    value: "Sembalun, Lombok Timur, Nusa Tenggara Barat",
  },
  {
    key: "whatsapp",
    label: "Nomor WhatsApp",
    value: "6287701165383",
  },
  {
    key: "instagram",
    label: "Instagram",
    value: "https://www.instagram.com/tpq.daarulqurro/",
  },
  {
    key: "google_maps",
    label: "Tautan Google Maps",
    value:
      "https://www.google.com/maps/place/Yayasan+Pendidikan+Tahfidz+Al-Qur'an+Daarul+Qurro'/@-8.3718528,116.5372108,15.5z/data=!4m6!3m5!1s0x2dcc2f142e374eab:0x6faed50176c5ba0!8m2!3d-8.3666094!4d116.5391567!16s%2Fg%2F11s4t66fq3",
  },
];

export default function PengaturanPage() {
  const router = useRouter();

  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("dq_admins")
        .select("id, role, is_active")
        .eq("id", user.id)
        .eq("is_active", true)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      if (admin.role !== "super_admin") {
        router.replace("/admin");
        return;
      }

      const { data, error } = await supabase
        .from("dq_settings")
        .select("setting_key, setting_value");

      if (error) {
        setMessage("Gagal memuat pengaturan: " + error.message);
      } else if (data) {
        setSettings((current) =>
          current.map((item) => {
            const saved = data.find(
              (row: Setting) => row.setting_key === item.key
            );

            return saved
              ? { ...item, value: saved.setting_value }
              : item;
          })
        );
      }

      setLoading(false);
    }

    loadSettings();
  }, [router]);

  function updateSetting(key: string, value: string) {
    setSettings((current) =>
      current.map((item) =>
        item.key === key ? { ...item, value } : item
      )
    );
  }

  async function saveSettings() {
    setSaving(true);
    setMessage("");

    const rows = settings.map((item) => ({
      setting_key: item.key,
      setting_value: item.value,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from("dq_settings")
      .upsert(rows, { onConflict: "setting_key" });

    if (error) {
      setMessage("Gagal menyimpan pengaturan: " + error.message);
    } else {
      setMessage("Pengaturan berhasil disimpan.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 p-8">
        <p className="text-gray-600">Memeriksa akses pengaturan...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <a
          href="/admin"
          className="font-semibold text-green-800 hover:underline"
        >
          ← Kembali ke Dashboard
        </a>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h1 className="text-2xl font-bold text-green-950">
            Pengaturan Website
          </h1>

          <p className="mt-2 text-gray-600">
            Kelola informasi Yayasan Daarul Qurro' Sembalun.
          </p>

          <div className="mt-8 space-y-6">
            {settings.map((item) => (
              <div key={item.key}>
                <label className="mb-2 block font-semibold text-gray-800">
                  {item.label}
                </label>

                {item.key === "deskripsi_yayasan" ? (
                  <textarea
                    value={item.value}
                    onChange={(e) =>
                      updateSetting(item.key, e.target.value)
                    }
                    rows={4}
                    className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-green-700"
                  />
                ) : (
                  <input
                    type="text"
                    value={item.value}
                    onChange={(e) =>
                      updateSetting(item.key, e.target.value)
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white p-3 text-gray-900 outline-none focus:border-green-700"
                  />
                )}
              </div>
            ))}
          </div>

          {message && (
            <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">
              {message}
            </p>
          )}

          <button
            onClick={saveSettings}
            disabled={saving}
            className="mt-8 w-full rounded-xl bg-green-800 px-6 py-3 font-bold text-white hover:bg-green-900 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </div>
    </main>
  );
}
