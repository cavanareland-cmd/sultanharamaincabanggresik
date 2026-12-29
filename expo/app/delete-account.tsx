import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, TextInput, View } from "react-native";
import { Stack, useRouter } from "expo-router";

import { Text } from "@/components/ui/Text";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useThemeColors } from "@/lib/theme";

export default function DeleteAccountScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const colors = useThemeColors();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const confirmDeletion = async () => {
    if (!user?.email || !password || busy) return;
    setBusy(true);
    setErrorMessage("");

    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password,
    });
    if (verifyError) {
      setBusy(false);
      setErrorMessage("Password tidak sesuai. Akun Anda belum dihapus.");
      return;
    }

    const { error } = await supabase.functions.invoke("delete-account", {
      body: { confirmation: "DELETE_MY_ACCOUNT" },
    });
    if (error) {
      setBusy(false);
      setErrorMessage(error.message || "Penghapusan belum berhasil. Silakan coba kembali atau hubungi layanan bantuan.");
      return;
    }

    await supabase.auth.signOut({ scope: "local" });
    setBusy(false);
    Alert.alert("Akun berhasil dihapus", "Akun Sultan Haramain dan data profil terkait telah dihapus.", [
      { text: "Selesai", onPress: () => router.replace("/") },
    ]);
  };

  const askConfirmation = () => {
    if (!password.trim()) {
      setErrorMessage("Masukkan password untuk melanjutkan.");
      return;
    }
    Alert.alert(
      "Hapus akun secara permanen?",
      "Tindakan ini tidak dapat dibatalkan. Profil, akses login, dan data akun terkait akan dihapus. Catatan operasional atau keuangan yang wajib disimpan dapat tetap dipertahankan sesuai ketentuan.",
      [
        { text: "Batal", style: "cancel" },
        { text: "Ya, hapus akun", style: "destructive", onPress: () => void confirmDeletion() },
      ],
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: "Hapus Akun", headerShown: true }} />
      <View className="flex-1 bg-background p-6">
        <View className="rounded-2xl border border-border bg-card p-5">
          <Text variant="title" className="text-2xl">Penghapusan Akun</Text>
          <Text className="mt-3 text-sm leading-6 text-muted-foreground">
            Akun yang akan dihapus:
          </Text>
          <Text className="mt-1 font-semibold">{user?.email ?? "Tidak ada sesi aktif"}</Text>
          <Text className="mt-4 text-sm leading-6 text-muted-foreground">
            Untuk keamanan, masukkan kembali password akun Anda. Setelah dikonfirmasi, akses login dan data profil akan dihapus dari sistem Sultan Haramain.
          </Text>

          <Text className="mb-2 mt-5 font-medium">Verifikasi password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            editable={!busy}
            placeholder="Masukkan password saat ini"
            placeholderTextColor={colors.mutedForeground}
            className="min-h-12 rounded-xl border border-border bg-background px-4 text-foreground"
          />

          {errorMessage ? (
            <View className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3">
              <Text className="text-sm text-red-600">{errorMessage}</Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={askConfirmation}
            disabled={busy || !user?.email}
            className="mt-5 min-h-12 items-center justify-center rounded-xl bg-red-600 px-4"
            style={{ opacity: busy || !user?.email ? 0.55 : 1 }}
          >
            {busy ? <ActivityIndicator color="#ffffff" /> : <Text className="font-semibold text-white">Hapus akun saya</Text>}
          </Pressable>
          <Pressable onPress={() => router.back()} disabled={busy} className="mt-3 min-h-11 items-center justify-center">
            <Text className="font-medium text-primary">Batalkan</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}
