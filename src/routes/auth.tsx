import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Akun | Sultan Haramain Gresik" },
      { name: "description", content: "Masuk atau daftar akun Sultan Haramain Gresik." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const continueToDashboard = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: roles, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);
    if (error) {
      toast.error("Akun berhasil masuk, tetapi level akses belum dapat dibaca.");
      return;
    }
    const destination = roles?.some((item) => item.role === "admin") ? "/admin" : "/account";
    navigate({ to: destination, replace: true });
  };

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void continueToDashboard();
    });
  }, []);

  const signInWithGoogle = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth`,
        queryParams: { access_type: "offline", prompt: "select_account" },
      },
    });
    if (error) {
      setLoading(false);
      toast.error(error.message);
    }
  };

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    const loginEmail = email.includes("@") ? email.trim().toLowerCase() : `${email.trim().toLowerCase()}@mitra-login.sultanharamaingresik.invalid`;
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });
    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }
    await continueToDashboard();
    setLoading(false);
  };

  const signUp = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: fullName.trim(), phone: phone.trim() },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data.session) {
      toast.success("Akun calon jamaah berhasil dibuat.");
      navigate({ to: "/account", replace: true });
      return;
    }
    toast.success("Akun dibuat. Periksa email untuk konfirmasi sebelum masuk.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md border-border/70 bg-gradient-surface shadow-deep">
        <CardHeader className="items-center text-center">
          <img src="/sultan-haramain-logo.png" alt="Logo Sultan Haramain Gresik" width={72} height={72} className="mx-auto h-16 w-16 object-contain" />
          <h1 className="mt-3 font-display text-2xl font-semibold text-gradient-gold">Akun Sultan Haramain</h1>
          <p className="text-sm text-muted-foreground">Buat akun untuk memulai perjalanan Anda bersama Sultan Haramain.</p>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="outline" className="mb-4 w-full" onClick={signInWithGoogle} disabled={loading}>
            {loading ? "Menghubungkan..." : "Lanjutkan dengan Google"}
          </Button>
          <div className="mb-4 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /><span>atau gunakan email</span><span className="h-px flex-1 bg-border" />
          </div>
          <Tabs defaultValue="login">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Masuk</TabsTrigger>
              <TabsTrigger value="register">Daftar</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={signIn} className="mt-4 space-y-4">
                <Fields label="Email atau username Mitra" email={email} password={password} onEmail={setEmail} onPassword={setPassword} />
                <Button type="submit" variant="gold" className="w-full" disabled={loading}>{loading ? "Memproses..." : "Masuk"}</Button>
              </form>
            </TabsContent>
            <TabsContent value="register">
              <form onSubmit={signUp} className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="full-name">Nama lengkap</Label>
                  <Input id="full-name" required value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Nama sesuai identitas" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Nomor WhatsApp (opsional)</Label>
                  <Input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="08xxxxxxxxxx" />
                </div>
                <Fields label="Email" email={email} password={password} onEmail={setEmail} onPassword={setPassword} />
                <Button type="submit" variant="gold" className="w-full" disabled={loading}>{loading ? "Memproses..." : "Buat akun"}</Button>
                <p className="text-xs text-muted-foreground">Akun baru dimulai sebagai Calon Jamaah. Level akun dapat ditingkatkan oleh Admin setelah verifikasi.</p>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function Fields({ label, email, password, onEmail, onPassword }: {
  label: string;
  email: string;
  password: string;
  onEmail: (value: string) => void;
  onPassword: (value: string) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="email">{label}</Label>
        <Input id="email" type="text" required value={email} onChange={(event) => onEmail(event.target.value)} placeholder={label === "Email" ? "nama@email.com" : "nama@email.com atau username"} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" required minLength={8} value={password} onChange={(event) => onPassword(event.target.value)} />
      </div>
    </>
  );
}
