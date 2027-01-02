
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const adminClient = createClient(supabaseUrl, serviceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Memastikan pengguna adalah Super Admin aktif.
async function authorize(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7);

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const {
    data: { user },
    error,
  } = await authClient.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  const { data: admin, error: adminError } = await adminClient
    .from("dq_admins")
    .select("id, full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return null;
  }

  if (!admin.is_active || admin.role !== "super_admin") {
    return null;
  }

  return admin;
}

// Respons jika akses tidak diizinkan.
function unauthorized() {
  return NextResponse.json(
    { error: "Akses ditolak. Khusus Super Admin aktif." },
    { status: 403 }
  );
}

// Membaca JSON dengan batas ukuran 10 KB.
async function readJsonBody(request: NextRequest) {
  const MAX_SIZE = 10_000;

  if (!request.body) {
    return null;
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalSize = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalSize += value.byteLength;

      if (totalSize > MAX_SIZE) {
        await reader.cancel();
        return null;
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalSize);
  let offset = 0;

  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder().decode(combined);
    const body: unknown = JSON.parse(text);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return null;
    }

    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validRoles = ["super_admin", "editor"];

// GET: Daftar akun admin.
export async function GET(request: NextRequest) {
  try {
    const admin = await authorize(request);

    if (!admin) {
      return unauthorized();
    }

    const { data, error } = await adminClient
      .from("dq_admins")
      .select("id, full_name, role, is_active, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    const admins = await Promise.all(
      (data || []).map(async (item) => {
        const { data: authData } =
          await adminClient.auth.admin.getUserById(item.id);

        return {
          ...item,
          email: authData.user?.email || "",
        };
      })
    );

    return NextResponse.json({ admins });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil daftar admin." },
      { status: 500 }
    );
  }
}

// POST: Membuat akun admin baru.
export async function POST(request: NextRequest) {
  try {
    const admin = await authorize(request);

    if (!admin) {
      return unauthorized();
    }

    const body = await readJsonBody(request);

    if (!body) {
      return NextResponse.json(
        { error: "Data tidak valid atau ukuran permintaan terlalu besar." },
        { status: 400 }
      );
    }

    const fullName =
      typeof body.full_name === "string"
        ? body.full_name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    const role = body.role;

    if (
      !fullName ||
      fullName.length > 100 ||
      !email ||
      email.length > 254 ||
      !emailPattern.test(email) ||
      password.length < 8 ||
      password.length > 128
    ) {
      return NextResponse.json(
        {
          error:
            "Nama maksimal 100 karakter, email harus valid, dan password harus 8–128 karakter.",
        },
        { status: 400 }
      );
    }

    if (
      typeof role !== "string" ||
      !validRoles.includes(role)
    ) {
      return NextResponse.json(
        { error: "Peran admin tidak valid." },
        { status: 400 }
      );
    }

    const { data: created, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: "Gagal membuat akun admin. Periksa email atau data yang dimasukkan." },
        { status: 400 }
      );
    }

    const { error: insertError } = await adminClient
      .from("dq_admins")
      .insert({
        id: created.user.id,
        full_name: fullName,
        role,
        is_active: true,
      });

    if (insertError) {
      const { error: deleteError } =
        await adminClient.auth.admin.deleteUser(created.user.id);

      if (deleteError) {
        console.error(
          "ADMIN CREATE: Gagal membersihkan akun Auth:",
          deleteError.message
        );
      }

      console.error(
        "ADMIN CREATE: Gagal menyimpan data admin:",
        insertError.message
      );

      return NextResponse.json(
        { error: "Gagal menyimpan data admin." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Akun admin berhasil dibuat." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat akun admin." },
      { status: 500 }
    );
  }
}

// PATCH: Mengubah data dan status admin.
export async function PATCH(request: NextRequest) {
  try {
    const currentAdmin = await authorize(request);

    if (!currentAdmin) {
      return unauthorized();
    }

    const body = await readJsonBody(request);

    if (!body) {
      return NextResponse.json(
        { error: "Data tidak valid atau ukuran permintaan terlalu besar." },
        { status: 400 }
      );
    }

    const id =
      typeof body.id === "string"
        ? body.id
        : "";

    if (!id) {
      return NextResponse.json(
        { error: "ID admin wajib diisi." },
        { status: 400 }
      );
    }

    const { data: target, error: targetError } = await adminClient
      .from("dq_admins")
      .select("id, role, is_active")
      .eq("id", id)
      .maybeSingle();

    if (targetError || !target) {
      return NextResponse.json(
        { error: "Akun admin tidak ditemukan." },
        { status: 404 }
      );
    }

    const updates: {
      full_name?: string;
      role?: string;
      is_active?: boolean;
    } = {};

    if (body.full_name !== undefined) {
      if (
        typeof body.full_name !== "string" ||
        !body.full_name.trim() ||
        body.full_name.trim().length > 100
      ) {
        return NextResponse.json(
          { error: "Nama admin tidak valid." },
          { status: 400 }
        );
      }

      updates.full_name = body.full_name.trim();
    }

    if (body.role !== undefined) {
      if (
        typeof body.role !== "string" ||
        !validRoles.includes(body.role)
      ) {
        return NextResponse.json(
          { error: "Peran admin tidak valid." },
          { status: 400 }
        );
      }

      updates.role = body.role;
    }

    if (body.is_active !== undefined) {
      if (typeof body.is_active !== "boolean") {
        return NextResponse.json(
          { error: "Status akun tidak valid." },
          { status: 400 }
        );
      }

      updates.is_active = body.is_active;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada perubahan data." },
        { status: 400 }
      );
    }

    // Mencegah admin menonaktifkan atau menurunkan perannya sendiri.
    if (
      id === currentAdmin.id &&
      (
        updates.is_active === false ||
        updates.role === "editor"
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Anda tidak dapat menonaktifkan atau menurunkan peran akun sendiri.",
        },
        { status: 400 }
      );
    }

    const becomesInactive =
      updates.is_active === false ||
      (
        updates.role === "editor" &&
        target.role === "super_admin"
      );

    // Melindungi Super Admin aktif terakhir.
    if (
      target.role === "super_admin" &&
      target.is_active &&
      becomesInactive
    ) {
      const { count, error: countError } = await adminClient
        .from("dq_admins")
        .select("id", { count: "exact", head: true })
        .eq("role", "super_admin")
        .eq("is_active", true);

      if (countError) {
        throw countError;
      }

      if ((count || 0) <= 1) {
        return NextResponse.json(
          {
            error:
              "Super Admin aktif terakhir tidak boleh dinonaktifkan atau diturunkan perannya.",
          },
          { status: 400 }
        );
      }
    }

    const { error } = await adminClient
      .from("dq_admins")
      .update(updates)
      .eq("id", id);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      message: "Data admin berhasil diperbarui.",
    });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui akun admin." },
      { status: 500 }
    );
  }
}
