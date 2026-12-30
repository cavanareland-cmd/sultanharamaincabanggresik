import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Code2,
  Database,
  Globe2,
  Mail,
  Server,
  ShieldCheck,
  Smartphone,
  Wrench,
} from "lucide-react";

import { Footer } from "@/components/site/Footer";
import { Navbar } from "@/components/site/Navbar";
import type { SiteContentMap } from "@/lib/content.functions";

export const Route = createFileRoute("/documentation")({
  head: () => ({
    meta: [
      { title: "Documentation & Panduan Teknis | Sultan Haramain Gresik" },
      {
        name: "description",
        content:
          "Dokumentasi publik proses pengembangan website, email bisnis, infrastruktur, database, dan pemeliharaan digital Sultan Haramain Gresik.",
      },
    ],
  }),
  component: DocumentationPage,
});

const content = {} as SiteContentMap;

const chapters = [
  { id: "email", number: "01", title: "Email Bisnis", detail: "Domain email, penerimaan pesan, dan pengiriman email resmi.", icon: Mail, status: "Panduan tersedia" },
  { id: "domain", number: "02", title: "Domain & Hosting", detail: "Domain, DNS, hosting, dan pengelolaan deployment.", icon: Globe2, status: "Segera dilengkapi" },
  { id: "source-code", number: "03", title: "Source Code & GitHub", detail: "Repository, branch, commit, pull request, dan riwayat perubahan.", icon: Code2, status: "Segera dilengkapi" },
  { id: "workflow", number: "04", title: "Alur Development", detail: "Perencanaan fitur, implementasi, debugging, dan rilis.", icon: Wrench, status: "Segera dilengkapi" },
  { id: "backend", number: "05", title: "Database & Backend", detail: "Arsitektur backend, Supabase, dan integrasi frontend.", icon: Database, status: "Segera dilengkapi" },
  { id: "website", number: "06", title: "Fitur Website", detail: "Dokumentasi fitur publik, admin, dan Label Center.", icon: BookOpen, status: "Segera dilengkapi" },
  { id: "android", number: "07", title: "Android & Play Store", detail: "Persiapan aplikasi Android dan publikasi aplikasi.", icon: Smartphone, status: "Segera dilengkapi" },
  { id: "troubleshooting", number: "08", title: "Troubleshooting", detail: "Catatan error, analisis penyebab, perbaikan, dan verifikasi.", icon: CircleAlert, status: "Segera dilengkapi" },
];

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-gold">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-7 text-foreground/60">{description}</p>
    </div>
  );
}

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <li className="relative grid grid-cols-[2.25rem_1fr] gap-3 pb-7 last:pb-0">
      <span className="flex size-9 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-xs font-bold text-gold">{number}</span>
      <div>
        <h3 className="font-semibold text-foreground">{title}</h3>
        <div className="mt-2 text-sm leading-7 text-foreground/65">{children}</div>
      </div>
    </li>
  );
}

function DocumentationPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="relative overflow-hidden border-b border-foreground/10 bg-[radial-gradient(ellipse_at_top_right,rgba(196,157,78,.18),transparent_48%),linear-gradient(135deg,var(--surface),var(--background)_65%)] px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-semibold text-gold">
              <BookOpen className="size-3.5" /> Pusat Dokumentasi
            </div>
            <h1 className="mt-6 max-w-4xl font-display text-4xl font-semibold leading-tight text-foreground sm:text-6xl">
              Dokumentasi & Panduan Teknis
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-foreground/65 sm:text-base">
              Catatan perjalanan pengembangan sistem digital Sultan Haramain Gresik. Berisi tujuan, tahapan konfigurasi, proses pengujian, dan pembelajaran agar setiap pekerjaan dapat dipahami serta diulang dengan aman.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#email" className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-sm font-bold text-gold-foreground transition hover:bg-brand-gold-light">Mulai dari Email Bisnis <ChevronRight className="size-4" /></a>
              <a href="#daftar-panduan" className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-5 py-3 text-sm font-semibold text-foreground/80 transition hover:bg-foreground/5">Lihat semua topik</a>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:py-16">
          <div className="min-w-0 space-y-14">
            <section id="email" className="scroll-mt-28">
              <SectionTitle eyebrow="Bab 01 · Panduan tersedia" title="Setup Email Bisnis" description="Membangun alamat email dengan domain perusahaan, menerima pesan melalui layanan penerusan email, dan mengirim email menggunakan layanan SMTP." />
              <div className="mb-6 rounded-2xl border border-gold/20 bg-gold/[0.06] p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-gold" />
                  <div>
                    <p className="text-sm font-semibold text-gold">Hasil yang sudah dikonfirmasi</p>
                    <p className="mt-1 text-sm leading-6 text-foreground/65">Alamat info@sultanharamaingresik.com sudah dapat menerima email melalui forwarding dan digunakan untuk uji kirim dari Gmail. Pengujian lanjutan menunjukkan email uji berhasil masuk ke Inbox penerima.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 sm:p-7">
                <h3 className="text-lg font-semibold text-foreground">A. Gambaran arsitektur</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-foreground/10 bg-muted/60 p-4"><Mail className="size-5 text-gold" /><p className="mt-3 text-sm font-semibold">ImprovMX</p><p className="mt-1 text-xs leading-5 text-foreground/55">Meneruskan email masuk ke kotak Gmail tujuan.</p></div>
                  <div className="rounded-xl border border-foreground/10 bg-muted/60 p-4"><Server className="size-5 text-gold" /><p className="mt-3 text-sm font-semibold">Brevo</p><p className="mt-1 text-xs leading-5 text-foreground/55">Autentikasi domain dan layanan pengiriman email SMTP.</p></div>
                  <div className="rounded-xl border border-foreground/10 bg-muted/60 p-4"><ShieldCheck className="size-5 text-gold" /><p className="mt-3 text-sm font-semibold">DNS di Vercel</p><p className="mt-1 text-xs leading-5 text-foreground/55">Tempat pengelolaan record domain untuk layanan email.</p></div>
                </div>
                <p className="mt-4 text-xs leading-6 text-foreground/45">Rumahweb merupakan tempat pengelolaan/registrasi domain. DNS domain saat ini dikelola melalui Vercel. Perubahan record harus dilakukan dengan hati-hati agar tidak mengganggu website.</p>
              </div>

              <div className="mt-6 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 sm:p-7">
                <h3 className="text-lg font-semibold text-foreground">B. Tahapan konfigurasi</h3>
                <ol className="mt-6">
                  <Step number="01" title="Siapkan domain dan akses DNS">Pastikan domain aktif dan panel DNS yang berwenang sudah dapat diakses. Dalam konfigurasi ini, domain email menggunakan <strong className="text-foreground">sultanharamaingresik.com</strong> dan record DNS dikelola di Vercel.</Step>
                  <Step number="02" title="Atur penerimaan email melalui ImprovMX">Tambahkan domain pada ImprovMX, lalu daftarkan alamat alias yang diperlukan dan alamat Gmail tujuan penerusan. Untuk tahap awal, alamat yang digunakan adalah <strong className="text-foreground">info@sultanharamaingresik.com</strong>.</Step>
                  <Step number="03" title="Pasang record MX dan SPF">Ikuti nilai MX dan SPF yang ditampilkan oleh ImprovMX pada panel DNS. Pastikan record lama yang masih diperlukan tidak terhapus. Jangan membuat record MX ganda yang bertentangan.</Step>
                  <Step number="04" title="Uji penerimaan email">Kirim email dari alamat eksternal ke alamat info. Periksa apakah pesan diteruskan ke Gmail tujuan. Pada pengujian awal pesan sempat masuk Spam; setelah pengujian dan penyesuaian, email berikutnya berhasil masuk Inbox.</Step>
                  <Step number="05" title="Autentikasi domain di Brevo">Tambahkan domain pengirim di Brevo dan pasang record autentikasi/DKIM yang diberikan Brevo ke DNS. Tunggu verifikasi hingga status domain terautentikasi. Jangan menyalin record DKIM dari domain lain.</Step>
                  <Step number="06" title="Siapkan identitas pengirim di Gmail">Tambahkan alamat info sebagai alamat pengirim (Send mail as) pada Gmail. Gunakan detail SMTP yang diberikan Brevo sesuai petunjuk akun, kemudian selesaikan proses verifikasi email.</Step>
                  <Step number="07" title="Uji pengiriman keluar">Kirim pesan uji dari Gmail dengan memilih identitas info. Periksa alamat pengirim yang terlihat oleh penerima, keterkiriman pesan, dan folder Inbox/Spam. Pengujian terakhir yang dilaporkan berhasil masuk ke Inbox penerima.</Step>
                </ol>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5">
                  <h3 className="font-semibold text-foreground">Record dan komponen yang terlibat</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground/60">
                    <li>• MX: mengarahkan email masuk ke ImprovMX.</li>
                    <li>• SPF: membantu mengotorisasi layanan pengirim.</li>
                    <li>• DKIM: tanda tangan autentikasi email dari Brevo.</li>
                    <li>• DMARC: kebijakan dan pelaporan autentikasi domain.</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5">
                  <h3 className="font-semibold text-foreground">Checklist verifikasi</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground/60">
                    <li>• Email masuk diteruskan ke Gmail.</li>
                    <li>• Email keluar menggunakan identitas info@.</li>
                    <li>• Domain pengirim terautentikasi di Brevo.</li>
                    <li>• Uji penerimaan dan pengiriman berhasil.</li>
                  </ul>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-5">
                <div className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-200" />
                  <div>
                    <h3 className="font-semibold text-amber-100">Catatan keamanan kredensial</h3>
                    <p className="mt-2 text-sm leading-6 text-foreground/65">Jangan pernah menaruh password Gmail, SMTP key, API key, access token, recovery code, atau isi file environment pada halaman dokumentasi, source code publik, screenshot, maupun contoh konfigurasi. Simpan rahasia hanya pada pengelola kredensial resmi atau Environment Variables Vercel dengan akses terbatas. Contoh nama variabel boleh didokumentasikan, tetapi nilainya tidak boleh dipublikasikan.</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5">
                <h3 className="font-semibold text-foreground">Troubleshooting singkat</h3>
                <div className="mt-4 space-y-4 text-sm">
                  <div><p className="font-medium text-foreground">Email tidak diterima</p><p className="mt-1 leading-6 text-foreground/55">Periksa status MX, alamat tujuan forwarding, dan folder Spam. Lakukan pengujian dari alamat eksternal lain.</p></div>
                  <div><p className="font-medium text-foreground">Email keluar gagal dikirim</p><p className="mt-1 leading-6 text-foreground/55">Periksa ulang status autentikasi domain, konfigurasi SMTP pada pengirim, serta apakah kredensial masih aktif. Jangan membagikan kredensial saat meminta bantuan.</p></div>
                  <div><p className="font-medium text-foreground">Email masuk Spam</p><p className="mt-1 leading-6 text-foreground/55">Periksa SPF, DKIM, dan DMARC. Uji kembali setelah perubahan DNS terpropagasi dan hindari mengirim pesan massal sebelum reputasi pengiriman terbentuk.</p></div>
                </div>
              </div>
            </section>

            <section id="daftar-panduan" className="scroll-mt-28">
              <SectionTitle eyebrow="Peta dokumentasi" title="Daftar Panduan" description="Bab-bab berikut akan diisi bertahap mengikuti proses development dan perubahan yang benar-benar dilakukan pada project." />
              <div className="grid gap-3 sm:grid-cols-2">
                {chapters.map((chapter) => {
                  const Icon = chapter.icon;
                  const available = chapter.id === "email";
                  return (
                    <a key={chapter.id} href={available ? "#email" : "#daftar-panduan"} className="group rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-5 transition hover:border-gold/35 hover:bg-foreground/[0.045]">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold tracking-[.18em] text-gold">{chapter.number}</span>
                        <Icon className="size-5 text-foreground/45 transition group-hover:text-gold" />
                      </div>
                      <h3 className="mt-4 font-semibold text-foreground">{chapter.title}</h3>
                      <p className="mt-2 min-h-10 text-xs leading-5 text-foreground/55">{chapter.detail}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-foreground/10 pt-3">
                        <span className={available ? "text-xs font-medium text-gold" : "text-xs text-foreground/35"}>{chapter.status}</span>
                        <ChevronRight className="size-4 text-foreground/35 transition group-hover:translate-x-1 group-hover:text-gold" />
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>

            <section id="standar" className="scroll-mt-28">
              <SectionTitle eyebrow="Standar dokumentasi" title="Prinsip pencatatan" description="Setiap panduan baru akan mengikuti format yang konsisten agar mudah ditelusuri dan tidak menyesatkan." />
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Tujuan", "Alasan dan hasil yang ingin dicapai."],
                  ["Prasyarat", "Akun, akses, layanan, dan kondisi awal."],
                  ["Langkah kerja", "Urutan tindakan yang benar-benar dilakukan."],
                  ["Konfigurasi", "Nama pengaturan dan contoh aman tanpa secret."],
                  ["Pengujian", "Cara memverifikasi hasil dan status akhirnya."],
                  ["Pemecahan masalah", "Gejala, penyebab, solusi, dan catatan pencegahan."],
                ].map(([title, description]) => (
                  <div key={title} className="rounded-xl border border-foreground/10 bg-foreground/[0.025] p-4">
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-foreground/55">{description}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="h-fit space-y-5 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.035] p-5">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-gold">Navigasi halaman</p>
              <nav className="mt-4 space-y-1 text-sm">
                <a href="#email" className="block rounded-lg px-3 py-2 text-foreground/70 transition hover:bg-foreground/5 hover:text-foreground">01 · Email Bisnis</a>
                <a href="#daftar-panduan" className="block rounded-lg px-3 py-2 text-foreground/70 transition hover:bg-foreground/5 hover:text-foreground">Daftar Panduan</a>
                <a href="#standar" className="block rounded-lg px-3 py-2 text-foreground/70 transition hover:bg-foreground/5 hover:text-foreground">Prinsip Dokumentasi</a>
              </nav>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-gold/[0.06] p-5">
              <ShieldCheck className="size-6 text-gold" />
              <h3 className="mt-3 font-semibold text-foreground">Aman untuk publik</h3>
              <p className="mt-2 text-xs leading-6 text-foreground/55">Dokumentasi ini tidak memuat password, token, private key, SMTP credential, atau isi file environment.</p>
            </div>
            <Link to="/" className="inline-flex items-center gap-2 text-xs text-foreground/45 transition hover:text-gold">Kembali ke website <ArrowUpRight className="size-3.5" /></Link>
          </aside>
        </div>
      </main>
      <Footer content={content} />
    </div>
  );
}
