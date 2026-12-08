import { supabase } from "@/lib/supabase";

// Harga halaman Paket Layanan yang disimpan di tabel public.site_settings.
// Nilai default dipakai kalau tabel belum ada atau gagal dibaca.
export const SITE_SETTING_DEFAULTS = {
  paket_digital_mulai: 35000,
  paket_fisik_per_pcs: 4500,
  paket_bundling_per_pcs: 6000,
  label_nama_min_per_pcs: 400,
  label_nama_max_per_pcs: 500,
} as const;

export type SiteSettingKey = keyof typeof SITE_SETTING_DEFAULTS;
export type SiteSettings = Record<SiteSettingKey, number>;

export const SITE_SETTING_LABELS: Record<SiteSettingKey, string> = {
  paket_digital_mulai: "Paket 1 Digital: harga mulai (Rp)",
  paket_fisik_per_pcs: "Paket 2 Fisik: harga per pcs (Rp)",
  paket_bundling_per_pcs: "Paket 3 Bundling: harga per pcs (Rp)",
  label_nama_min_per_pcs: "Cetak label nama: minimal per pcs (Rp)",
  label_nama_max_per_pcs: "Cetak label nama: maksimal per pcs (Rp)",
};

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const result: SiteSettings = { ...SITE_SETTING_DEFAULTS };
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value");

  if (error || !data) return result;

  for (const row of data) {
    const key = row.key as SiteSettingKey;
    if (key in SITE_SETTING_DEFAULTS) {
      result[key] = Number(row.value);
    }
  }
  return result;
}

export const formatRupiahPlain = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
