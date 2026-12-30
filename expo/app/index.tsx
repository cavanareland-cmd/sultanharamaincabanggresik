import { useRef, useState } from "react";
import { PackagesList } from "@/components/mobile/PackagesList";
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SymbolView, type SFSymbol } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { DisplayText } from "@/components/ui/DisplayText";
import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { useToast } from "@/components/ui/Toast";

const BRAND_GREEN = "#07543f";
const BRAND_DARK = "#063d30";
const BRAND_GOLD = "#c9a44c";
const WHATSAPP_URL = "https://wa.me/628113107707?text=" + encodeURIComponent(
  "Halo Sultan Haramain Gresik, saya ingin mengetahui paket umrah terbaru.",
);

type QuickActionProps = {
  icon: SFSymbol;
  title: string;
  subtitle: string;
  onPress: () => void;
};

function QuickAction({ icon, title, subtitle, onPress }: QuickActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
    >
      <View style={styles.quickIcon}>
        <SymbolView {...symbolProps(icon)} size={25} tintColor={BRAND_GREEN} />
      </View>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickSubtitle}>{subtitle}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useThemeColors();
  const toast = useToast();
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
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

  const openWebsite = async (path: string) => {
    try {
      await Linking.openURL(`https://www.sultanharamaingresik.com${path}`);
    } catch {
      toast.show({ message: "Halaman belum dapat dibuka." });
    }
  };

  const scrollToPackages = () => scrollRef.current?.scrollTo({ y: 610, animated: true });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar style="dark" />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: colors.card }]}>
          <Image
            source={{ uri: "https://www.sultanharamaingresik.com/sultan-haramain-logo.png" }}
            resizeMode="contain"
            accessibilityLabel="Logo resmi Sultan Barokah Haramain Gresik"
            style={styles.logo}
          />
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="Hubungi Sultan Haramain" onPress={() => void openWhatsApp()} style={styles.headerIcon}>
              <SymbolView {...symbolProps("bell")} size={22} tintColor={BRAND_GREEN} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Masuk ke akun" onPress={() => router.push("/auth")} style={styles.profileButton}>
              <SymbolView {...symbolProps("person")} size={21} tintColor="#ffffff" />
            </Pressable>
          </View>
        </View>

        <View style={styles.heroWrap}>
          <Image
            source={require("../assets/hero-haramain.jpg")}
            resizeMode="cover"
            accessibilityLabel="Suasana Masjidil Haram"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={["rgba(255,255,255,0.03)", "rgba(255,255,255,0.93)"]}
            locations={[0.24, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroContent}>
            <Text style={styles.eyebrow}>SAHABAT PERJALANAN IBADAH ANDA</Text>
            <DisplayText size={34} weight="700" letterSpacing={-0.7} style={styles.heroTitle}>
              Bersama Menuju\nTanah Suci
            </DisplayText>
            <Text style={styles.heroDescription}>
              Ibadah nyaman, pelayanan sepenuh hati.
            </Text>
            <Pressable onPress={() => void openWebsite("/tentang-kami")} style={styles.heroButton}>
              <Text style={styles.heroButtonText}>Tentang Kami</Text>
              <SymbolView {...symbolProps("arrow.right")} size={17} tintColor="#ffffff" />
            </Pressable>
          </View>
          <View style={styles.heroDots}>
            <View style={[styles.dot, styles.activeDot]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>

        <View style={styles.quickGrid}>
          <QuickAction icon="calendar" title="Jadwal" subtitle="Keberangkatan" onPress={scrollToPackages} />
          <QuickAction icon="doc.text" title="Informasi" subtitle="Jamaah" onPress={() => void openWebsite("/informasi-jamaah")} />
          <QuickAction icon="bag" title="Label" subtitle="Koper" onPress={() => void openWebsite("/label-center")} />
          <QuickAction icon="headphones" title="Layanan" subtitle="Bantuan" onPress={() => void openWhatsApp()} />
        </View>

        <Pressable onPress={() => void openWebsite("/")} style={styles.announcement}>
          <View style={styles.announcementIcon}>
            <SymbolView {...symbolProps("bell")} size={28} tintColor={BRAND_GREEN} />
          </View>
          <View style={styles.announcementCopy}>
            <Text style={styles.announcementTitle}>Informasi & Pengumuman</Text>
            <Text style={styles.announcementText}>Dapatkan kabar terbaru seputar paket, jadwal, dan layanan umrah.</Text>
          </View>
          <View style={styles.announcementArrow}>
            <SymbolView {...symbolProps("arrow.right")} size={18} tintColor={BRAND_DARK} />
          </View>
        </Pressable>

        <View style={styles.sectionHeading}>
          <View style={styles.sectionTitleRow}>
            <SymbolView {...symbolProps("airplane")} size={22} tintColor={BRAND_GREEN} />
            <Text style={styles.sectionTitle}>Paket & Keberangkatan</Text>
          </View>
          <Pressable onPress={scrollToPackages}>
            <Text style={styles.seeAll}>Lihat Semua →</Text>
          </Pressable>
        </View>
        <View style={styles.packagesWrap}>
          <PackagesList />
        </View>

        <View style={styles.serviceGrid}>
          <Pressable style={styles.serviceTile} onPress={() => router.push("/auth")}>
            <SymbolView {...symbolProps("shield")} size={24} tintColor={BRAND_GREEN} />
            <Text style={styles.serviceTitle}>Status</Text>
            <Text style={styles.serviceSub}>Pendaftaran</Text>
          </Pressable>
          <Pressable style={styles.serviceTile} onPress={() => router.push("/auth")}>
            <SymbolView {...symbolProps("creditcard")} size={24} tintColor={BRAND_GREEN} />
            <Text style={styles.serviceTitle}>Akun</Text>
            <Text style={styles.serviceSub}>& Pembayaran</Text>
          </Pressable>
          <Pressable style={styles.serviceTile} onPress={() => void openWebsite("/panduan-umrah")}>
            <SymbolView {...symbolProps("book")} size={24} tintColor={BRAND_GREEN} />
            <Text style={styles.serviceTitle}>Panduan</Text>
            <Text style={styles.serviceSub}>Umrah</Text>
          </Pressable>
          <Pressable style={styles.serviceTile} onPress={() => void openWebsite("/faq")}>
            <SymbolView {...symbolProps("questionmark.circle")} size={24} tintColor={BRAND_GREEN} />
            <Text style={styles.serviceTitle}>FAQ</Text>
            <Text style={styles.serviceSub}>Bantuan</Text>
          </Pressable>
        </View>

        <View style={styles.quoteBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.quoteText}>Semoga setiap langkah menuju Baitullah menjadi perjalanan yang penuh berkah.</Text>
            <View style={styles.goldLine} />
          </View>
          <SymbolView {...symbolProps("sparkles")} size={48} tintColor={BRAND_GOLD} />
        </View>
        <Text style={styles.license}>Sultan Barokah Haramain Gresik · Izin PPIU 04042300022560003</Text>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 10), backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <Pressable onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })} style={styles.tabItem}>
          <SymbolView {...symbolProps("house")} size={22} tintColor={BRAND_GREEN} />
          <Text style={styles.activeTabText}>Beranda</Text>
        </Pressable>
        <Pressable onPress={scrollToPackages} style={styles.tabItem}>
          <SymbolView {...symbolProps("calendar")} size={22} tintColor="#777f7b" />
          <Text style={styles.tabText}>Jadwal</Text>
        </Pressable>
        <Pressable onPress={() => void openWebsite("/informasi")} style={styles.tabItem}>
          <SymbolView {...symbolProps("doc.text")} size={22} tintColor="#777f7b" />
          <Text style={styles.tabText}>Informasi</Text>
        </Pressable>
        <Pressable onPress={() => void openWhatsApp()} style={styles.tabItem}>
          <SymbolView {...symbolProps("headphones")} size={22} tintColor="#777f7b" />
          <Text style={styles.tabText}>Bantuan</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/auth")} style={styles.tabItem}>
          <SymbolView {...symbolProps("ellipsis")} size={22} tintColor="#777f7b" />
          <Text style={styles.tabText}>Akun</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { minHeight: 88, paddingHorizontal: 20, paddingBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  logo: { width: 206, height: 58 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#f8efd9" },
  profileButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: BRAND_GREEN },
  heroWrap: { marginHorizontal: 16, marginTop: 14, height: 330, borderRadius: 24, overflow: "hidden", backgroundColor: "#e9eee9" },
  heroContent: { flex: 1, justifyContent: "flex-end", padding: 22, paddingBottom: 40 },
  eyebrow: { color: BRAND_GREEN, fontSize: 10, fontWeight: "800", letterSpacing: 1.4, marginBottom: 10 },
  heroTitle: { color: BRAND_DARK, lineHeight: 39 },
  heroDescription: { color: "#313b36", fontSize: 14, marginTop: 8, maxWidth: 245 },
  heroButton: { marginTop: 16, minHeight: 43, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: BRAND_GREEN, borderRadius: 24, paddingHorizontal: 18 },
  heroButtonText: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  heroDots: { position: "absolute", bottom: 14, alignSelf: "center", flexDirection: "row", gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.8)" },
  activeDot: { width: 19, backgroundColor: BRAND_GREEN },
  quickGrid: { marginHorizontal: 16, marginTop: 16, paddingVertical: 16, paddingHorizontal: 8, flexDirection: "row", gap: 5, backgroundColor: "#fdfaf3", borderRadius: 20, borderWidth: 1, borderColor: "#d8bd7b" },
  quickAction: { flex: 1, minWidth: 0, alignItems: "center", paddingVertical: 5, borderRadius: 14 },
  pressed: { opacity: 0.72 },
  quickIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: "#f3e4bd", alignItems: "center", justifyContent: "center", marginBottom: 8 },
  quickTitle: { color: "#063d30", fontWeight: "800", fontSize: 12, textAlign: "center" },
  quickSubtitle: { color: "#746747", fontSize: 10, textAlign: "center", marginTop: 2 },
  announcement: { marginHorizontal: 16, marginTop: 16, minHeight: 104, borderRadius: 18, backgroundColor: BRAND_DARK, borderWidth: 1, borderColor: BRAND_GOLD, padding: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  announcementIcon: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: BRAND_GOLD },
  announcementCopy: { flex: 1 },
  announcementTitle: { color: "#ffffff", fontSize: 14, fontWeight: "800" },
  announcementText: { color: "#f3ead5", fontSize: 11, lineHeight: 16, marginTop: 4 },
  announcementArrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center" },
  sectionHeading: { marginHorizontal: 20, marginTop: 25, marginBottom: 2, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { color: "#1d2822", fontSize: 17, fontWeight: "800" },
  seeAll: { color: BRAND_GREEN, fontSize: 12, fontWeight: "700" },
  packagesWrap: { paddingHorizontal: 16 },
  serviceGrid: { marginHorizontal: 16, marginTop: 20, flexDirection: "row", flexWrap: "wrap", gap: 10 },
  serviceTile: { flexBasis: "47%", flexGrow: 1, minHeight: 108, paddingVertical: 14, paddingHorizontal: 8, borderRadius: 16, borderWidth: 1, borderColor: "#d8bd7b", backgroundColor: "#fffdf8", alignItems: "center", justifyContent: "center" },
  serviceTitle: { color: "#063d30", fontSize: 13, fontWeight: "800", marginTop: 8 },
  serviceSub: { color: "#746747", fontSize: 11, marginTop: 2 },
  quoteBanner: { marginHorizontal: 16, marginTop: 20, marginBottom: 12, borderRadius: 20, padding: 18, backgroundColor: BRAND_DARK, flexDirection: "row", alignItems: "center", gap: 12 },
  quoteText: { color: "#ffffff", fontSize: 14, fontWeight: "600", lineHeight: 21 },
  goldLine: { width: 55, height: 3, borderRadius: 2, backgroundColor: BRAND_GOLD, marginTop: 12 },
  license: { color: "#7a827d", fontSize: 9, textAlign: "center", marginHorizontal: 16, marginBottom: 10 },
  bottomBar: { minHeight: 66, paddingTop: 9, paddingHorizontal: 8, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 4, minHeight: 48 },
  activeTabText: { color: BRAND_GREEN, fontSize: 10, fontWeight: "800" },
  tabText: { color: "#7b827e", fontSize: 10, fontWeight: "500" },
});
