import type { SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BriefcaseBusiness, CalendarDays, FileText, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

type Role = "admin" | "user" | "calon_jamaah" | "jamaah" | "mitra";

const roleNames: Record<Role, string> = {
  admin: "Admin",
  user: "Calon Jamaah",
  calon_jamaah: "Calon Jamaah",
  jamaah: "Jamaah",
  mitra: "Mitra",
};

export const Route = createFileRoute("/account")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
  },
  head: () => ({ meta: [{ title: "Akun Saya | Sultan Haramain Gresik" }, { name: "robots", content: "noindex" }] }),
  component: AccountPage,
});

// The profiles table comes from the repository migration and is not in the generated types.
type ProfilesDatabase = {
  public: {
    Tables: {
      profiles: {
        Row: { user_id: string; full_name: string | null };
        Insert: { user_id: string; full_name?: string | null };
        Update: { full_name?: string | null };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
const profilesDb = supabase as unknown as SupabaseClient<ProfilesDatabase>;

function AccountPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate({ to: "/auth", replace: true });
        return;
      }
      setEmail(user.email ?? "");
      const [profileResult, roleResult] = await Promise.all([
        profilesDb.from("profiles").select("full_name").eq("user_id", user.id).maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", user.id),
      ]);
      if (!active) return;
      if (profileResult.error || roleResult.error) {
        toast.error("Informasi akun belum dapat dimuat.");
      } else {
        const metaName: unknown = user.user_metadata?.["full_name"];
        setFullName(profileResult.data?.full_name || (typeof metaName === "string" ? metaName : ""));
        const assigned = (roleResult.data ?? []).map((item) => item.role as Role);
        setRoles(assigned.length ? assigned : ["calon_jamaah"]);
      }
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [navigate]);

  const signOut = async () => {
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    setSigningOut(false);
    if (error) toast.error("Belum berhasil keluar. Silakan coba lagi.");
    else navigate({ to: "/", replace: true });
  };

  const isAdmin = roles.includes("admin");
  const isJamaah = roles.includes("jamaah");
  const isMitra = roles.includes("mitra");

  return (
    <main className="sh-home min-h-screen bg-background px-4 py-8 text-foreground sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"><ArrowLeft className="size-4" /> Kembali ke Beranda</Link>
          <Button variant="outline" size="sm" onClick={() => void signOut()} disabled={signingOut}><LogOut className="mr-2 size-4" />{signingOut ? "Keluar..." : "Keluar"}</Button>
        </div>
        <section className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-gold">Sultan Haramain Gresik</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Dashboard Akun</h1>
          <p className="mt-2 text-sm text-muted-foreground">Selamat datang kembali. Kelola informasi dan layanan perjalanan Anda dari sini.</p>
        </section>

        <Card className="mb-6 border-gold/30 bg-gradient-surface">
          <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold"><UserRound className="size-7" /></div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold">{loading ? "Memuat akun..." : fullName || "Pengguna Sultan Haramain"}</p>
              <p className="truncate text-sm text-muted-foreground">{email}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {loading ? <span className="text-xs text-muted-foreground">Memuat level akses...</span> : roles.map((role) => <span key={role} className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">{roleNames[role] ?? role}</span>)}
              </div>
            </div>
            {isAdmin ? <Button asChild variant="gold"><Link to="/admin">Buka Panel Admin</Link></Button> : null}
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-border/70 bg-card/80">
            <CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-gold/10 text-gold"><FileText className="size-5" /></div><CardTitle>Profil & Pendaftaran</CardTitle><CardDescription>Lengkapi data agar tim kami dapat membantu proses perjalanan ibadah Anda.</CardDescription></CardHeader>
            <CardContent><p className="text-sm text-muted-foreground">Status awal akun adalah Calon Jamaah. Tim admin akan memverifikasi data dan proses pendaftaran.</p></CardContent>
          </Card>
          <Card className="border-border/70 bg-card/80">
            <CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-gold/10 text-gold"><CalendarDays className="size-5" /></div><CardTitle>Jadwal & Paket Umrah</CardTitle><CardDescription>Lihat pilihan paket dan informasi keberangkatan.</CardDescription></CardHeader>
            <CardContent><Button asChild variant="outline"><Link to="/">Lihat paket umrah</Link></Button></CardContent>
          </Card>
          {isJamaah ? <Card className="border-border/70 bg-card/80"><CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-gold/10 text-gold"><ShieldCheck className="size-5" /></div><CardTitle>Layanan Jamaah</CardTitle><CardDescription>Informasi keberangkatan dan layanan jamaah terverifikasi.</CardDescription></CardHeader><CardContent><p className="text-sm text-muted-foreground">Akun Anda telah memiliki akses Jamaah. Informasi detail akan ditampilkan sesuai data yang ditautkan oleh admin.</p></CardContent></Card> : null}
          {isMitra ? <Card className="border-border/70 bg-card/80"><CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-gold/10 text-gold"><BriefcaseBusiness className="size-5" /></div><CardTitle>Dashboard Mitra</CardTitle><CardDescription>Pantau jaringan, prospek, dan komisi kemitraan.</CardDescription></CardHeader><CardContent><p className="text-sm text-muted-foreground">Akses mitra aktif. Ringkasan jaringan dan komisi akan mengikuti data kemitraan Anda.</p></CardContent></Card> : null}
          {!isMitra && !isAdmin ? <Card className="border-border/70 bg-card/80"><CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-gold/10 text-gold"><BriefcaseBusiness className="size-5" /></div><CardTitle>Menjadi Mitra</CardTitle><CardDescription>Ingin membantu lebih banyak keluarga berangkat umrah?</CardDescription></CardHeader><CardContent><p className="text-sm text-muted-foreground">Ajukan kemitraan kepada tim Sultan Haramain. Status Mitra akan aktif setelah permohonan ditinjau dan disetujui admin.</p></CardContent></Card> : null}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">Akses layanan ditentukan oleh level akun yang tercatat dan diverifikasi di sistem.</p>
      </div>
    </main>
  );
}
