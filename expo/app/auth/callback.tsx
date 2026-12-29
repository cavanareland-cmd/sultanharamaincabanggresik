import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import type { EmailOtpType } from "@supabase/supabase-js";

import { Text } from "@/components/ui/Text";
import { supabase } from "@/lib/supabase";
import { useThemeColors } from "@/lib/theme";

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

const allowedOtpTypes = new Set<EmailOtpType>([
  "signup",
  "recovery",
  "invite",
  "email_change",
  "email",
]);

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{
    code?: string | string[];
    token_hash?: string | string[];
    type?: string | string[];
    flow?: string | string[];
    error?: string | string[];
    error_description?: string | string[];
  }>();
  const router = useRouter();
  const colors = useThemeColors();
  const [message, setMessage] = useState("Memverifikasi tautan akun…");

  useEffect(() => {
    let active = true;

    const completeAuthentication = async () => {
      const callbackError = first(params.error_description) || first(params.error);
      if (callbackError) {
        if (active) setMessage("Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.");
        return;
      }

      const code = first(params.code);
      const tokenHash = first(params.token_hash);
      const type = first(params.type);

      let error: Error | null = null;
      let recovery = false;

      if (code) {
        const result = await supabase.auth.exchangeCodeForSession(code);
        error = result.error;
        recovery = type === "recovery" || first(params.flow) === "recovery";
      } else if (tokenHash && type && allowedOtpTypes.has(type as EmailOtpType)) {
        const result = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: type as EmailOtpType,
        });
        error = result.error;
        recovery = type === "recovery" || first(params.flow) === "recovery";
      } else {
        error = new Error("Tautan verifikasi tidak lengkap.");
      }

      if (!active) return;
      if (error) {
        setMessage("Verifikasi gagal atau tautan sudah kedaluwarsa. Silakan minta tautan baru.");
        return;
      }

      router.replace(recovery ? { pathname: "/auth", params: { mode: "reset" } } : "/auth");
    };

    void completeAuthentication();
    return () => {
      active = false;
    };
  }, [params.code, params.token_hash, params.type, params.flow, params.error, params.error_description, router]);

  return (
    <>
      <Stack.Screen options={{ title: "Verifikasi akun", headerShown: true }} />
      <View className="flex-1 items-center justify-center bg-background p-6">
        <ActivityIndicator color={colors.primary} />
        <Text className="mt-4 text-center text-muted-foreground">{message}</Text>
      </View>
    </>
  );
}
