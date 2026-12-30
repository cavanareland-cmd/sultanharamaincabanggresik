import {
  CalendarDays,
  Check,
  ChevronRight,
  Compass,
  Hotel,
  MapPin,
  MessageCircle,
  PlaneTakeoff,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { UmrahPackage } from "@/lib/content.functions";
import { waLink } from "@/lib/site";

export function PackageCard({ pkg }: { pkg: UmrahPackage }) {
  const [selectedVariant, setSelectedVariant] = useState<number>(0);

  const activeVariant = pkg.variants[selectedVariant];
  const displayPrice = activeVariant ? activeVariant.price_label : pkg.price_label;

  return (
    <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-foreground/10 bg-card/85 p-6 shadow-2xl backdrop-blur-2xl transition-all duration-300 hover:border-gold/40 hover:shadow-brand-gold/10">
      {/* Subtle Top Ambient Glow */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 h-36 w-48 rounded-full bg-gold/10 blur-3xl pointer-events-none transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      />

      <div>
        {/* Badges Row */}
        <div className="flex flex-wrap items-center gap-1.5">
          {pkg.badges.map((badge, idx) => (
            <span
              key={badge}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide ${
                idx === 0
                  ? "border border-gold/40 bg-gold/15 text-gold"
                  : "border border-foreground/10 bg-foreground/5 text-muted-foreground"
              }`}
            >
              {badge}
            </span>
          ))}
          {pkg.duration_days && (
            <span className="ml-auto rounded-full border border-foreground/10 bg-foreground/5 px-2.5 py-0.5 text-[11px] font-mono text-muted-foreground">
              {pkg.duration_days} Hari
            </span>
          )}
        </div>

        {/* Package Title */}
        <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-foreground group-hover:text-gold transition-colors leading-snug">
          {pkg.title}
        </h3>

        {/* Pricing Display */}
        <div className="mt-3 flex items-baseline gap-2 border-b border-foreground/10 pb-4">
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Mulai</span>
          <span className="font-display text-3xl font-extrabold text-gold tracking-tight">
            {displayPrice}
          </span>
          <span className="text-xs text-muted-foreground">/ jamaah</span>
        </div>

        {/* Key Itinerary Specs */}
        <div className="mt-5 space-y-2.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-2.5 rounded-xl border border-foreground/5 bg-foreground/[0.03] p-2.5">
            <CalendarDays className="size-4 shrink-0 text-gold" />
            <div className="truncate">
              <span className="text-foreground/90 font-medium">Keberangkatan:</span>{" "}
              {pkg.departure_date_label || "Jadwal Reguler"}
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-foreground/5 bg-foreground/[0.03] p-2.5">
            <PlaneTakeoff className="size-4 shrink-0 text-gold" />
            <div className="truncate">
              <span className="text-foreground/90 font-medium">Penerbangan:</span>{" "}
              {pkg.airlines || "Maskapai Bintang 5"} ({pkg.departure_city || "Surabaya"})
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-foreground/5 bg-foreground/[0.03] p-2.5">
            <Hotel className="size-4 shrink-0 text-gold mt-0.5" />
            <div className="min-w-0 flex-1 text-[11px] leading-relaxed">
              <div>
                <span className="text-foreground/80 font-medium">Makkah:</span>{" "}
                {activeVariant?.hotel_makkah || pkg.hotel_makkah || "Hotel Bintang 4"}
              </div>
              <div className="mt-0.5">
                <span className="text-foreground/80 font-medium">Madinah:</span>{" "}
                {activeVariant?.hotel_madinah || pkg.hotel_madinah || "Hotel Bintang 4"}
              </div>
            </div>
          </div>
        </div>

        {/* Variants Selector (if package has Gold/Silver etc.) */}
        {pkg.variants.length > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
              Pilihan Kategori Kamar / Hotel:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {pkg.variants.map((v, idx) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => setSelectedVariant(idx)}
                  className={`rounded-xl border p-2 text-left transition-all ${
                    selectedVariant === idx
                      ? "border-gold/60 bg-gold/10 text-foreground shadow-sm"
                      : "border-foreground/10 bg-foreground/5 text-muted-foreground hover:bg-foreground/10"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-gold">
                    <span>{v.name}</span>
                    {selectedVariant === idx && <Check className="size-3 text-gold" />}
                  </div>
                  <div className="text-[11px] font-semibold text-foreground/90 mt-0.5">
                    {v.price_label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Included Items preview */}
        {pkg.includes.length > 0 && (
          <div className="mt-4 border-t border-foreground/5 pt-3">
            <div className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
              Fasilitas Termasuk:
            </div>
            <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {pkg.includes.slice(0, 4).map((inc) => (
                <li key={inc} className="flex items-center gap-1.5 text-[11px] text-foreground/80">
                  <Check className="size-3 text-gold shrink-0" />
                  <span className="truncate">{inc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {pkg.notes && (
          <p className="mt-3 text-[11px] italic text-muted-foreground/75">
            *{pkg.notes}
          </p>
        )}
      </div>

      {/* Card Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-foreground/10">
        <Button
          asChild
          className="flex-1 rounded-xl bg-gradient-to-r from-brand-gold-dark via-brand-gold to-brand-gold-light text-black font-bold shadow-lg shadow-brand-gold/15 hover:opacity-95 text-xs h-10"
        >
          <a
            href={waLink(`pendaftaran ${pkg.title}`)}
            target="_blank"
            rel="noreferrer"
          >
            Daftar Sekarang
          </a>
        </Button>

        <Button
          asChild
          variant="outline"
          className="rounded-xl border-foreground/15 bg-foreground/5 text-foreground hover:bg-foreground/10 hover:border-foreground/25 text-xs h-10 px-4"
        >
          <a
            href={waLink(`tanya ketersediaan seat ${pkg.title}`)}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle className="size-3.5 mr-1.5 text-[#25D366]" />
            Tanya Seat
          </a>
        </Button>
      </div>
    </div>
  );
}
