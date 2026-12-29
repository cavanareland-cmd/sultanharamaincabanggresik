import { useState } from "react";
import { PackagesList } from "@/components/mobile/PackagesList";
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { DisplayText } from "@/components/ui/DisplayText";
import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useToast } from "@/components/ui/Toast";

const WHATSAPP_URL = "https://wa.me/628113107707?text=" + encodeURIComponent(
  "Halo Sultan Haramain Gresik, saya ingin mengetahui paket umrah terbaru.",
);

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useThemeColors();
  const toast = useToast();
  const [openingWhatsApp, setOpeningWhatsApp] = useState(false);

  const openWhatsApp = async () => {
    if (openingWhatsApp) return;
    setOpeningWhatsApp(true);
    try {
      await Linking.openURL(WHATSAPP_URL);
    } catch {
      toast.show({ message: "WhatsApp belum dapat dibuka." });
    } finally {
      setOpeningWhatsApp(false);
    }
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.inset }}>
        <View className="relative w-full overflow-hidden" style={{ aspectRatio: 1920 / 1088, backgroundColor: colors.heroGround }}>
          <Image
            source={require("../assets/hero-haramain.jpg")}
            resizeMode="cover"
            accessible
            accessibilityLabel="Masjidil Haram dan Masjid Nabawi pada malam hari"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[colors.heroOverlayStart, colors.heroOverlayEnd]}
            locations={[0.3, 1]}
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
          />
          <View className="flex-1 justify-end px-margin pb-inset" style={{ paddingTop: insets.top + space.inset }}>
            <Text className="mb-stack text-xs font-semibold tracking-[2px]" style={{ color: colors.heroMuted }}>
              SULTAN HARAMAIN · GRESIK
            </Text>
            <DisplayText
              accessibilityRole="header"
              size={36}
              weight="700"
              letterSpacing={-0.5}
              style={{ color: colors.heroForeground, lineHeight: 44 }}
            >
              Paket Umrah
            </DisplayText>
            <Text className="mt-stack max-w-[330px] text-base leading-6" style={{ color: colors.heroMuted }}>
              Jadwal dan layanan resmi untuk perjalanan ibadah Anda.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Masuk atau daftar akun Sultan Haramain"
              onPress={() => router.push("/auth")}
              className="mt-4 min-h-11 self-start flex-row items-center justify-center rounded-full bg-primary px-5"
            >
              <Text className="font-semibold text-primary-foreground">Masuk / Daftar Akun</Text>
            </Pressable>
          </View>
        </View>

        <View className="px-margin pt-group">
          <Text variant="subtitle" accessibilityRole="header" className="text-[22px]">
            Jadwal perjalanan
          </Text>
          <Text className="mt-stack text-sm leading-5 text-muted-foreground">
            Paket yang ditampilkan mengikuti data terbaru yang dipublikasikan di website Sultan Haramain.
          </Text>
          <PackagesList />
          <View className="mt-group min-h-[44px] flex-row items-center gap-item">
            <SymbolView {...symbolProps("shield")} size={20} tintColor={colors.primary} />
            <Text className="text-sm font-medium text-muted-foreground">Izin PPIU 04042300022560003</Text>
          </View>
        </View>
      </ScrollView>

      <View className="border-t border-border bg-background px-margin pt-inset" style={{ paddingBottom: Math.max(insets.bottom, space.item) }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tanya paket terbaru melalui WhatsApp"
          accessibilityState={{ disabled: openingWhatsApp }}
          disabled={openingWhatsApp}
          onPress={() => void openWhatsApp()}
          className="min-h-[52px] w-full flex-row items-center justify-center gap-item rounded-control bg-primary px-inset active:bg-primary/90"
        >
          <SymbolView {...symbolProps("message")} size={20} tintColor={colors.primaryForeground} />
          <Text className="font-semibold text-primary-foreground">
            {openingWhatsApp ? "Membuka WhatsApp…" : "Tanya paket via WhatsApp"}
          </Text>
        </Pressable>
        <Text className="mt-stack text-center text-sm text-muted-foreground">0811-3107-707</Text>
      </View>
    </View>
  );
}
