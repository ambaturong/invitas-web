"use client";

import { useEffect, useState } from "react";
import TemplateCanvas from "./TemplateCanvas";
import {
  SITE_SETTING_DEFAULTS,
  SiteSettings,
  fetchSiteSettings,
} from "@/lib/siteSettings";
import {
  templateForTheme,
  defaultValues,
  sanitizeValues,
} from "@/lib/templates";
import {
  X,
  Upload,
  FileText,
  Eye,
  Check,
  Users,
  ShoppingBag,
  Lock,
  Maximize2,
  Minimize2,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Sparkles,
} from "lucide-react";
import {
  Product,
  PackageType,
  AspectRatioType,
  EventDetails,
  CartItem,
  UserProfile,
} from "@/lib/types";

interface CustomizeModalProps {
  product: Product;
  currentUser: UserProfile | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
  onRequireAuthForCart: (pendingItem: CartItem) => void;
}

const HARI_ID = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

const BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatIndonesianDateTime(dateIso: string, timeStr: string): string {
  if (!dateIso) return "Tanggal & Waktu Acara";
  const parts = dateIso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateIso;
  const [year, month, day] = parts;
  const dt = new Date(year, month - 1, day);
  const dayName = HARI_ID[dt.getDay()] || "";
  const monthName = BULAN_ID[month - 1] || "";
  const formattedTime = timeStr ? timeStr.replace(":", ".") : "09.00";
  return `${dayName}, ${day} ${monthName} ${year} • ${formattedTime} WIB`;
}

function getDefaultTemplatePreset(product: Product) {
  const catId = Number(product.category_id);
  if (catId === 2) {
    return {
      eventTitle: "Walimatul Khitan & Syukuran",
      hostNames: "Ananda Muhammad Al-Fatih",
      rawDate: "2026-12-20",
      rawTime: "10:00",
      eventLocation: "Aula Griya Serbaguna, Tangerang",
    };
  }
  if (catId === 3) {
    return {
      eventTitle: "Simposium Nasional 2026",
      hostNames: "Inovasi Digital & Desain Berkelanjutan",
      rawDate: "2026-12-17",
      rawTime: "09:00",
      eventLocation: "Auditorium Utama Kampus, Jakarta",
    };
  }
  if (catId === 4) {
    return {
      eventTitle: "Intimate Concert & Showcase",
      hostNames: "Gema Panggung Vol. 04",
      rawDate: "2026-12-26",
      rawTime: "20:00",
      eventLocation: "Teater Besar Taman Ismail Marzuki",
    };
  }
  if (catId === 5) {
    return {
      eventTitle: "Official VIP Tournament Pass",
      hostNames: "Gelanggang Juara Cup 2026",
      rawDate: "2026-12-12",
      rawTime: "07:30",
      eventLocation: "Stadion Madya Gelora Bung Karno",
    };
  }
  return {
    eventTitle: "The Wedding of Raka & Nadira",
    hostNames: "Raka Pratama & Nadira Putri",
    rawDate: "2026-12-19",
    rawTime: "09:00",
    eventLocation: "Gedung Arsip Nasional, Jakarta",
  };
}

function getThemeCardStyle(theme?: string) {
  switch (theme) {
    case "wedding-classic":
    case "botanical-plum":
      return {
        container: "bg-[#3D1546] text-[#DFD1B8] border-[#DFD1B8]/35",
        accent: "text-[#D26230]",
        divider: "bg-[#DFD1B8]/40",
        badge: "bg-[#FAF7F2] text-[#3D1546]",
        frameBorder: "border-[#DFD1B8]/30",
      };
    case "academic-clean":
    case "academic-grid":
      return {
        container: "bg-[#FAF7F2] text-[#3D1546] border-[#3D1546]/25",
        accent: "text-[#D26230]",
        divider: "bg-[#3D1546]/25",
        badge: "bg-[#3D1546] text-[#DFD1B8]",
        frameBorder: "border-[#3D1546]/20",
      };
    case "entertainment-bold":
    case "concert-poster":
      return {
        container:
          "bg-gradient-to-br from-[#23092A] via-[#4A173F] to-[#D26230] text-[#FAF7F2] border-white/20",
        accent: "text-[#DFD1B8]",
        divider: "bg-white/35",
        badge: "bg-[#FAF7F2] text-[#3D1546]",
        frameBorder: "border-white/25",
      };
    case "sport-energetic":
    case "sports-dynamic":
      return {
        container: "bg-[#240B2B] text-[#FAF7F2] border-[#D26230]/50",
        accent: "text-[#D26230]",
        divider: "bg-[#D26230]",
        badge: "bg-[#D26230] text-white",
        frameBorder: "border-[#D26230]/40",
      };
    default:
      return {
        container: "bg-[#DFD1B8] text-[#3D1546] border-[#3D1546]/25",
        accent: "text-[#D26230]",
        divider: "bg-[#3D1546]/35",
        badge: "bg-white/95 text-[#3D1546]",
        frameBorder: "border-[#3D1546]/20",
      };
  }
}

