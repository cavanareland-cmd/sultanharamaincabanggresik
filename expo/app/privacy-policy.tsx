import { ScrollView, View } from "react-native";
import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";

const SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: "Tentang kebijakan ini",
    paragraphs: [
      "Kebijakan Privasi (Privacy Policy) ini berlaku untuk aplikasi Sultan Haramain Gresik milik PT Sultan Barokah Haramain – Kantor Cabang Gresik, Jl. Samanhudi No. 37, Gresik (izin PPIU 04042300022560003).",
      "Kebijakan ini menjelaskan data apa yang ditangani aplikasi, untuk apa, dan layanan mana yang menerimanya.",
    ],
  },
  {
    title: "Data yang kami tangani",
    paragraphs: [
      "Tanpa akun: Anda dapat melihat beranda dan daftar paket tanpa mendaftar. Aplikasi hanya mengambil daftar paket dari website kami dan tidak meminta data diri Anda.",
      "Saat mendaftar dengan email: nama lengkap, alamat email, password, dan nomor WhatsApp (opsional) yang Anda isi sendiri.",
      "Saat masuk dengan Google: alamat email dan nama dari akun Google Anda. Kami tidak menerima password Google Anda.",
      "Setelah masuk: profil Anda (nama dan nomor WhatsApp) serta level akses akun (Calon Jamaah, Jamaah, Mitra, atau Admin) yang ditetapkan oleh Admin.",
    ],
  },
  {
    title: "Tujuan penggunaan",
    paragraphs: [
      "Data tersebut dipakai untuk membuat dan mengamankan akun Anda, menampilkan profil dan level akses Anda, mengirim email verifikasi dan pemulihan password, serta melayani Anda sebagai calon jamaah, jamaah, atau mitra.",
      "Aplikasi ini tidak menampilkan iklan dan tidak melacak aktivitas Anda di aplikasi lain.",
    ],
  },
  {
    title: "Pihak yang menerima data",
    paragraphs: [
      "Supabase: layanan akun dan basis data yang menyimpan data akun dan profil Anda.",
      "Google: hanya bila Anda memilih “Lanjutkan dengan Google”, untuk memverifikasi identitas Anda.",
      "WhatsApp: tombol WhatsApp membuka aplikasi WhatsApp dengan pesan yang sudah disiapkan. Pesan baru terkirim jika Anda sendiri yang mengirimnya.",
      "Kami tidak menjual data pribadi Anda.",
    ],
  },
  {
    title: "Data di perangkat Anda",
    paragraphs: [
      "Sesi masuk Anda disimpan di penyimpanan aman perangkat agar Anda tidak perlu masuk berulang kali. Sesi ini terhapus saat Anda keluar dari akun.",
    ],
  },
  {
    title: "Menghapus akun",
    paragraphs: [
      "Anda dapat menghapus akun kapan saja dari layar Akun → Hapus Akun. Akses masuk dan data profil Anda akan dihapus. Catatan operasional atau keuangan yang wajib disimpan dapat tetap dipertahankan sesuai ketentuan.",
    ],
  },
  {
    title: "Kontak",
    paragraphs: [
      "Pertanyaan tentang kebijakan ini dapat disampaikan ke PT Sultan Barokah Haramain – Kantor Cabang Gresik melalui WhatsApp 0811-3107-707 atau langsung di Jl. Samanhudi No. 37, Gresik.",
    ],
  },
];

export default function PrivacyPolicyScreen() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <Stack.Screen options={{ title: "Kebijakan Privasi", headerShown: true }} />
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ padding: 22, paddingBottom: insets.bottom + 36 }}
      >
        <Text className="text-sm font-semibold tracking-widest text-primary">SULTAN HARAMAIN GRESIK</Text>
        <Text variant="title" className="mt-2 text-3xl">Kebijakan Privasi</Text>
        <Text className="mt-1 text-sm text-muted-foreground">Privacy Policy</Text>

        {SECTIONS.map((section) => (
          <View key={section.title} className="mt-7">
            <Text variant="subtitle">{section.title}</Text>
            {section.paragraphs.map((paragraph) => (
              <Text key={paragraph} className="mt-3 text-sm leading-6 text-muted-foreground">
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </>
  );
}
