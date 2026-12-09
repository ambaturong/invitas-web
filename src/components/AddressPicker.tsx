"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, LocateFixed, X, Check, Loader2 } from "lucide-react";
import {
  AddressValue,
  applyReverse,
  getDistricts,
  getProvinces,
  getRegencies,
  isAddressComplete,
  reverseGeocode,
} from "@/lib/alamat";

type Props = {
  value: AddressValue;
  onChange: (value: AddressValue) => void;
};

const DEFAULT_CENTER = { lat: -6.2, lng: 106.816 }; // Jakarta

const inputClass =
  "w-full px-3 py-2.5 rounded-xl text-xs font-medium bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none";

export default function AddressPicker({ value, onChange }: Props) {
  const [notice, setNotice] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);
  const [mapOpen, setMapOpen] = useState<boolean>(false);

  const provinces = getProvinces();
  const regencies = value.provinceId ? getRegencies(value.provinceId) : [];
  const districts = value.regencyId ? getDistricts(value.regencyId) : [];

  const set = (patch: Partial<AddressValue>) => onChange({ ...value, ...patch });

  const onProvince = (id: string) => {
    const p = provinces.find((x) => x.id === id);
    set({
      provinceId: id,
      provinceName: p?.name ?? "",
      regencyId: "",
      regencyName: "",
      districtId: "",
      districtName: "",
    });
  };

  const onRegency = (id: string) => {
    const r = regencies.find((x) => x.id === id);
    set({
      regencyId: id,
      regencyName: r?.name ?? "",
      districtId: "",
      districtName: "",
    });
  };

  const onDistrict = (id: string) => {
    const d = districts.find((x) => x.id === id);
    set({ districtId: id, districtName: d?.name ?? "" });
  };

  // Mengisi alamat dari koordinat. Dipakai oleh tombol lokasi dan oleh pin di peta.
  const applyCoords = async (lat: number, lng: number) => {
    setBusy(true);
    try {
      const r = await reverseGeocode(lat, lng);
      const { value: next, unmatched } = applyReverse(value, r, lat, lng);
      onChange(next);
      setNotice(
        unmatched.length > 0
          ? `Koordinat tersimpan. Data ${unmatched.join(", ")} tidak cocok otomatis, silakan pilih manual.`
          : "Alamat terisi dari lokasi Anda. Periksa lagi sebelum checkout."
      );
    } catch {
      onChange({ ...value, lat, lng });
      setNotice(
        "Koordinat tersimpan, tetapi alamat tidak bisa dibaca otomatis. Silakan isi manual."
      );
    } finally {
      setBusy(false);
    }
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setNotice("Browser ini tidak mendukung deteksi lokasi. Isi alamat secara manual.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        void applyCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setBusy(false);
        setNotice(
          err.code === 1
            ? "Izin lokasi ditolak. Isi alamat secara manual atau pilih di peta."
            : "Lokasi tidak bisa dideteksi. Coba lagi atau isi manual."
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  return (
    <div className="col-span-2 space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={locateMe}
          disabled={busy}
          className="bloom-pill-btn px-3.5 py-2 bg-[var(--bg-pill)] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5 text-[#D26230]" />
          )}
          <span>Gunakan lokasi saya</span>
        </button>
        <button
          type="button"
          onClick={() => setMapOpen(true)}
          className="bloom-pill-btn px-3.5 py-2 bg-[var(--bg-pill)] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5 text-[#D26230]" />
          <span>Pilih di peta</span>
        </button>
      </div>

      {notice && (
        <p className="text-[11px] font-semibold opacity-80">{notice}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="text-[11px] font-bold">
          Provinsi *
          <select
            required
            value={value.provinceId}
            onChange={(e) => onProvince(e.target.value)}
            className={`${inputClass} mt-1`}
          >
            <option value="">Pilih provinsi</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[11px] font-bold">
          Kota / Kabupaten *
          <select
            required
            disabled={!value.provinceId}
            value={value.regencyId}
            onChange={(e) => onRegency(e.target.value)}
            className={`${inputClass} mt-1 disabled:opacity-50`}
          >
            <option value="">Pilih kota/kabupaten</option>
            {regencies.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[11px] font-bold">
          Kecamatan *
          <select
            required
            disabled={!value.regencyId}
            value={value.districtId}
            onChange={(e) => onDistrict(e.target.value)}
            className={`${inputClass} mt-1 disabled:opacity-50`}
          >
            <option value="">Pilih kecamatan</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[11px] font-bold">
          Kode Pos
          <input
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={value.postalCode}
            onChange={(e) =>
              set({ postalCode: e.target.value.replace(/\D/g, "").slice(0, 5) })
            }
            placeholder="Contoh: 15117"
            className={`${inputClass} mt-1`}
          />
        </label>

        <label className="text-[11px] font-bold sm:col-span-2">
          Nama jalan & nomor rumah *
          <input
            type="text"
            required
            value={value.street}
            onChange={(e) => set({ street: e.target.value })}
            placeholder="Jl. Mawar No. 12"
            className={`${inputClass} mt-1`}
          />
        </label>

        <label className="text-[11px] font-bold">
          RT / RW
          <input
            type="text"
            value={value.rtRw}
            onChange={(e) => set({ rtRw: e.target.value })}
            placeholder="003/008"
            className={`${inputClass} mt-1`}
          />
        </label>

        <label className="text-[11px] font-bold">
          Patokan (opsional)
          <input
            type="text"
            value={value.landmark}
            onChange={(e) => set({ landmark: e.target.value })}
            placeholder="Dekat masjid, pagar hitam"
            className={`${inputClass} mt-1`}
          />
        </label>
      </div>

      {value.lat !== null && value.lng !== null && (
        <p className="text-[11px] opacity-75">
          Titik peta: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      )}

      {!isAddressComplete(value) && (
        <p className="text-[11px] opacity-60">
          Lengkapi provinsi, kota, kecamatan, dan nama jalan.
        </p>
      )}

      {mapOpen && (
        <MapPinModal
          initial={
            value.lat !== null && value.lng !== null
              ? { lat: value.lat, lng: value.lng }
              : null
          }
          onClose={() => setMapOpen(false)}
          onConfirm={(lat, lng) => {
            setMapOpen(false);
            void applyCoords(lat, lng);
          }}
        />
      )}
    </div>
  );
}

function MapPinModal({
  initial,
  onClose,
  onConfirm,
}: {
  initial: { lat: number; lng: number } | null;
  onClose: () => void;
  onConfirm: (lat: number, lng: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [pos, setPos] = useState<{ lat: number; lng: number }>(
    initial ?? DEFAULT_CENTER
  );

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current || mapRef.current) return;

      const start = initial ?? DEFAULT_CENTER;
      const map = L.map(containerRef.current).setView(
        [start.lat, start.lng],
        initial ? 16 : 13
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      const icon = L.divIcon({
        className: "",
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        html:
          '<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;background:#D26230;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>',
      });

      const marker = L.marker([start.lat, start.lng], {
        draggable: true,
        icon,
      }).addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        setPos({ lat: p.lat, lng: p.lng });
      });
      map.on("click", (e) => {
        marker.setLatLng(e.latlng);
        setPos({ lat: e.latlng.lat, lng: e.latlng.lng });
      });

      mapRef.current = map;
      markerRef.current = marker;
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Peta dibuat sekali saat modal dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-2xl bg-[var(--bg-surface)] rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-sm font-extrabold">Pilih titik alamat</p>
            <p className="text-[11px] opacity-70">
              Klik peta atau geser pin, lalu konfirmasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-[var(--bg-pill)] cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div ref={containerRef} className="w-full h-[360px]" />

        <div className="flex items-center justify-between gap-3 px-5 py-3">
          <p className="text-[11px] opacity-75">
            {pos.lat.toFixed(5)}, {pos.lng.toFixed(5)}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="bloom-pill-btn px-4 py-2 bg-[var(--bg-pill)] text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => onConfirm(pos.lat, pos.lng)}
              className="bloom-pill-btn px-4 py-2 bg-[#D26230] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Pakai titik ini</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