export default function CustomizeModal({
  product,
  currentUser,
  onClose,
  onAddToCart,
  onRequireAuthForCart,
}: CustomizeModalProps) {
  const preset = getDefaultTemplatePreset(product);
  const template = templateForTheme(product.live_preview_theme);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(
    template ? defaultValues(template) : {}
  );
  const [allRatios, setAllRatios] = useState<boolean>(false);

  const [packageType, setPackageType] = useState<PackageType>("digital");
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    ...SITE_SETTING_DEFAULTS,
  });

  useEffect(() => {
    let active = true;
    fetchSiteSettings().then((s) => {
      if (active) setSiteSettings(s);
    });
    return () => {
      active = false;
    };
  }, []);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>(
    template?.nativeRatio ?? "9:16"
  );
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [isExpandedPreview, setIsExpandedPreview] = useState<boolean>(false);
  const [previewGuestIndex, setPreviewGuestIndex] = useState<number>(0);

  const [quantity, setQuantity] = useState<number>(50);
  const [recipientText, setRecipientText] = useState<string>("");
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [sourceType, setSourceType] = useState<"manual" | "txt" | "csv">(
    "manual"
  );

  const [eventTitle, setEventTitle] = useState<string>(preset.eventTitle);
  const [hostNames, setHostNames] = useState<string>(preset.hostNames);
  const [rawDate, setRawDate] = useState<string>(preset.rawDate);
  const [rawTime, setRawTime] = useState<string>(preset.rawTime);
  const [eventLocation, setEventLocation] = useState<string>(
    preset.eventLocation
  );

  const formattedEventDate = formatIndonesianDateTime(rawDate, rawTime);

  const safeFields = template ? sanitizeValues(template, fieldValues) : {};
  const eventDetails: EventDetails = template
    ? {
        ...template.summary(safeFields),
        templateKey: template.key,
        fields: safeFields,
      }
    : {
        eventTitle,
        hostNames,
        eventDate: formattedEventDate,
        eventLocation,
      };

  const recipientNames = recipientText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const safeGuestIdx =
    recipientNames.length > 0
      ? Math.min(previewGuestIndex, recipientNames.length - 1)
      : 0;
  const activeGuestName =
    recipientNames[safeGuestIdx] || "Nama Tamu Undangan";

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    const ext = file.name.split(".").pop()?.toLowerCase();
    setSourceType(ext === "csv" ? "csv" : "txt");

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || "");
      const parsedLines = content
        .split(/\r?\n/)
        .map((row) => {
          const firstCol = row
            .split(",")[0]
            ?.replace(/^["']|["']$/g, "")
            .trim();
          return firstCol;
        })
        .filter(
          (name) =>
            name &&
            name.toLowerCase() !== "nama" &&
            name.toLowerCase() !== "name"
        );

      setRecipientText(parsedLines.join("\n"));
      setPreviewGuestIndex(0);
      if (packageType !== "digital" && parsedLines.length > 0) {
        setQuantity(parsedLines.length);
      }
    };
    reader.readAsText(file);
  };

  // Paket fisik & bundling dihitung per pcs dari pengaturan Paket Layanan.
  const unitPrice =
    packageType === "digital"
      ? Number(product.price_digital)
      : packageType === "physical"
      ? siteSettings.paket_fisik_per_pcs
      : siteSettings.paket_bundling_per_pcs;

  const effectiveQty = packageType === "digital" ? 1 : Math.max(1, quantity);
  const packageSubtotal = unitPrice * effectiveQty;
  const namePrintTotal =
    recipientNames.length * Number(product.name_print_fee_per_pcs || 0);
  const totalSubtotal = packageSubtotal + namePrintTotal;

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const buildCartItem = (): CartItem => ({
    id: `${product.id}-${packageType}-${Date.now()}`,
    product,
    packageType,
    quantity: effectiveQty,
    recipientNames,
    uploadedNameFile: uploadedFileName || undefined,
    sourceType: uploadedFileName ? sourceType : "manual",
    eventDetails,
    aspectRatio: allRatios ? "all" : aspectRatio,
    unitPrice,
    namePrintTotal,
    subtotal: totalSubtotal,
  });

  const handleConfirmAdd = () => {
    const newItem = buildCartItem();

    if (!currentUser) {
      onRequireAuthForCart(newItem);
      return;
    }

    onAddToCart(newItem);
    onClose();
  };

  const previewFrameClass = isExpandedPreview
    ? aspectRatio === "1:1"
      ? "w-[580px] h-[580px]"
      : aspectRatio === "9:16"
      ? "w-[410px] h-[728px]"
      : "w-[860px] h-[484px]"
    : aspectRatio === "1:1"
    ? "w-[450px] xl:w-[500px] h-[450px] xl:h-[500px]"
    : aspectRatio === "9:16"
    ? "w-[350px] xl:w-[385px] h-[620px] xl:h-[680px]"
    : "w-[540px] xl:w-[660px] h-[304px] xl:h-[372px]";

  const hasCustomImage =
    product.preview_image &&
    !product.preview_image.startsWith("/images/placeholder-");

  const themeStyle = getThemeCardStyle(product.live_preview_theme);

  return (
    <div className="anim-overlay fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="anim-modal bloom-panel w-[97vw] max-w-[1680px] h-[95vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header Modal */}
        <div className="px-7 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4 shrink-0 bg-[var(--bg-surface)]">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D26230]" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
                Interactive Studio Preview
              </span>
            </div>
            <h2 className="text-2xl font-extrabold leading-tight mt-0.5">
              {product.title}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsExpandedPreview((prev) => !prev)}
              className="bloom-pill-btn px-4 py-2.5 bg-[var(--bg-pill)] hover:bg-[#DFD1B8] dark:hover:bg-[#3D1546] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              {isExpandedPreview ? (
                <>
                  <Minimize2 className="w-4 h-4 text-[#D26230]" />
                  <span>Tampilkan Form Kustomisasi</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4 text-[#D26230]" />
                  <span>Perbesar Preview Penuh</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Tutup Preview"
              className="w-11 h-11 rounded-full bg-[var(--bg-pill)] hover:bg-[#D26230] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Workspace Split */}
        <div className="grid grid-cols-12 flex-1 min-h-0 overflow-hidden">
          {/* Kanvas Preview Kiri */}
          <div
            className={`${
              isExpandedPreview ? "col-span-12" : "col-span-12 lg:col-span-6"
            } bg-[var(--bg-pill)] border-r border-[var(--border-subtle)] p-6 flex flex-col items-center justify-between gap-4 overflow-auto`}
          >
            <div className="w-full flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="text-sm font-extrabold flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#D26230]" />
                <span>Rasio Kanvas</span>
              </span>

              <div className="flex items-center gap-2">
                <div className="flex gap-1 p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  {(template?.ratios ?? (["9:16", "1:1"] as AspectRatioType[])).map(
                    (ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        title={ratio === template?.nativeRatio ? "Rasio asli desain" : "Hasil modifikasi rasio"}
                        className={`bloom-pill-btn px-4 py-1.5 text-xs font-extrabold cursor-pointer ${
                          aspectRatio === ratio
                            ? "bg-[#D26230] text-white"
                            : "opacity-75 hover:opacity-100"
                        }`}
                      >
                        {ratio}
                        {ratio === template?.nativeRatio && (
                          <span className="ml-1 text-[9px] uppercase opacity-80">asli</span>
                        )}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  title="Zoom Kanvas 112%"
                  className={`bloom-pill-btn px-3.5 py-2 text-xs font-extrabold border flex items-center gap-1.5 cursor-pointer ${
                    isZoomed
                      ? "bg-[#3D1546] dark:bg-[#D26230] text-white border-transparent"
                      : "bg-[var(--bg-surface)] border-[var(--border-subtle)]"
                  }`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{isZoomed ? "112%" : "100%"}</span>
                </button>
              </div>
            </div>

            {(template?.ratios.length ?? 2) === 2 && (
              <label className="w-full flex items-center gap-2 text-xs font-bold cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={allRatios}
                  onChange={(e) => setAllRatios(e.target.checked)}
                  className="w-4 h-4 accent-[#D26230]"
                />
                <span>Ambil kedua rasio sekaligus (9:16 dan 1:1)</span>
              </label>
            )}

            {/* Kartu Undangan Live */}
            {template ? (
              <div className="flex-1 flex flex-col items-center justify-center w-full py-1 overflow-auto gap-3">
                <div
                  key={aspectRatio}
                  style={{
                    transform: isZoomed ? "scale(1.12)" : "scale(1)",
                    transformOrigin: "center center",
                    ...(aspectRatio === "1:1"
                      ? {
                          height: "min(52vh, 500px)",
                          aspectRatio: "1 / 1",
                        }
                      : {
                          height: isExpandedPreview ? "min(66vh, 760px)" : "min(56vh, 640px)",
                          aspectRatio: "9 / 16",
                        }),
                  }}
                  className="anim-swap max-w-full shadow-md overflow-hidden shrink-0 transition-transform duration-300"
                >
                  <TemplateCanvas
                    template={template}
                    values={safeFields}
                    ratio={aspectRatio === "all" ? "9:16" : aspectRatio}
                    guestName={recipientNames.length > 0 ? activeGuestName : undefined}
                  />
                </div>
                {recipientNames.length > 1 && (
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewGuestIndex((prev) =>
                          prev === 0 ? recipientNames.length - 1 : prev - 1
                        )
                      }
                      className="p-1.5 rounded-full bg-[var(--bg-surface)] cursor-pointer"
                      title="Tamu sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span>
                      Tamu {safeGuestIdx + 1} / {recipientNames.length}: {activeGuestName}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewGuestIndex((prev) =>
                          prev === recipientNames.length - 1 ? 0 : prev + 1
                        )
                      }
                      className="p-1.5 rounded-full bg-[var(--bg-surface)] cursor-pointer"
                      title="Tamu berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
            <div className="flex-1 flex items-center justify-center w-full py-1 overflow-auto">
              <div
                style={{
                  transform: isZoomed ? "scale(1.12)" : "scale(1)",
                  transformOrigin: "center center",
                }}
                className={`${previewFrameClass} ${themeStyle.container} rounded-3xl border-2 shadow-2xl relative overflow-hidden flex flex-col justify-between p-8 sm:p-10 transition-all duration-300 shrink-0`}
              >
                {hasCustomImage && (
                  <img
                    src={product.preview_image}
                    alt={product.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
                  />
                )}

                <div
                  className={`absolute inset-4 rounded-2xl border ${themeStyle.frameBorder} pointer-events-none`}
                />

                <div className="relative z-10 text-center">
                  <span
                    className={`inline-block text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.26em] ${themeStyle.accent}`}
                  >
                    Undangan Resmi
                  </span>
                </div>

                <div className="relative z-10 text-center space-y-2.5 my-auto px-2">
                  <p
                    className={`text-xs sm:text-sm font-extrabold uppercase tracking-[0.22em] ${themeStyle.accent}`}
                  >
                    {eventTitle || "Judul Acara"}
                  </p>
                  <h3
                    className="text-2xl sm:text-4xl font-extrabold leading-tight"
                  >
                    {hostNames || "Nama Penyelenggara"}
                  </h3>
                  <div
                    className={`w-16 h-0.5 ${themeStyle.divider} mx-auto my-3 rounded-full`}
                  />
                  <p className="text-sm sm:text-base font-bold flex items-center justify-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#D26230] shrink-0" />
                    <span>{formattedEventDate}</span>
                  </p>
                  <p className="text-xs sm:text-sm opacity-85 flex items-center justify-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#D26230] shrink-0" />
                    <span>{eventLocation || "Lokasi Acara"}</span>
                  </p>
                </div>

                <div
                  className={`relative z-10 ${themeStyle.badge} rounded-2xl px-4 py-3 text-center shadow-md flex items-center justify-between gap-2`}
                >
                  {recipientNames.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewGuestIndex((prev) =>
                          prev === 0 ? recipientNames.length - 1 : prev - 1
                        )
                      }
                      className="p-1 rounded-full hover:bg-black/10 cursor-pointer shrink-0"
                      title="Tamu Sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="w-4 shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase font-bold tracking-wider opacity-70">
                      Kepada Yth. Bapak/Ibu/Saudara/i
                      {recipientNames.length > 1
                        ? ` (${safeGuestIdx + 1}/${recipientNames.length})`
                        : ""}
                      :
                    </p>
                    <p className="text-sm sm:text-base font-extrabold truncate mt-0.5">
                      {activeGuestName}
                    </p>
                  </div>

                  {recipientNames.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewGuestIndex((prev) =>
                          prev === recipientNames.length - 1 ? 0 : prev + 1
                        )
                      }
                      className="p-1 rounded-full hover:bg-black/10 cursor-pointer shrink-0"
                      title="Tamu Berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <span className="w-4 shrink-0" />
                  )}
                </div>
              </div>
            </div>

            )}

            <p className="text-xs text-center opacity-75 shrink-0">
              Proporsi <strong>{aspectRatio}</strong> otomatis menyesuaikan
              format unggahan digital maupun cetak fisik.
            </p>
          </div>

          {/* Form Kustomisasi Kanan */}
          {!isExpandedPreview && (
            <div className="stagger col-span-12 lg:col-span-6 p-7 lg:p-9 space-y-7 overflow-y-auto bg-[var(--bg-surface)]">
              <div>
                <label className="block text-sm font-extrabold uppercase tracking-wider mb-3">
                  1. Pilih Paket Layanan
                </label>
                <div className="stagger grid grid-cols-3 gap-3.5">
                  {[
                    {
                      id: "digital" as PackageType,
                      label: "Digital Image",
                      desc: "File HD siap sebar",
                      price: Number(product.price_digital),
                      unit: "/ desain",
                    },
                    {
                      id: "physical" as PackageType,
                      label: "Fisik Cetak",
                      desc: "Kartu + amplop premium",
                      price: siteSettings.paket_fisik_per_pcs,
                      unit: "/ pcs",
                    },
                    {
                      id: "bundle" as PackageType,
                      label: "Bundling Lengkap",
                      desc: "Digital + Cetak Fisik",
                      price: siteSettings.paket_bundling_per_pcs,
                      unit: "/ pcs",
                    },
                  ].map((pkg) => {
                    const selected = packageType === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setPackageType(pkg.id)}
                        className={`p-4 rounded-2xl border-2 text-left cursor-pointer flex flex-col justify-between transition-all ${
                          selected
                            ? "border-[#D26230] bg-[#D26230] text-white shadow-md"
                            : "border-[var(--border-subtle)] bg-[var(--bg-pill)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-extrabold">
                            {pkg.label}
                          </span>
                          {selected && <Check className="w-4 h-4 shrink-0" />}
                        </div>
                        <p
                          className={`text-xs mb-2.5 ${
                            selected ? "text-white/90" : "opacity-75"
                          }`}
                        >
                          {pkg.desc}
                        </p>
                        <p className="text-base font-extrabold">
                          {formatRupiah(pkg.price)}{" "}
                          <span className="text-[11px] font-normal">
                            {pkg.unit}
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>

                {packageType !== "digital" && (
                  <div className="mt-3.5 p-4 rounded-2xl bg-[var(--bg-pill)] flex items-center justify-between">
                    <span className="text-sm font-bold">
                      Jumlah Paket Cetak Undangan Fisik:
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Number(e.target.value)))
                      }
                      className="w-32 h-11 px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-base font-extrabold text-right outline-none focus:border-[#D26230]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-extrabold uppercase tracking-wider mb-3">
                  2. Detail Informasi Acara
                </label>
                {template ? (
                  <>
                  <div className="stagger grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {template.fields.map((f) => {
                      const wide = f.type === "textarea";
                      const common =
                        "w-full px-4 rounded-xl text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none";
                      return (
                        <div key={f.id} className={wide ? "sm:col-span-2" : ""}>
                          <span className="text-xs font-bold block mb-1.5">
                            {f.label}
                          </span>
                          {f.type === "textarea" ? (
                            <textarea
                              rows={f.id === "judul" ? 2 : 3}
                              maxLength={f.maxLength}
                              value={fieldValues[f.id] ?? ""}
                              onChange={(e) =>
                                setFieldValues((prev) => ({ ...prev, [f.id]: e.target.value }))
                              }
                              className={`${common} py-3`}
                            />
                          ) : f.type === "date" ? (
                            <input
                              type="date"
                              value={fieldValues[f.id] ?? ""}
                              onChange={(e) =>
                                setFieldValues((prev) => ({ ...prev, [f.id]: e.target.value }))
                              }
                              onClick={(e) => {
                                try {
                                  (e.currentTarget as HTMLInputElement).showPicker?.();
                                } catch {}
                              }}
                              className={`${common} h-12 cursor-pointer dark:[color-scheme:dark]`}
                            />
                          ) : (
                            <input
                              type="text"
                              maxLength={f.maxLength}
                              value={fieldValues[f.id] ?? ""}
                              onChange={(e) =>
                                setFieldValues((prev) => ({ ...prev, [f.id]: e.target.value }))
                              }
                              className={`${common} h-12`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[11px] opacity-70 mt-2.5">
                    Desain kartu dikunci oleh studio. Anda hanya mengubah tulisan.
                  </p>
                  </>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-bold block mb-1.5">
                      Judul Acara
                    </span>
                    <input
                      type="text"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold block mb-1.5">
                      Nama Mempelai / Penyelenggara
                    </span>
                    <input
                      type="text"
                      value={hostNames}
                      onChange={(e) => setHostNames(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold block mb-1.5">
                      Tanggal & Jam Acara
                    </span>
                    <div className="grid grid-cols-12 gap-2">
                      <input
                        type="date"
                        value={rawDate}
                        onChange={(e) => setRawDate(e.target.value)}
                        onClick={(e) => {
                          try {
                            (e.currentTarget as HTMLInputElement).showPicker?.();
                          } catch {}
                        }}
                        className="col-span-7 h-12 px-3 rounded-xl text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none cursor-pointer dark:[color-scheme:dark]"
                      />
                      <input
                        type="time"
                        value={rawTime}
                        onChange={(e) => setRawTime(e.target.value)}
                        onClick={(e) => {
                          try {
                            (e.currentTarget as HTMLInputElement).showPicker?.();
                          } catch {}
                        }}
                        className="col-span-5 h-12 px-3 rounded-xl text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none cursor-pointer dark:[color-scheme:dark]"
                      />
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-bold block mb-1.5">
                      Lokasi / Venue Acara
                    </span>
                    <input
                      type="text"
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl text-sm font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>
                </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2.5 gap-2 flex-wrap">
                  <label className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#D26230]" />
                    <span>
                      3. Daftar Nama Tamu (Opsional —{" "}
                      {formatRupiah(Number(product.name_print_fee_per_pcs))} /
                      nama)
                    </span>
                  </label>

                  <label className="bloom-pill-btn px-4 py-2 bg-[var(--bg-pill)] hover:bg-[#DFD1B8] dark:hover:bg-[#3D1546] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4 text-[#D26230]" />
                    <span>Upload .TXT / .CSV</span>
                    <input
                      type="file"
                      accept=".txt,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadedFileName && (
                  <p className="text-xs font-bold text-[#D26230] mb-2 flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    <span>
                      File dimuat: {uploadedFileName} ({recipientNames.length}{" "}
                      nama)
                    </span>
                  </p>
                )}

                <textarea
                  rows={4}
                  placeholder={
                    "Ketik satu nama per baris atau unggah file .txt / .csv\nContoh:\nBapak Andi Wijaya & Keluarga\nIbu Dr. Siti Rahmawati"
                  }
                  value={recipientText}
                  onChange={(e) => {
                    setRecipientText(e.target.value);
                    setPreviewGuestIndex(0);
                    if (!uploadedFileName) setSourceType("manual");
                  }}
                  className="w-full p-4 rounded-xl text-sm font-medium bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                />
              </div>

              <div className="pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-xs font-semibold opacity-75">
                    Paket ({effectiveQty}x) + Cetak Nama (
                    {recipientNames.length} nama)
                  </p>
                  <p className="text-2xl font-extrabold text-[#D26230]">
                    {formatRupiah(totalSubtotal)}
                  </p>
                  {!currentUser && (
                    <p className="text-xs font-bold text-[#D26230] flex items-center gap-1 mt-0.5">
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        Mode lihat-lihat — buat akun dulu untuk menambah ke
                        keranjang
                      </span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleConfirmAdd}
                  className="bloom-pill-btn px-8 py-4 bg-[#D26230] text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer hover:opacity-95 shrink-0 shadow-md"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {currentUser
                      ? "Masukkan ke Keranjang"
                      : "Daftar & Masukkan ke Keranjang"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
