import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";

import { Text } from "@/components/ui/Text";
import { useAuth } from "@/contexts/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useThemeColors } from "@/lib/theme";

type AuthMode = "signin" | "signup";

export default function AuthScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { user, loading: authLoading } = useAuth();
  const colors = useThemeColors();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [accountRoles, setAccountRoles] = useState<string[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const resetMode = params.mode === "reset";
  const inputStyle = {
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
    color: colors.foreground,
    paddingHorizontal: 14,
    fontSize: 15,
  } as const;

  useEffect(() => {
    if (!user || resetMode) return;
    let active = true;

    const loadProfile = async () => {
      setProfileLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (data) {
        setProfileName(data.full_name ?? "");
      } else if (!error) {
        const metadataName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : "";
        const metadataPhone =
          typeof user.user_metadata?.phone === "string"
            ? user.user_metadata.phone
            : "";
        const { error: insertError } = await supabase.from("profiles").insert({
          user_id: user.id,
          full_name: metadataName,
          phone: metadataPhone,
        });
        if (insertError) setErrorMessage("Profil belum dapat dibuat. Silakan coba lagi.");
        else setProfileName(metadataName);
      } else {
        setErrorMessage("Profil belum dapat dimuat. Silakan coba lagi.");
      }

      setProfileLoading(false);
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [user, resetMode]);

  useEffect(() => {
    if (!user || resetMode) {
      setAccountRoles([]);
      return;
    }
    let active = true;
    setRolesLoading(true);
    void supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setErrorMessage("Level akun belum dapat dimuat. Silakan coba lagi.");
        } else {
          const roles = (data ?? []).map((item) => item.role as string);
          setAccountRoles(roles.length ? roles : ["calon_jamaah"]);
        }
        setRolesLoading(false);
      });
    return () => { active = false; };
  }, [user, resetMode]);

  const clearFeedback = () => {
    setNotice("");
    setErrorMessage("");
  };

  const handleSignIn = async () => {
    clearFeedback();
    if (!isSupabaseConfigured) {
      setErrorMessage("Konfigurasi Supabase belum lengkap. Tambahkan publishable key pada environment Expo.");
      return;
    }
    if (!email.trim() || !password) {
      setErrorMessage("Masukkan email/username Mitra dan password.");
      return;
    }

    setBusy(true);
    const loginIdentifier = email.trim().toLowerCase();
    const loginEmail = loginIdentifier.includes("@") ? loginIdentifier : `${loginIdentifier}@mitra-login.sultanharamaingresik.invalid`;
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });
    setBusy(false);

    if (error) setErrorMessage(error.message);
    else setNotice("Berhasil masuk.");
  };

  const handleGoogleSignIn = async () => {
    clearFeedback();
    if (!isSupabaseConfigured) {
      setErrorMessage("Konfigurasi Supabase belum lengkap. Google Sign-In belum dapat dijalankan.");
      return;
    }

    setBusy(true);
    try {
      const redirectTo = Linking.createURL("auth/callback");
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;
      if (!data.url) throw new Error("URL autentikasi Google tidak tersedia.");

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type === "success") {
        const callbackUrl = new URL(result.url);
        const callbackError =
          callbackUrl.searchParams.get("error_description") ||
          callbackUrl.searchParams.get("error");
        if (callbackError) throw new Error(callbackError);

        const code = callbackUrl.searchParams.get("code");
        if (!code) throw new Error("Kode autentikasi tidak ditemukan. Silakan coba lagi.");

        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) throw exchangeError;
        setNotice("Berhasil masuk dengan Google.");
      } else if (result.type === "locked") {
        throw new Error("Google Sign-In gagal dibuka. Silakan coba lagi.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Tidak dapat masuk dengan Google.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async () => {
    clearFeedback();
    if (!isSupabaseConfigured) {
      setErrorMessage("Konfigurasi Supabase belum lengkap. Tambahkan publishable key pada environment Expo.");
      return;
    }
    if (!fullName.trim() || !email.trim() || password.length < 8) {
      setErrorMessage("Lengkapi nama dan email. Password minimal 8 karakter.");
      return;
    }

    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo: Linking.createURL("auth/callback"),
        data: { full_name: fullName.trim(), phone: phone.trim() },
      },
    });

    if (!error && data.session && data.user) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          user_id: data.user.id,
          full_name: fullName.trim(),
          phone: phone.trim(),
        },
        { onConflict: "user_id" },
      );
      if (profileError) setErrorMessage("Akun dibuat, tetapi profil belum tersimpan. Silakan masuk kembali.");
    }

    setBusy(false);
    if (error) {
      setErrorMessage(error.message);
    } else if (!data.session) {
      setNotice("Pendaftaran berhasil. Silakan periksa email untuk verifikasi akun sebelum masuk.");
    } else {
      setNotice("Akun berhasil dibuat.");
    }
  };

  const handleForgotPassword = async () => {
    clearFeedback();
    if (!isSupabaseConfigured || !email.trim()) {
      setErrorMessage("Masukkan email akun terlebih dahulu.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${Linking.createURL("auth/callback")}?flow=recovery`,
    });
    setBusy(false);

    if (error) setErrorMessage(error.message);
    else setNotice("Jika email terdaftar, tautan pemulihan password akan dikirim.");
  };

  const handlePasswordUpdate = async () => {
    clearFeedback();
    if (newPassword.length < 8) {
      setErrorMessage("Password baru minimal 8 karakter.");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);

    if (error) setErrorMessage(error.message);
    else {
      setNotice("Password berhasil diperbarui.");
      router.replace("/auth");
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) setErrorMessage(error.message);
    else router.replace("/");
  };

  if (authLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
        <Text className="mt-3 text-muted-foreground">Memeriksa sesi akun…</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Akun Sultan Haramain", headerShown: true }} />
      <KeyboardAvoidingView
        className="flex-1 bg-background"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 22, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6 mt-4">
            <Text className="text-sm font-semibold tracking-widest text-primary">SULTAN HARAMAIN</Text>
            <Text variant="title" className="mt-2 text-3xl">Akun Anda</Text>
            <Text className="mt-2 text-muted-foreground">
              Buat akun untuk memulai perjalanan Anda bersama Sultan Haramain.
            </Text>
          </View>

          {!isSupabaseConfigured ? (
            <View className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
              <Text className="font-semibold">Konfigurasi belum lengkap</Text>
              <Text className="mt-1 text-sm text-muted-foreground">
                Isi EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY pada environment Expo. Jangan gunakan service-role key.
              </Text>
            </View>
          ) : null}

          {errorMessage ? (
            <View className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3">
              <Text className="text-sm text-red-600">{errorMessage}</Text>
            </View>
          ) : null}
          {notice ? (
            <View className="mb-4 rounded-xl border border-emerald-600/30 bg-emerald-600/10 p-3">
              <Text className="text-sm text-emerald-700">{notice}</Text>
            </View>
          ) : null}

          {user && resetMode ? (
            <View className="gap-4 rounded-2xl border border-border bg-card p-5">
              <Text variant="subtitle">Buat password baru</Text>
              <Text className="text-sm text-muted-foreground">Masukkan password baru untuk akun Anda.</Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Password baru (min. 8 karakter)"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry
                autoCapitalize="none"
                style={inputStyle}
              />
              <Pressable
                onPress={() => void handlePasswordUpdate()}
                disabled={busy}
                className="min-h-12 items-center justify-center rounded-xl bg-primary px-4"
              >
                <Text className="font-semibold text-primary-foreground">{busy ? "Menyimpan…" : "Perbarui password"}</Text>
              </Pressable>
            </View>
          ) : user ? (
            <View className="gap-4 rounded-2xl border border-border bg-card p-5">
              <View className="h-14 w-14 items-center justify-center rounded-full bg-secondary">
                <Text variant="title" className="text-primary">{(profileName || user.email || "U").slice(0, 1).toUpperCase()}</Text>
              </View>
              <View>
                <Text variant="subtitle">{profileLoading ? "Memuat profil…" : profileName || "Pengguna Sultan Haramain"}</Text>
                <Text className="mt-1 text-sm text-muted-foreground">{user.email}</Text>
              </View>
              <View className="rounded-xl bg-secondary p-4">
                <Text className="font-semibold">Level akses akun</Text>
                {rolesLoading ? (
                  <Text className="mt-2 text-sm text-muted-foreground">Memuat level akun…</Text>
                ) : (
                  <View className="mt-3 flex-row flex-wrap gap-2">
                    {accountRoles.map((role) => (
                      <View key={role} className="rounded-full border border-primary/30 bg-background px-3 py-1.5">
                        <Text className="text-xs font-semibold text-primary">
                          {role === "admin" ? "Admin" : role === "mitra" ? "Mitra" : role === "jamaah" ? "Jamaah" : role === "calon_jamaah" || role === "user" ? "Calon Jamaah" : role}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
                <Text className="mt-3 text-sm text-muted-foreground">
                  Level akun hanya dapat ditingkatkan oleh Admin setelah data dan persyaratan diverifikasi.
                </Text>
              </View>
              <Pressable
                onPress={() => void handleSignOut()}
                disabled={busy}
                className="min-h-12 items-center justify-center rounded-xl border border-border px-4"
              >
                <Text className="font-semibold">{busy ? "Memproses…" : "Keluar dari akun"}</Text>
              </Pressable>

              <Pressable
                onPress={() => router.push("/delete-account")}
                disabled={busy}
                className="min-h-12 items-center justify-center rounded-xl border border-red-500/40 px-4"
              >
                <Text className="font-semibold text-red-600">Hapus Akun</Text>
              </Pressable>
            </View>
          ) : (
            <View className="gap-4 rounded-2xl border border-border bg-card p-5">
              <View className="flex-row rounded-xl bg-secondary p-1">
                <Pressable
                  onPress={() => { setMode("signin"); clearFeedback(); }}
                  className={`min-h-10 flex-1 items-center justify-center rounded-lg ${mode === "signin" ? "bg-background" : ""}`}
                >
                  <Text className="font-semibold">Masuk</Text>
                </Pressable>
                <Pressable
                  onPress={() => { setMode("signup"); clearFeedback(); }}
                  className={`min-h-10 flex-1 items-center justify-center rounded-lg ${mode === "signup" ? "bg-background" : ""}`}
                >
                  <Text className="font-semibold">Daftar</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => void handleGoogleSignIn()}
                disabled={busy || !isSupabaseConfigured}
                className="min-h-12 flex-row items-center justify-center rounded-xl border border-border bg-background px-4"
                style={{ opacity: busy || !isSupabaseConfigured ? 0.6 : 1 }}
              >
                <Text className="mr-3 text-lg font-bold text-primary">G</Text>
                <Text className="font-semibold">
                  {busy ? "Menghubungkan…" : "Lanjutkan dengan Google"}
                </Text>
              </Pressable>
              <View className="flex-row items-center gap-3">
                <View className="h-px flex-1 bg-border" />
                <Text className="text-xs text-muted-foreground">atau gunakan email</Text>
                <View className="h-px flex-1 bg-border" />
              </View>

              {mode === "signup" ? (
                <>
                  <View className="gap-2">
                    <Text className="font-medium">Nama lengkap</Text>
                    <TextInput value={fullName} onChangeText={setFullName} placeholder="Nama sesuai identitas" placeholderTextColor={colors.mutedForeground} autoCapitalize="words" style={inputStyle} />
                  </View>
                  <View className="gap-2">
                    <Text className="font-medium">Nomor WhatsApp (opsional)</Text>
                    <TextInput value={phone} onChangeText={setPhone} placeholder="08xxxxxxxxxx" placeholderTextColor={colors.mutedForeground} keyboardType="phone-pad" style={inputStyle} />
                  </View>
                </>
              ) : null}

              <View className="gap-2">
                <Text className="font-medium">{mode === "signup" ? "Email" : "Email atau username Mitra"}</Text>
                <TextInput value={email} onChangeText={setEmail} placeholder={mode === "signup" ? "nama@email.com" : "nama@email.com atau username"} placeholderTextColor={colors.mutedForeground} autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={inputStyle} />
              </View>
              <View className="gap-2">
                <Text className="font-medium">Password</Text>
                <TextInput value={password} onChangeText={setPassword} placeholder="Minimal 8 karakter" placeholderTextColor={colors.mutedForeground} secureTextEntry autoCapitalize="none" autoComplete={mode === "signup" ? "new-password" : "password"} style={inputStyle} />
              </View>

              <Pressable
                onPress={() => void (mode === "signup" ? handleSignUp() : handleSignIn())}
                disabled={busy || !isSupabaseConfigured}
                className="min-h-12 items-center justify-center rounded-xl bg-primary px-4"
                style={{ opacity: busy || !isSupabaseConfigured ? 0.6 : 1 }}
              >
                <Text className="font-semibold text-primary-foreground">
                  {busy ? "Mohon tunggu…" : mode === "signup" ? "Buat akun" : "Masuk"}
                </Text>
              </Pressable>

              {mode === "signin" ? (
                <Pressable onPress={() => void handleForgotPassword()} disabled={busy}>
                  <Text className="text-center text-sm font-medium text-primary">Lupa password?</Text>
                </Pressable>
              ) : (
                <Text className="text-center text-xs text-muted-foreground">
                  Dengan mendaftar, Anda menyetujui Kebijakan Privasi kami dan akun Anda otomatis dimulai sebagai Calon Jamaah. Perubahan level akses hanya dapat dilakukan oleh Admin.
                </Text>
              )}
            </View>
          )}

          <Text className="mt-6 text-center text-xs leading-5 text-muted-foreground">
            Data akun dan jamaah dilindungi autentikasi serta kebijakan akses database. Jangan membagikan password atau kode verifikasi kepada siapa pun.
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/privacy-policy")}
            className="mt-2 min-h-[44px] items-center justify-center px-4 active:opacity-60"
          >
            <Text className="text-center text-sm font-semibold text-primary underline">
              Kebijakan Privasi (Privacy Policy)
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
