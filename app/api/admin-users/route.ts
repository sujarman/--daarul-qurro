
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


async function authorize(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    console.error("ADMIN AUTH: Token tidak ditemukan.");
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
    console.error("ADMIN AUTH: Verifikasi token gagal:", error?.message);
    return null;
  }

  const { data: admin, error: adminError } = await adminClient
    .from("dq_admins")
    .select("id, full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError) {
    console.error("ADMIN AUTH: Query admin gagal:", adminError.message);
    return null;
  }

  if (!admin) {
    console.error("ADMIN AUTH: Data admin tidak ditemukan:", user.id);
    return null;
  }

  if (!admin.is_active || admin.role !== "super_admin") {
    console.error("ADMIN AUTH: Peran atau status tidak memenuhi syarat:", {
      role: admin.role,
      is_active: admin.is_active,
    });
    return null;
  }

  return admin;
}


function unauthorized() {
  return NextResponse.json(
    { error: "Akses ditolak. Khusus Super Admin aktif." },
    { status: 403 }
  );
}

async function readJsonBody(request: NextRequest) {
  const contentLength = Number(
    request.headers.get("content-length") || 0
  );

  if (contentLength > 10_000) {
    throw new Error("Ukuran permintaan terlalu besar.");
  }

  const body = await request.json();

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new Error("Format data tidak valid.");
  }

  return body;
}

// GET: Daftar akun admin
export async function GET(request: NextRequest) {
  try {
    const admin = await authorize(request);
    if (!admin) return unauthorized();

    const { data, error } = await adminClient
      .from("dq_admins")
      .select("id, full_name, role, is_active, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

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

// POST: Membuat akun admin baru
export async function POST(request: NextRequest) {
  try {
    const admin = await authorize(request);
    if (!admin) return unauthorized();

    const body = await readJsonBody(request);

    const full_name =
      typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim() : "";
    const password =
      typeof body.password === "string" ? body.password : "";
    const role = body.role;

    if (!full_name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Nama, email, dan password minimal 8 karakter wajib diisi." },
        { status: 400 }
      );
    }

    if (!["super_admin", "editor"].includes(role)) {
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
        { error: createError?.message || "Gagal membuat akun." },
        { status: 400 }
      );
    }

    const { error: insertError } = await adminClient
      .from("dq_admins")
      .insert({
        id: created.user.id,
        full_name,
        role,
        is_active: true,
      });

    if (insertError) {
      await adminClient.auth.admin.deleteUser(created.user.id);

      return NextResponse.json(
        { error: "Gagal menyimpan data admin: " + insertError.message },
        { status: 400 }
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

// PATCH: Mengubah data dan status admin
export async function PATCH(request: NextRequest) {
  try {
    const currentAdmin = await authorize(request);
    if (!currentAdmin) return unauthorized();

    const body = await readJsonBody(request);
    const id = typeof body.id === "string" ? body.id : "";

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
        !body.full_name.trim()
      ) {
        return NextResponse.json(
          { error: "Nama admin tidak valid." },
          { status: 400 }
        );
      }

      updates.full_name = body.full_name.trim();
    }

    if (body.role !== undefined) {
      if (!["super_admin", "editor"].includes(body.role)) {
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

    const becomesInactive =
      updates.is_active === false ||
      (updates.role === "editor" && target.role === "super_admin");

    if (
      id === currentAdmin.id &&
      (updates.is_active === false || updates.role === "editor")
    ) {
      return NextResponse.json(
        { error: "Anda tidak dapat menonaktifkan atau menurunkan peran akun sendiri." },
        { status: 400 }
      );
    }

    if (target.role === "super_admin" && target.is_active && becomesInactive) {
      const { count, error: countError } = await adminClient
        .from("dq_admins")
        .select("id", { count: "exact", head: true })
        .eq("role", "super_admin")
        .eq("is_active", true);

      if (countError) throw countError;

      if ((count || 0) <= 1) {
        return NextResponse.json(
          { error: "Super Admin aktif terakhir tidak boleh dinonaktifkan atau diturunkan perannya." },
          { status: 400 }
        );
      }
    }

    const { error } = await adminClient
      .from("dq_admins")
      .update(updates)
      .eq("id", id);

    if (error) throw error;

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
