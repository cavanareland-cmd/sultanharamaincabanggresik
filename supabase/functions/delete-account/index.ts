import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...headers, "Content-Type": "application/json" },
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Sesi tidak valid. Silakan masuk kembali." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Layanan penghapusan akun belum dikonfigurasi." }, 503);

  const token = authorization.slice(7);
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await userClient.auth.getUser(token);
  if (authError || !user) return json({ error: "Sesi tidak valid. Silakan masuk kembali." }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: partner } = await admin.from("partners").select("user_id").eq("user_id", user.id).maybeSingle();
  if (partner) {
    const { count, error } = await admin.from("partner_commission_ledger")
      .select("id", { count: "exact", head: true }).eq("partner_id", user.id);
    if (error) return json({ error: "Tidak dapat memverifikasi catatan transaksi akun. Silakan hubungi layanan bantuan." }, 503);
    if ((count ?? 0) > 0) return json({
      error: "Akun Mitra memiliki catatan komisi/transaksi yang wajib dipertahankan. Penghapusan perlu ditangani layanan bantuan agar catatan keuangan tetap akurat.",
      code: "PARTNER_LEDGER_RETENTION",
    }, 409);
  }

  const { data: ownedObjects, error: storageLookupError } = await admin.schema("storage").from("objects")
    .select("bucket_id,name").eq("owner_id", user.id);
  if (storageLookupError) return json({ error: "Tidak dapat memeriksa berkas akun. Silakan hubungi layanan bantuan." }, 503);

  if (ownedObjects?.length) {
    const grouped = new Map<string, string[]>();
    for (const object of ownedObjects) {
      const paths = grouped.get(object.bucket_id) ?? [];
      paths.push(object.name);
      grouped.set(object.bucket_id, paths);
    }
    for (const [bucket, paths] of grouped) {
      const { error } = await admin.storage.from(bucket).remove(paths);
      if (error) return json({ error: "Berkas akun belum dapat dihapus. Silakan hubungi layanan bantuan." }, 503);
    }
  }

  for (const table of ["jamaah", "label_center_banners", "label_center_guides", "label_center_itinerary"]) {
    const { error } = await admin.from(table).update({ created_by: null, updated_by: null })
      .or(`created_by.eq.${user.id},updated_by.eq.${user.id}`);
    if (error) return json({ error: "Data akun belum dapat dibersihkan seluruhnya. Silakan hubungi layanan bantuan." }, 503);
  }

  const cleanup = [
    () => admin.from("partner_applications").delete().eq("user_id", user.id),
    () => admin.from("partners").delete().eq("user_id", user.id),
    () => admin.from("user_roles").delete().eq("user_id", user.id),
    () => admin.from("profiles").delete().eq("user_id", user.id),
  ];
  for (const remove of cleanup) {
    const { error } = await remove();
    if (error) return json({ error: "Data akun belum dapat dibersihkan seluruhnya. Silakan hubungi layanan bantuan." }, 503);
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) return json({ error: "Penghapusan identitas login belum berhasil. Silakan hubungi layanan bantuan." }, 503);
  return json({ success: true });
});
