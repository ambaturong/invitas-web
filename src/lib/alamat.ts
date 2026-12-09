import wilayah from "@/lib/wilayah/wilayah.json";

// Data wilayah Indonesia (provinsi, kota/kabupaten, kecamatan) disimpan di file lokal.
// Sumber: API wilayah Indonesia (emsifa, gratis). Tidak perlu koneksi ke layanan lain saat checkout.

export type Option = { id: string; name: string };

export type AddressValue = {
  provinceId: string;
  provinceName: string;
  regencyId: string;
  regencyName: string;
  districtId: string;
  districtName: string;
  street: string;
  rtRw: string;
  postalCode: string;
  landmark: string;
  lat: number | null;
  lng: number | null;
};

export const EMPTY_ADDRESS: AddressValue = {
  provinceId: "",
  provinceName: "",
  regencyId: "",
  regencyName: "",
  districtId: "",
  districtName: "",
  street: "",
  rtRw: "",
  postalCode: "",
  landmark: "",
  lat: null,
  lng: null,
};

type WilayahData = {
  provinces: Option[];
  regencies: Record<string, Option[]>;
  districts: Record<string, Option[]>;
};

const data = wilayah as WilayahData;

export const getProvinces = (): Option[] => data.provinces;
export const getRegencies = (provinceId: string): Option[] =>
  data.regencies[provinceId] ?? [];
export const getDistricts = (regencyId: string): Option[] =>
  data.districts[regencyId] ?? [];

export function isAddressComplete(a: AddressValue): boolean {
  return Boolean(
    a.provinceId && a.regencyId && a.districtId && a.street.trim()
  );
}

export function formatAddress(a: AddressValue): string {
  const parts = [a.street.trim()];
  if (a.rtRw.trim()) parts.push(`RT/RW ${a.rtRw.trim()}`);
  parts.push(`Kec. ${a.districtName}`, a.regencyName, a.provinceName);
  let text = parts.join(", ");
  if (a.postalCode.trim()) text += ` ${a.postalCode.trim()}`;
  if (a.landmark.trim()) text += ` (Patokan: ${a.landmark.trim()})`;
  if (a.lat !== null && a.lng !== null) {
    text += ` [Koordinat: ${a.lat.toFixed(6)}, ${a.lng.toFixed(6)}]`;
  }
  return text;
}

// Nama resmi di OpenStreetMap sering berbeda dengan daftar Kemendagri.
const PROVINCE_ALIASES: Record<string, string> = {
  "DAERAH KHUSUS IBUKOTA JAKARTA": "DKI JAKARTA",
  "DAERAH ISTIMEWA YOGYAKARTA": "DI YOGYAKARTA",
  "NANGGROE ACEH DARUSSALAM": "ACEH",
};

// Menyamakan penulisan nama wilayah: "Kota Tangerang" = "TANGERANG" = "Kab. Tangerang".
const normalizeName = (s: string): string => {
  const base = s
    .toUpperCase()
    .replace(/^(KOTA|KABUPATEN|KAB\.?|KECAMATAN|KEC\.?)\s+/, "")
    .replace(/[^A-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return PROVINCE_ALIASES[base] ?? base;
};

export function findOption(
  options: Option[],
  candidates: Array<string | undefined>
): Option | undefined {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const wanted = normalizeName(candidate);
    const hit = options.find((o) => normalizeName(o.name) === wanted);
    if (hit) return hit;
  }
  return undefined;
}

// Kandidat nama per tingkat. Nominatim menaruh nama provinsi/kota di field yang berbeda-beda,
// misalnya Jakarta: provinsi ada di "city", dan kota di "city_district".
export type ReverseResult = {
  province: string[];
  regency: string[];
  district: string[];
  street?: string;
  postalCode?: string;
};

// Mengubah koordinat menjadi alamat lewat OpenStreetMap Nominatim (gratis, batas 1 permintaan/detik).
export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<ReverseResult> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=id&lat=${lat}&lon=${lng}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  const json = (await res.json()) as {
    address?: Record<string, string | undefined>;
  };
  const a = json.address ?? {};
  const street = [a.road, a.house_number].filter(Boolean).join(" ");
  const pick = (...keys: string[]) =>
    keys.map((k) => a[k]).filter((v): v is string => Boolean(v));
  return {
    province: pick("state", "province", "region", "city"),
    regency: pick("city", "county", "municipality", "regency", "town", "city_district"),
    district: pick("city_district", "district", "subdistrict", "suburb", "village"),
    street: street || undefined,
    postalCode: a.postcode,
  };
}

// Mengisi dropdown dari hasil reverse geocoding. Yang tidak cocok dibiarkan kosong untuk dipilih manual.
export function applyReverse(
  prev: AddressValue,
  r: ReverseResult,
  lat: number,
  lng: number
): { value: AddressValue; unmatched: string[] } {
  // Hanya field yang cocok yang ditimpa. Pilihan pengguna yang tidak cocok dibiarkan.
  const unmatched: string[] = [];
  const next: AddressValue = { ...prev, lat, lng };

  const prov = findOption(getProvinces(), r.province);
  if (!prov) {
    unmatched.push("provinsi");
    return { value: { ...next, street: r.street || prev.street, postalCode: r.postalCode || prev.postalCode }, unmatched };
  }
  next.provinceId = prov.id;
  next.provinceName = prov.name;
  next.regencyId = "";
  next.regencyName = "";
  next.districtId = "";
  next.districtName = "";

  const reg = findOption(getRegencies(prov.id), r.regency);
  if (!reg) {
    unmatched.push("kota/kabupaten");
    return { value: { ...next, street: r.street || prev.street, postalCode: r.postalCode || prev.postalCode }, unmatched };
  }
  next.regencyId = reg.id;
  next.regencyName = reg.name;

  const dist = findOption(getDistricts(reg.id), r.district);
  if (!dist) unmatched.push("kecamatan");
  if (dist) {
    next.districtId = dist.id;
    next.districtName = dist.name;
  }

  return {
    value: {
      ...next,
      street: r.street || prev.street,
      postalCode: r.postalCode || prev.postalCode,
    },
    unmatched,
  };
}
