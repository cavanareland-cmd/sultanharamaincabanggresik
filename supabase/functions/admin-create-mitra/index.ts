import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const respond = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method tidak diizinkan." }, 405);
  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return respond({ error: "Sesi Admin diperlukan." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !anonKey || !secretKey) {
    console.error("Missing server configuration for admin-create-mitra.");
    return respond({ error: "Konfigurasi layanan belum lengkap." }, 500);
  }
  const caller = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: callerData, error: callerError } = await caller.auth.getUser(token);
  if (callerError || !callerData.user) return respond({ error: "Sesi tidak valid. Silakan login ulang." }, 401);

  const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: adminRole, error: adminRoleError } = await admin.from("user_roles")
    .select("user_id").eq("user_id", callerData.user.id).eq("role", "admin").maybeSingle();
  if (adminRoleError || !adminRole) return respond({ error: "Hanya Admin yang dapat membuat akun Mitra." }, 403);

  let body: { fullName?: unknown; username?: unknown; phone?: unknown; password?: unknown };
  try { body = await req.json(); } catch { return respond({ error: "Format permintaan tidak valid." }, 400); }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (fullName.length < 2 || fullName.length > 120) return respond({ error: "Nama lengkap wajib diisi (2–120 karakter)." }, 400);
  if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(username)) return respond({ error: "Username tidak valid." }, 400);
  if (password.length < 10 || password.length > 128) return respond({ error: "Password harus 10–128 karakter." }, 400);
  if (phone.length > 32) return respond({ error: "Nomor WhatsApp terlalu panjang." }, 400);

  const { data: existing, error: lookupError } = await admin.from("profiles")
    .select("user_id").ilike("username", username).maybeSingle();
  if (lookupError) return respond({ error: "Tidak dapat memeriksa username." }, 500);
  if (existing) return respond({ error: "Username sudah digunakan. Pilih username lain." }, 409);

  const email = `${username}@mitra-login.sultanharamaingresik.invalid`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: fullName, phone, username, account_type: "mitra" },
  });
  if (createError || !created.user) return respond({ error: createError?.message ?? "Akun Mitra gagal dibuat." }, 400);
  const userId = created.user.id;
  const rollback = async () => {
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) console.error("Failed to roll back created Mitra account", userId, error.message);
  };

  const { error: profileError } = await admin.from("profiles").upsert({
    user_id: userId, full_name: fullName, phone, username,
  }, { onConflict: "user_id" });
  if (profileError) { await rollback(); return respond({ error: "Profil Mitra gagal disimpan." }, 500); }

  const { error: cleanupError } = await admin.from("user_roles").delete()
    .eq("user_id", userId).eq("role", "calon_jamaah");
  if (cleanupError) { await rollback(); return respond({ error: "Level awal akun gagal diselaraskan." }, 500); }

  const { error: roleError } = await admin.from("user_roles").upsert(
    { user_id: userId, role: "mitra" }, { onConflict: "user_id,role", ignoreDuplicates: true },
  );
  if (roleError) { await rollback(); return respond({ error: "Level Mitra gagal diberikan." }, 500); }

  const { error: partnerError } = await admin.from("partners").insert({
    user_id: userId, status: "active", approved_at: new Date().toISOString(), approved_by: callerData.user.id,
  });
  if (partnerError) { await rollback(); return respond({ error: "Data mitra gagal dibuat: " + partnerError.message }, 500); }

  return respond({ success: true, userId, username, fullName });
});
