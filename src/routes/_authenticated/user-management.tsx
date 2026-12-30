import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Link2, RefreshCw, Search, ShieldCheck, UserRound, Users, X, KeyRound, UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { SupabaseClient } from "@supabase/supabase-js";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

const db = supabase as unknown as SupabaseClient<any>;

export const Route = createFileRoute("/_authenticated/user-management")({
  ssr: false,
  head: () => ({ meta: [{ title: "Pengelolaan Akun | Sultan Haramain" }, { name: "robots", content: "noindex" }] }),
  component: UserManagementPage,
});

type Profile = { user_id: string; full_name: string; phone: string; created_at: string };
type Jamaah = { id: string; full_name: string; whatsapp_number: string; label_number: string | null; departure_date: string | null; user_id: string | null };
type Application = { id: string; user_id: string; referred_by_code: string | null; motivation: string | null; status: string; submitted_at: string; review_notes: string | null };

const roleLabel: Record<string, string> = {
  admin: "Admin", calon_jamaah: "Calon Jamaah", jamaah: "Jamaah", mitra: "Mitra", user: "Calon Jamaah",
};

function UserManagementPage() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [adminId, setAdminId] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Record<string, string[]>>({});
  const [jamaah, setJamaah] = useState<Jamaah[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [mitraName, setMitraName] = useState("");
  const [mitraUsername, setMitraUsername] = useState("");
  const [mitraPhone, setMitraPhone] = useState("");
  const [mitraPassword, setMitraPassword] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState<{username:string;password:string;name:string}|null>(null);
  const [busy, setBusy] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) { setIsAdmin(false); setLoading(false); return; }
    const { data: adminRole, error: roleError } = await db.from("user_roles").select("role").eq("user_id", authData.user.id).eq("role", "admin").maybeSingle();
    if (roleError || !adminRole) { setIsAdmin(false); setLoading(false); return; }
    setAdminId(authData.user.id);
    setIsAdmin(true);
    const [profileResult, roleResult, jamaahResult, applicationResult] = await Promise.all([
      db.from("profiles").select("user_id,full_name,phone,created_at").order("created_at", { ascending: false }),
      db.from("user_roles").select("user_id,role"),
      db.from("jamaah").select("id,full_name,whatsapp_number,label_number,departure_date,user_id").order("full_name"),
      db.from("partner_applications").select("id,user_id,referred_by_code,motivation,status,submitted_at,review_notes").order("submitted_at", { ascending: false }),
    ]);
    const firstError = profileResult.error || roleResult.error || jamaahResult.error || applicationResult.error;
    if (firstError) toast.error("Sebagian data tidak dapat dimuat: " + firstError.message);
    setProfiles((profileResult.data ?? []) as Profile[]);
    const mapped: Record<string, string[]> = {};
    for (const row of (roleResult.data ?? []) as {user_id:string;role:string}[]) mapped[row.user_id] = [...(mapped[row.user_id] ?? []), row.role];
    setRoles(mapped);
    setJamaah((jamaahResult.data ?? []) as Jamaah[]);
    setApplications((applicationResult.data ?? []) as Application[]);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filteredProfiles = useMemo(() => profiles.filter((p) => (p.full_name + " " + p.phone + " " + p.user_id).toLowerCase().includes(search.toLowerCase())), [profiles, search]);
  const pending = applications.filter((a) => a.status === "pending");

  const linkJamaah = async (record: Jamaah) => {
    const userId = selectedUsers[record.id];
    if (!userId) { toast.error("Pilih akun yang akan ditautkan terlebih dahulu."); return; }
    if (record.user_id) { toast.error("Data jamaah ini sudah tertaut ke akun."); return; }
    setBusy(record.id);
    const { error: linkError } = await db.from("jamaah").update({ user_id: userId, account_linked_at: new Date().toISOString(), account_linked_by: adminId }).eq("id", record.id).is("user_id", null);
    if (linkError) { toast.error("Gagal menautkan jamaah: " + linkError.message); setBusy(""); return; }
    const { error: roleError } = await db.from("user_roles").upsert({ user_id: userId, role: "jamaah" }, { onConflict: "user_id,role", ignoreDuplicates: true });
    if (roleError) {
      await db.from("jamaah").update({ user_id: null, account_linked_at: null, account_linked_by: null }).eq("id", record.id).eq("user_id", userId);
      toast.error("Peran Jamaah gagal diberikan; tautan dibatalkan: " + roleError.message);
    } else {
      toast.success("Akun berhasil ditautkan ke data jamaah.");
      await load();
    }
    setBusy("");
  };

  const createMitra = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreatedCredentials(null);
    const username = mitraUsername.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(username)) { toast.error("Username 3–30 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung."); return; }
    if (mitraPassword.length < 10) { toast.error("Password awal minimal 10 karakter."); return; }
    setBusy("create-mitra");
    const { data, error } = await supabase.functions.invoke("admin-create-mitra", { body: { fullName: mitraName.trim(), username, phone: mitraPhone.trim(), password: mitraPassword } });
    setBusy("");
    if (error || data?.error) { toast.error(data?.error || error?.message || "Akun Mitra gagal dibuat."); return; }
    setCreatedCredentials({ username, password: mitraPassword, name: mitraName.trim() });
    setMitraName(""); setMitraUsername(""); setMitraPhone(""); setMitraPassword("");
    toast.success("Akun Mitra berhasil dibuat dan siap digunakan.");
    await load();
  };

  const reviewApplication = async (application: Application, decision: "approved" | "rejected") => {
    setBusy(application.id);
    if (decision === "approved") {
      const { error: partnerError } = await db.from("partners").upsert({ user_id: application.user_id, status: "active", approved_at: new Date().toISOString(), approved_by: adminId }, { onConflict: "user_id" });
      if (partnerError) { toast.error("Gagal membuat data mitra: " + partnerError.message); setBusy(""); return; }
      const { error: roleError } = await db.from("user_roles").upsert({ user_id: application.user_id, role: "mitra" }, { onConflict: "user_id,role", ignoreDuplicates: true });
      if (roleError) { toast.error("Data mitra dibuat, tetapi peran belum berhasil diberikan: " + roleError.message); setBusy(""); await load(); return; }
    }
    const { error } = await db.from("partner_applications").update({ status: decision, reviewed_at: new Date().toISOString(), reviewed_by: adminId }).eq("id", application.id).eq("status", "pending");
    if (error) toast.error("Gagal menyimpan keputusan: " + error.message);
    else { toast.success(decision === "approved" ? "Permohonan mitra disetujui." : "Permohonan mitra ditolak."); await load(); }
    setBusy("");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-surface/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="icon"><Link to="/admin"><ArrowLeft className="size-4" /></Link></Button>
            <div><h1 className="font-display text-xl font-semibold text-gradient-gold">Pengelolaan Akun</h1><p className="text-xs text-muted-foreground">Verifikasi jamaah dan kemitraan</p></div>
          </div>
          <Button variant="outlineGold" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw className="mr-2 size-4" />Muat ulang</Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {isAdmin === false ? <Card className="border-destructive/40"><CardHeader><CardTitle>Akses admin diperlukan</CardTitle><CardDescription>Halaman ini hanya dapat digunakan oleh akun dengan peran Admin.</CardDescription></CardHeader><CardContent><Button asChild variant="outline"><Link to="/account">Kembali ke akun</Link></Button></CardContent></Card> : null}
        {isAdmin === true ? <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card><CardContent className="flex items-center gap-3 p-4"><Users className="size-8 text-gold"/><div><p className="text-2xl font-semibold">{profiles.length}</p><p className="text-xs text-muted-foreground">Akun terdaftar</p></div></CardContent></Card>
            <Card><CardContent className="flex items-center gap-3 p-4"><Link2 className="size-8 text-gold"/><div><p className="text-2xl font-semibold">{jamaah.filter(j=>j.user_id).length}/{jamaah.length}</p><p className="text-xs text-muted-foreground">Data jamaah tertaut</p></div></CardContent></Card>
            <Card><CardContent className="flex items-center gap-3 p-4"><ShieldCheck className="size-8 text-gold"/><div><p className="text-2xl font-semibold">{pending.length}</p><p className="text-xs text-muted-foreground">Permohonan mitra menunggu</p></div></CardContent></Card>
          </div>
          <Tabs defaultValue="accounts">
            <TabsList className="flex h-auto flex-wrap"><TabsTrigger value="accounts">Akun pengguna</TabsTrigger><TabsTrigger value="jamaah">Tautkan jamaah</TabsTrigger><TabsTrigger value="create-mitra">Buat akun Mitra</TabsTrigger></TabsList>
            <TabsContent value="accounts" className="mt-5 space-y-4">
              <div className="relative max-w-md"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input className="pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama, WhatsApp, atau ID akun"/></div>
              {loading ? <p className="text-sm text-muted-foreground">Memuat akun...</p> : filteredProfiles.map(profile=><Card key={profile.user_id}><CardContent className="flex flex-wrap items-center justify-between gap-3 p-4"><div className="flex min-w-0 items-center gap-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold"><UserRound className="size-5"/></div><div className="min-w-0"><p className="font-semibold">{profile.full_name || "Nama belum diisi"}</p><p className="text-xs text-muted-foreground">{profile.phone || "WhatsApp belum diisi"}</p><p className="max-w-[65vw] truncate text-[10px] text-muted-foreground">{profile.user_id}</p></div></div><div className="flex flex-wrap gap-1">{(roles[profile.user_id] ?? ["calon_jamaah"]).map(role=><Badge key={role} variant={role==="admin"?"gold":"secondary"}>{roleLabel[role] ?? role}</Badge>)}</div></CardContent></Card>)}
            </TabsContent>
            <TabsContent value="jamaah" className="mt-5 space-y-3">
              <p className="text-sm text-muted-foreground">Pilih akun yang benar-benar milik jamaah tersebut. Setiap data jamaah hanya dapat ditautkan ke satu akun.</p>
              {jamaah.map(record=><Card key={record.id}><CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center"><div className="min-w-0 flex-1"><p className="font-semibold">{record.full_name}</p><p className="text-xs text-muted-foreground">{record.label_number || "Tanpa nomor label"} · {record.whatsapp_number || "Tanpa WhatsApp"}{record.departure_date ? " · " + record.departure_date : ""}</p></div>{record.user_id ? <Badge variant="gold">Sudah tertaut</Badge> : <div className="flex flex-wrap items-end gap-2"><div className="min-w-56 flex-1"><Label htmlFor={"account-"+record.id}>Akun pemilik</Label><select id={"account-"+record.id} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={selectedUsers[record.id] ?? ""} onChange={e=>setSelectedUsers(v=>({...v,[record.id]:e.target.value}))}><option value="">Pilih akun...</option>{profiles.map(p=><option key={p.user_id} value={p.user_id}>{p.full_name || "Tanpa nama"} · {p.phone || p.user_id.slice(0,8)}</option>)}</select></div><Button size="sm" variant="gold" disabled={!selectedUsers[record.id] || busy===record.id} onClick={()=>void linkJamaah(record)}><Link2 className="mr-1 size-4"/>Tautkan</Button></div>}</CardContent></Card>)}
            </TabsContent>
            <TabsContent value="create-mitra" className="mt-5 space-y-4">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="size-5"/>Buat akun Mitra</CardTitle><CardDescription>Hanya Admin yang dapat membuat akun. Mitra tidak memiliki menu pendaftaran mandiri. Username dan password dapat langsung dipakai untuk login di website maupun aplikasi.</CardDescription></CardHeader>
                <CardContent>
                  <form onSubmit={createMitra} className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2"><Label htmlFor="mitra-name">Nama lengkap</Label><Input id="mitra-name" required value={mitraName} onChange={e=>setMitraName(e.target.value)} placeholder="Nama Mitra"/></div>
                    <div className="space-y-2"><Label htmlFor="mitra-phone">Nomor WhatsApp</Label><Input id="mitra-phone" value={mitraPhone} onChange={e=>setMitraPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></div>
                    <div className="space-y-2"><Label htmlFor="mitra-username">Username</Label><Input id="mitra-username" required minLength={3} maxLength={30} value={mitraUsername} onChange={e=>setMitraUsername(e.target.value.toLowerCase())} autoCapitalize="none" placeholder="mitra_gresik01"/><p className="text-xs text-muted-foreground">3–30 karakter, huruf kecil, angka, titik, _ atau -.</p></div>
                    <div className="space-y-2"><Label htmlFor="mitra-password">Password awal</Label><Input id="mitra-password" required type="password" minLength={10} value={mitraPassword} onChange={e=>setMitraPassword(e.target.value)} autoComplete="new-password" placeholder="Minimal 10 karakter"/></div>
                    <div className="sm:col-span-2"><Button type="submit" variant="gold" disabled={busy==="create-mitra"}><KeyRound className="mr-2 size-4"/>{busy==="create-mitra"?"Membuat akun...":"Buat akun Mitra"}</Button></div>
                  </form>
                </CardContent>
              </Card>
              {createdCredentials ? <Card className="border-emerald-600/40"><CardHeader><CardTitle>Akun Mitra berhasil dibuat</CardTitle><CardDescription>Sampaikan kredensial ini kepada Mitra melalui jalur yang aman. Password hanya ditampilkan pada sesi ini.</CardDescription></CardHeader><CardContent className="space-y-2 text-sm"><p>Nama: <strong>{createdCredentials.name}</strong></p><p>Username: <strong>{createdCredentials.username}</strong></p><p>Password awal: <strong>{createdCredentials.password}</strong></p><p className="text-xs text-muted-foreground">Mitra dapat langsung login menggunakan username dan password di web maupun aplikasi.</p></CardContent></Card> : null}
            </TabsContent>
          </Tabs>
        </> : null}
      </main>
    </div>
  );
}
