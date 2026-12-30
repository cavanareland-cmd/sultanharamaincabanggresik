import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Linking, Pressable, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useToast } from "@/components/ui/Toast";

type MobilePackage = {
  id: string;
  title: string;
  price_label: string;
  duration_days: number | null;
  departure_date_label: string;
  departure_city: string;
  airlines: string;
  badges: string[];
  image_url: string;
};

type ApiResponse = { apiVersion: number; packages: MobilePackage[] };

export function PackagesList() {
  const colors = useThemeColors();
  const toast = useToast();
  const [packages, setPackages] = useState<MobilePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setFailed(false);
      try {
        const response = await fetch("https://www.sultanharamaingresik.com/api/mobile/v1/packages", {
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Request failed");
        const payload = (await response.json()) as ApiResponse;
        if (payload.apiVersion !== 1 || !Array.isArray(payload.packages)) throw new Error("Invalid API response");
        if (active) setPackages(payload.packages);
      } catch {
        if (active) {
          setPackages([]);
          setFailed(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [reload]);

  const ask = async (title?: string) => {
    const subject = title ? `paket ${title}` : "paket umrah terbaru";
    const message = `Halo Sultan Haramain Gresik, saya ingin mengetahui informasi ${subject}.`;
    try {
      await Linking.openURL(`https://wa.me/628113107707?text=${encodeURIComponent(message)}`);
    } catch {
      toast.show({ message: "WhatsApp belum dapat dibuka." });
    }
  };

  if (loading) {
    return <View className="mt-group min-h-[140px] items-center justify-center rounded-card border border-border"><ActivityIndicator color={colors.primary} /><Text className="mt-stack text-sm text-muted-foreground">Memuat paket umrah…</Text></View>;
  }

  if (failed) {
    return <View className="mt-group rounded-card border border-border p-inset"><Text className="font-semibold">Paket belum dapat dimuat</Text><Text className="mt-stack text-sm text-muted-foreground">Periksa koneksi internet, lalu coba lagi.</Text><Pressable onPress={() => setReload((value) => value + 1)} className="mt-group min-h-[44px] items-center justify-center rounded-control bg-primary"><Text className="font-semibold text-primary-foreground">Coba lagi</Text></Pressable></View>;
  }

  if (packages.length === 0) {
    return <View className="mt-group rounded-card border border-border p-inset"><Text className="font-semibold">Belum ada paket yang dipublikasikan</Text><Text className="mt-stack text-sm text-muted-foreground">Hubungi tim Gresik untuk informasi jadwal terbaru.</Text></View>;
  }

  return <View className="mt-group gap-group">{packages.map((pkg) => (
    <View key={pkg.id} className="overflow-hidden rounded-card border bg-card" style={{ borderColor: "#c9a44c", backgroundColor: "#fffdf8" }}>
      {pkg.image_url && !failedImages.includes(pkg.id) ? (
        <Image source={{ uri: pkg.image_url }} resizeMode="cover" accessibilityLabel={pkg.title} onError={() => setFailedImages((items) => [...items, pkg.id])} style={{ width: "100%", height: 164, backgroundColor: "#063d30" }} />
      ) : (
        <View style={{ height: 126, backgroundColor: "#063d30", alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: "#c9a44c" }}>
          <Text style={{ color: "#c9a44c", fontSize: 11, fontWeight: "800", letterSpacing: 2 }}>SULTAN BAROKAH HARAMAIN</Text>
          <Text style={{ color: "#ffffff", fontSize: 20, fontWeight: "800", marginTop: 8 }}>PAKET UMRAH</Text>
        </View>
      )}
      <View className="p-inset">
        {pkg.badges.length ? <Text className="text-xs font-semibold" style={{ color: "#9b762d" }}>{pkg.badges.join(" · ")}</Text> : null}
        <Text className="mt-stack text-lg font-semibold leading-6">{pkg.title}</Text>
        <Text className="mt-stack text-base font-bold" style={{ color: "#07543f" }}>{pkg.price_label || "Hubungi kami"}</Text>
        {pkg.duration_days ? <Text className="mt-stack text-sm text-muted-foreground">{pkg.duration_days} hari perjalanan</Text> : null}
        {pkg.departure_date_label ? <Text className="mt-stack text-sm text-muted-foreground">Keberangkatan: {pkg.departure_date_label}</Text> : null}
        {pkg.departure_city ? <Text className="mt-stack text-sm text-muted-foreground">Dari: {pkg.departure_city}</Text> : null}
        {pkg.airlines ? <Text className="mt-stack text-sm text-muted-foreground">Maskapai: {pkg.airlines}</Text> : null}
        <Pressable accessibilityRole="button" onPress={() => void ask(pkg.title)} className="mt-group min-h-[44px] flex-row items-center justify-center gap-item rounded-control bg-primary px-inset">
          <SymbolView {...symbolProps("message")} size={18} tintColor={colors.primaryForeground} />
          <Text className="font-semibold text-primary-foreground">Tanya paket ini</Text>
        </Pressable>
      </View>
    </View>
  ))}</View>;
}
