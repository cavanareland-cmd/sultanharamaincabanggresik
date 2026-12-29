import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const token = authHeader.slice("Bearer ".length);
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: userError } = await userClient.auth.getUser(token);
  if (userError || !user) {
    return new Response(JSON.stringify({ error: "Session tidak valid. Silakan masuk kembali." }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Keep operational records, but remove personal account data and anonymize audit attribution.
  const cleanupSteps = [
    () => admin.from("jamaah").update({ created_by: null, updated_by: null }).or(`created_by.eq.${user.id},updated_by.eq.${user.id}`),
    () => admin.from("label_center_banners").update({ created_by: null, updated_by: null }).or(`created_by.eq.${user.id},updated_by.eq.${user.id}`),
    () => admin.from("label_center_guides").update({ created_by: null, updated_by: null }).or(`created_by.eq.${user.id},updated_by.eq.${user.id}`),
    () => admin.from("label_center_itinerary").update({ created_by: null, updated_by: null }).or(`created_by.eq.${user.id},updated_by.eq.${user.id}`),
    () => admin.from("partner_applications").delete().eq("user_id", user.id),
    () => admin.from("partners").delete().eq("user_id", user.id),
    () => admin.from("user_roles").delete().eq("user_id", user.id),
    () => admin.from("profiles").delete().eq("user_id", user.id),
  ];

  for (const cleanup of cleanupSteps) {
    const { error } = await cleanup();
    if (error) {
      console.error("Account cleanup failed", { userId: user.id, message: error.message });
      return new Response(JSON.stringify({ error: "Data akun belum dapat dihapus seluruhnya. Silakan hubungi layanan bantuan." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("Auth user deletion failed", { userId: user.id, message: deleteError.message });
    return new Response(JSON.stringify({ error: "Data profil telah dibersihkan, tetapi penghapusan akun belum selesai. Hubungi layanan bantuan." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ success: true }), {
    status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
