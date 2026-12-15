"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  Package,
  PlusCircle,
  Tag,
  Upload,
  RefreshCw,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  ShieldAlert,
  Pencil,
  Save,
  X,
  MessageCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  Category,
  Product,
  Promo,
  OrderRecord,
  OrderStatusType,
  UserProfile,
} from "@/lib/types";
import { SHOWCASE_PRODUCTS } from "@/lib/showcaseArtwork";
import {
  SITE_SETTING_DEFAULTS,
  SITE_SETTING_LABELS,
  SiteSettingKey,
  SiteSettings,
  fetchSiteSettings,
} from "@/lib/siteSettings";
import TemplateDownloads from "./TemplateDownloads";
import ChatAdminInbox from "./ChatAdminInbox";
import PaymentProofLink from "./PaymentProofLink";
import { StarRow } from "./ReviewForm";

interface AdminDashboardProps {
  currentUser: UserProfile | null;
  categories: Category[];
  products: Product[];
  promos: Promo[];
  orders: OrderRecord[];
  onDataUpdated: () => Promise<void> | void;
}

type AdminTab = "orders" | "products" | "promos" | "paket" | "chat";

const STATUS_LABELS: Record<
  OrderStatusType,
  { label: string; badgeClass: string }
> = {
  pending_payment: {
    label: "Menunggu Pembayaran QRIS",
    badgeClass:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  waiting_confirmation: {
    label: "Menunggu Verifikasi Admin",
    badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  },
  packed: {
    label: "Diproses / Dikemas Studio",
    badgeClass:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  },
  shipped: {
    label: "Dalam Pengiriman Kurir",
    badgeClass:
      "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  },
  completed: {
    label: "Selesai / Terkirim",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  cancelled: {
    label: "Dibatalkan",
    badgeClass: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  },
};

export default function AdminDashboard({
  currentUser,
  categories,
  products,
  promos,
  orders,
  onDataUpdated,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [orderFilter, setOrderFilter] = useState<
    "all" | "pending_payment" | "waiting_confirmation" | "packed" | "shipped" | "completed"
  >("all");
  const [orderSearch, setOrderSearch] = useState("");
  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== "all" && o.order_status !== orderFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return [o.invoice_code, o.users?.name, o.users?.email, o.users?.whatsapp]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });
  const countByStatus = (s: string) => orders.filter((o) => o.order_status === s).length;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [trackingInputs, setTrackingInputs] = useState<Record<number, string>>(
    {}
  );

  // Form produk baru sesuai kolom tabel public.products
  const [categoryId, setCategoryId] = useState<number>(
    Number(categories[0]?.id || 1)
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [livePreviewTheme, setLivePreviewTheme] = useState("wedding-classic");
  const [priceDigital, setPriceDigital] = useState<number>(85000);
  const [namePrintFee, setNamePrintFee] = useState<number>(500);
  const [weightGram, setWeightGram] = useState<number>(500);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editPrices, setEditPrices] = useState({
    digital: 0,
    namePrintFee: 0,
  });
  const [isSavingPrices, setIsSavingPrices] = useState(false);
  const [paketSettings, setPaketSettings] = useState<SiteSettings>({
    ...SITE_SETTING_DEFAULTS,
  });
  const [isSavingPaket, setIsSavingPaket] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSiteSettings().then((s) => {
      if (active) setPaketSettings(s);
    });
    return () => {
      active = false;
    };
  }, []);

  // Form promo baru sesuai kolom tabel public.promos
  const [promoCode, setPromoCode] = useState("");
  const [promoTitle, setPromoTitle] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [minOrderAmount, setMinOrderAmount] = useState<number>(50000);
  const [validDays, setValidDays] = useState<number>(30);
  const [isSavingPromo, setIsSavingPromo] = useState(false);

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <section className="max-w-xl mx-auto px-8 py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 text-red-600 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold">Akses Khusus Admin</h2>
        <p className="text-xs opacity-75">
          Silakan masuk menggunakan akun Admin Invitas untuk mengakses halaman
          ini.
        </p>
      </section>
    );
  }

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await onDataUpdated();
    setIsRefreshing(false);
  };

  const handleUpdateOrderStatus = async (
    orderId: number,
    nextStatus: OrderStatusType
  ) => {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        currentUser.id
      );

    const payload: Record<string, unknown> = {
      order_status: nextStatus,
      updated_at: new Date().toISOString(),
    };

    if (isUuid && nextStatus !== "pending_payment") {
      payload.confirmed_by_admin_id = currentUser.id;
    }

    const resiVal = trackingInputs[orderId]?.trim();
    if (resiVal) {
      payload.tracking_number = resiVal;
    }

    const { error } = await supabase
      .from("orders")
      .update(payload)
      .eq("id", orderId);

    if (error) {
      alert(`Gagal memperbarui status: ${error.message}`);
      return;
    }
    await onDataUpdated();
  };

  const handleRejectProof = async (orderId: number) => {
    const reason = window.prompt(
      "Alasan menolak bukti pembayaran (akan dilihat pelanggan):",
      "Bukti tidak jelas / nominal tidak sesuai"
    );
    if (reason === null) return;
    const { error } = await supabase
      .from("orders")
      .update({
        order_status: "pending_payment",
        payment_note: reason.trim() || "Bukti pembayaran ditolak.",
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);
    if (error) {
      alert(`Gagal menolak bukti: ${error.message}`);
      return;
    }
    await onDataUpdated();
  };

  const handleSaveTrackingNumber = async (orderId: number) => {
    const resiVal = trackingInputs[orderId]?.trim();
    if (!resiVal) return;

    const { error } = await supabase
      .from("orders")
      .update({
        tracking_number: resiVal,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    if (error) {
      alert(`Gagal menyimpan nomor resi: ${error.message}`);
      return;
    }
    alert("Nomor resi pengiriman berhasil disimpan!");
    await onDataUpdated();
  };

  const handleSeedShowcaseToSupabase = async () => {
    if (categories.length === 0) {
      alert("Pastikan tabel categories di Supabase sudah terisi 5 kategori.");
      return;
    }
    setIsSavingProduct(true);
    const payload = SHOWCASE_PRODUCTS.map((item, index) => {
      const targetCat =
        categories.find((c) => Number(c.id) === Number(item.category_id)) ||
        categories[index % categories.length];
      return {
        category_id: Number(targetCat.id),
        title: item.title,
        slug: `${item.slug}-${Date.now().toString().slice(-3)}-${index}`,
        description: item.description,
        preview_image: item.preview_image,
        live_preview_theme: item.live_preview_theme,
        price_digital: item.price_digital,
        price_physical: item.price_physical,
        price_bundle: item.price_bundle,
        name_print_fee_per_pcs: item.name_print_fee_per_pcs,
        weight_gram: item.weight_gram,
        is_active: true,
      };
    });

    const { error } = await supabase.from("products").insert(payload);
    setIsSavingProduct(false);

    if (error) {
      alert(`Gagal mengisi data contoh: ${error.message}`);
      return;
    }
    alert("template contoh berhasil dimasukkan ke tabel public.products!");
    await onDataUpdated();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenCategoryId = Number(categoryId || categories[0]?.id);

    if (!chosenCategoryId) {
      alert("Kategori belum tersedia di database Supabase.");
      return;
    }
    if (!title.trim()) {
      alert("Judul template wajib diisi.");
      return;
    }

    setIsSavingProduct(true);
    let finalImageUrl =
      imageUrlInput.trim() || "/images/placeholder-template.png";

    if (imageFile) {
      const fileExt = imageFile.name.split(".").pop() || "jpg";
      const fileName = `templates/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("invitas-files")
        .upload(fileName, imageFile, { upsert: true });

      if (uploadError) {
        alert(
          `Upload gambar gagal (${uploadError.message}). Pastikan bucket 'invitas-files' bersifat Public.`
        );
        setIsSavingProduct(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage
        .from("invitas-files")
        .getPublicUrl(fileName);

      finalImageUrl = publicUrlData.publicUrl;
    }

    const generatedSlug = `${title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const { error } = await supabase.from("products").insert([
      {
        category_id: chosenCategoryId,
        title: title.trim(),
        slug: generatedSlug,
        description:
          description.trim() ||
          `Template undangan ${title.trim()} siap disesuaikan untuk acara Anda.`,
        preview_image: finalImageUrl,
        live_preview_theme: livePreviewTheme,
        price_digital: Number(priceDigital),
        // Harga fisik & bundling per pcs diatur di tab Harga Paket Layanan.
        price_physical: paketSettings.paket_fisik_per_pcs,
        price_bundle: paketSettings.paket_bundling_per_pcs,
        name_print_fee_per_pcs: Number(namePrintFee),
        weight_gram: Number(weightGram) || 250,
        is_active: true,
      },
    ]);

    setIsSavingProduct(false);

    if (error) {
      alert(`Gagal menyimpan template: ${error.message}`);
      return;
    }

    setTitle("");
    setDescription("");
    setImageFile(null);
    setImageUrlInput("");
    alert("Template undangan baru berhasil dipublikasikan!");
    await onDataUpdated();
  };

  const handleToggleProductActive = async (product: Product) => {
    const { error } = await supabase
      .from("products")
      .update({ is_active: !product.is_active })
      .eq("id", product.id);

    if (error) {
      alert(`Gagal mengubah status: ${error.message}`);
      return;
    }
    await onDataUpdated();
  };

  const startEditPrices = (product: Product) => {
    setEditingProductId(product.id);
    setEditPrices({
      digital: Number(product.price_digital),
      namePrintFee: Number(product.name_print_fee_per_pcs),
    });
  };

  const handleSavePrices = async (productId: number) => {
    const values = [editPrices.digital, editPrices.namePrintFee];
    if (values.some((v) => !Number.isFinite(v) || v < 0)) {
      alert("Harga tidak boleh kosong, negatif, atau bukan angka.");
      return;
    }

    setIsSavingPrices(true);
    const { error } = await supabase
      .from("products")
      .update({
        price_digital: Math.round(editPrices.digital),
        name_print_fee_per_pcs: Math.round(editPrices.namePrintFee),
      })
      .eq("id", productId);
    setIsSavingPrices(false);

    if (error) {
      alert(`Gagal menyimpan harga: ${error.message}`);
      return;
    }
    setEditingProductId(null);
    await onDataUpdated();
  };

  const handleSavePaketSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const keys = Object.keys(SITE_SETTING_DEFAULTS) as SiteSettingKey[];
    if (keys.some((k) => !Number.isFinite(paketSettings[k]) || paketSettings[k] < 0)) {
      alert("Semua harga harus berupa angka dan tidak boleh negatif.");
      return;
    }
    if (paketSettings.label_nama_min_per_pcs > paketSettings.label_nama_max_per_pcs) {
      alert("Harga minimal label nama tidak boleh lebih besar dari maksimal.");
      return;
    }

    setIsSavingPaket(true);
    const now = new Date().toISOString();
    const { error } = await supabase.from("site_settings").upsert(
      keys.map((k) => ({
        key: k,
        value: Math.round(paketSettings[k]),
        label: SITE_SETTING_LABELS[k],
        updated_at: now,
      })),
      { onConflict: "key" }
    );
    setIsSavingPaket(false);

    if (error) {
      alert(`Gagal menyimpan harga paket: ${error.message}`);
      return;
    }
    alert("Harga Paket Layanan berhasil disimpan.");
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("Hapus template undangan ini?")) return;
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      alert(`Gagal menghapus template: ${error.message}`);
      return;
    }
    await onDataUpdated();
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = promoCode.trim().toUpperCase();
    if (!cleanCode) return;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + Math.max(1, Number(validDays)));

    setIsSavingPromo(true);
    const { error } = await supabase.from("promos").insert([
      {
        code: cleanCode,
        title: promoTitle.trim() || `Promo Spesial ${cleanCode}`,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_amount: Number(minOrderAmount),
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        is_active: true,
      },
    ]);
    setIsSavingPromo(false);

    if (error) {
      alert(`Gagal membuat kode promo: ${error.message}`);
      return;
    }

    setPromoCode("");
    setPromoTitle("");
    alert(`Kode promo ${cleanCode} aktif!`);
    await onDataUpdated();
  };

  const handleTogglePromo = async (promo: Promo) => {
    const { error } = await supabase
      .from("promos")
      .update({ is_active: !promo.is_active })
      .eq("id", promo.id);

    if (error) {
      alert(`Gagal mengubah status promo: ${error.message}`);
      return;
    }
    await onDataUpdated();
  };

  const handleDeletePromo = async (promoId: number) => {
    if (!confirm("Hapus kode promo ini?")) return;
    const { error } = await supabase.from("promos").delete().eq("id", promoId);
    if (error) {
      alert(`Gagal menghapus promo: ${error.message}`);
      return;
    }
    await onDataUpdated();
  };

  const totalRevenue = orders
    .filter((o) => o.order_status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  return (
    <section className="w-full px-8 lg:px-14 py-10 space-y-8">
      <div className="bloom-panel p-7 flex items-center justify-between gap-6 !bg-[#3D1546] text-[#DFD1B8]">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
            Studio Management Workspace • {currentUser.email}
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-1">
            Dashboard Pengelola Studio Invitas
          </h1>
          <p className="text-xs text-[#DFD1B8]/80 mt-1">
            Kelola verifikasi pembayaran QRIS, unggah karya template baru ke
            Supabase Storage, dan atur voucher promo.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-5 py-3 rounded-2xl bg-white/10 text-right">
            <p className="text-[11px] font-bold uppercase text-[#DFD1B8]/75">
              Total Pendapatan
            </p>
            <p className="text-xl font-extrabold text-[#D26230]">
              {formatRupiah(totalRevenue)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleManualRefresh}
            className="bloom-pill-btn px-4 py-3 bg-white text-[#3D1546] text-xs font-extrabold flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {[
          {
            id: "orders" as AdminTab,
            label: `Pesanan Masuk (${orders.length})`,
            icon: ClipboardList,
          },
          {
            id: "products" as AdminTab,
            label: `Katalog & Upload Desain (${products.length})`,
            icon: PlusCircle,
          },
          {
            id: "promos" as AdminTab,
            label: `Voucher Promo (${promos.length})`,
            icon: Tag,
          },
          {
            id: "paket" as AdminTab,
            label: "Harga Paket Layanan",
            icon: Package,
          },
          {
            id: "chat" as AdminTab,
            label: "Pesan Pelanggan",
            icon: MessageCircle,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`bloom-pill-btn px-5 py-2.5 text-xs font-extrabold flex items-center gap-2 cursor-pointer ${
                active
                  ? "bg-[#3D1546] dark:bg-[#D26230] text-white"
                  : "bg-[var(--bg-pill)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "orders" && (
        <div className="space-y-3">
          <div className="bloom-panel p-4 flex flex-wrap items-center gap-2">
            {(
              [
                ["all", `Semua (${orders.length})`],
                ["waiting_confirmation", `Perlu Verifikasi (${countByStatus("waiting_confirmation")})`],
                ["pending_payment", `Belum Bayar (${countByStatus("pending_payment")})`],
                ["packed", `Dikemas (${countByStatus("packed")})`],
                ["shipped", `Dikirim (${countByStatus("shipped")})`],
                ["completed", `Selesai (${countByStatus("completed")})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setOrderFilter(key)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold cursor-pointer ${
                  orderFilter === key
                    ? "bg-[#D26230] text-white"
                    : "bg-[var(--bg-pill)]"
                }`}
              >
                {label}
              </button>
            ))}
            <input
              type="search"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Cari kode invoice, nama, WA, atau email"
              className="ml-auto min-w-[220px] flex-1 md:flex-none px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] outline-none"
            />
          </div>

          {orders.length === 0 ? (
            <div className="bloom-panel p-12 text-center">
              <p className="text-base font-extrabold">
                Belum ada pesanan masuk.
              </p>
              <p className="text-xs opacity-75 mt-1">
                Lakukan checkout dari akun pembeli untuk melihat pesanan tampil
                otomatis di sini.
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bloom-panel p-10 text-center">
              <p className="text-sm font-extrabold">Tidak ada pesanan yang cocok.</p>
              <button
                type="button"
                onClick={() => {
                  setOrderFilter("all");
                  setOrderSearch("");
                }}
                className="mt-2 text-xs font-bold underline cursor-pointer"
              >
                Tampilkan semua pesanan
              </button>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const statusInfo = STATUS_LABELS[order.order_status] || {
                label: order.order_status,
                badgeClass: "bg-gray-500/15 text-gray-700 border-gray-500/30",
              };

              const itemsList = order.order_items || [];
              const resiValue =
                trackingInputs[order.id] !== undefined
                  ? trackingInputs[order.id]
                  : order.tracking_number || "";

              return (
                <div
                  key={order.id}
                  className="bloom-panel p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                >
                  <div className="md:col-span-4 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#3D1546] text-[#DFD1B8] text-xs font-extrabold">
                        {order.invoice_code}
                      </span>
                      <span className="text-xs opacity-65">
                        {new Date(order.created_at).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold">
                      {order.users?.name || "Pelanggan Invitas"}
                    </h3>
                    <p className="text-xs font-semibold">
                      WA: {order.users?.whatsapp || "-"}
                      {order.users?.email ? ` • ${order.users.email}` : ""}
                    </p>
                    <p className="text-xs opacity-75">
                      Kurir: {order.shipping_methods?.name || "-"}
                    </p>
                    {order.shipping_address && (
                      <p className="text-xs opacity-75">
                        Alamat: {order.shipping_address}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-5 rounded-xl bg-[var(--bg-pill)] p-3.5 text-xs space-y-2">
                    {itemsList.length > 0 ? (
                      itemsList.map((item) => {
                        const guests = item.order_recipient_names || [];
                        return (
                          <div
                            key={item.id}
                            className="border-b last:border-b-0 border-[var(--border-subtle)] pb-1.5 last:pb-0"
                          >
                            <p className="font-extrabold">
                              •{" "}
                              {item.products?.title ||
                                `Produk #${item.product_id}`}{" "}
                              ({item.package_type.toUpperCase()} • Rasio{" "}
                              {item.aspect_ratio} • {item.quantity}x)
                            </p>
                            {item.event_details_json && (
                              <p className="opacity-80 pl-3">
                                {item.event_details_json.eventTitle} —{" "}
                                <strong>
                                  {item.event_details_json.hostNames}
                                </strong>{" "}
                                ({item.event_details_json.eventDate})
                              </p>
                            )}
                            <TemplateDownloads
                              details={item.event_details_json}
                              guests={guests.map((g) => g.recipient_name)}
                            />
                            {guests.length > 0 && (
                              <p className="opacity-75 pl-3">
                                Daftar Tamu ({guests.length}):{" "}
                                {guests
                                  .slice(0, 4)
                                  .map((g) => g.recipient_name)
                                  .join(", ")}
                                {guests.length > 4
                                  ? ` +${guests.length - 4} lainnya`
                                  : ""}
                              </p>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p>Rincian item pesanan.</p>
                    )}

                    {order.wa_confirmation_note && (
                      <p className="text-[11px] italic opacity-75 pt-1">
                        {order.wa_confirmation_note}
                      </p>
                    )}

                    {order.payment_proof_path && (
                      <div className="pt-1.5 space-y-1.5">
                        <PaymentProofLink path={order.payment_proof_path} />
                        {order.payment_proof_at && (
                          <p className="text-[11px] opacity-65">
                            Diunggah{" "}
                            {new Date(order.payment_proof_at).toLocaleString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        )}
                      </div>
                    )}

                    {order.order_status === "waiting_confirmation" && (
                      <div className="flex gap-2 pt-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(order.id, "packed")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold cursor-pointer"
                        >
                          Terima & Proses
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectProof(order.id)}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-extrabold cursor-pointer"
                        >
                          Tolak Bukti
                        </button>
                      </div>
                    )}

                    {order.order_status === "shipped" && (
                      <p className="text-[11px] opacity-75 pt-1">
                        Menunggu pelanggan menekan &quot;Pesanan Selesai&quot;
                        {order.shipped_at
                          ? ` (otomatis selesai ${new Date(
                              new Date(order.shipped_at).getTime() + 14 * 86400000
                            ).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })})`
                          : ""}
                        .
                      </p>
                    )}

                    {order.order_status === "completed" && (
                      <div className="pt-1 space-y-0.5">
                        <p className="text-[11px] opacity-75">
                          Diselesaikan{" "}
                          {order.completed_by === "auto" ? "otomatis (14 hari)" : "oleh pelanggan"}
                        </p>
                        {order.reviews?.[0] && (
                          <>
                            <StarRow rating={order.reviews[0].rating} />
                            {order.reviews[0].comment && (
                              <p className="text-[11px] italic opacity-80">
                                “{order.reviews[0].comment}”
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-3 flex flex-col items-stretch md:items-end justify-between space-y-2.5">
                    <div className="text-right">
                      <p className="text-[11px] uppercase font-bold opacity-65">
                        Total Tagihan
                      </p>
                      <p className="text-lg font-extrabold text-[#D26230]">
                        {formatRupiah(Number(order.total_amount))}
                      </p>
                      {order.promos?.code && (
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          Promo: {order.promos.code} (-
                          {formatRupiah(Number(order.discount_amount))})
                        </span>
                      )}
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${statusInfo.badgeClass}`}
                    >
                      {statusInfo.label}
                    </span>

                    <select
                      value={order.order_status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(
                          order.id,
                          e.target.value as OrderStatusType
                        )
                      }
                      disabled={order.order_status === "completed"}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-[var(--bg-pill)] outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="pending_payment">
                        Menunggu Pembayaran QRIS
                      </option>
                      <option value="waiting_confirmation">
                        Menunggu Verifikasi Admin
                      </option>
                      <option value="packed">
                        Diproses / Dikemas Studio
                      </option>
                      <option value="shipped">Dalam Pengiriman Kurir</option>
                      {order.order_status === "completed" && (
                        <option value="completed">Selesai / Terkirim</option>
                      )}
                      <option value="cancelled">Dibatalkan</option>
                    </select>

                    <div className="w-full flex gap-1.5">
                      <input
                        type="text"
                        placeholder="No. Resi Kurir"
                        value={resiValue}
                        onChange={(e) =>
                          setTrackingInputs({
                            ...trackingInputs,
                            [order.id]: e.target.value,
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[var(--bg-pill)] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveTrackingNumber(order.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#3D1546] text-white text-[11px] font-bold cursor-pointer"
                      >
                        Resi
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === "products" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCreateProduct}
            className="xl:col-span-5 bloom-panel p-6 space-y-4"
          >
            <h2 className="text-lg font-extrabold">
              Publikasikan Template Baru
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">
                  Kategori Acara *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-pill)] outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">
                  Tema Visual Kanvas
                </label>
                <select
                  value={livePreviewTheme}
                  onChange={(e) => setLivePreviewTheme(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-pill)] outline-none"
                >
                  <option value="wedding-classic">Wedding Classic</option>
                  <option value="family-joyful">Family Joyful</option>
                  <option value="academic-clean">Academic Clean</option>
                  <option value="entertainment-bold">Entertainment Bold</option>
                  <option value="sport-energetic">Sport Energetic</option>
                  <option value="classic">Editorial Sand</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">
                Judul Karya / Template *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Senja di Pelataran"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">
                Deskripsi Desain *
              </label>
              <textarea
                rows={2}
                required
                placeholder="Tipografi editorial klasik dengan ilustrasi botanical hangat"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl text-xs font-medium bg-[var(--bg-pill)] outline-none"
              />
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-pill)] space-y-2">
              <label className="text-xs font-extrabold flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-[#D26230]" />
                Upload Cover Desain (Supabase Storage)
              </label>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#3D1546] file:text-white file:font-bold file:cursor-pointer"
              />
              {imageFile && (
                <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Siap diunggah: {imageFile.name}
                </p>
              )}
              <input
                type="url"
                placeholder="Atau tempel URL gambar langsung (opsional)"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg text-xs bg-[var(--bg-surface)] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold block mb-1">
                  Paket 1: Digital (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={priceDigital}
                  onChange={(e) => setPriceDigital(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl text-xs font-extrabold bg-[var(--bg-pill)] outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold block mb-1">
                  Cetak Nama / tamu (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={namePrintFee}
                  onChange={(e) => setNamePrintFee(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl text-xs font-extrabold bg-[var(--bg-pill)] outline-none"
                />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-bold block mb-1">
                  Berat Paket Cetak (Gram)
                </label>
                <input
                  type="number"
                  required
                  min={50}
                  value={weightGram}
                  onChange={(e) => setWeightGram(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl text-xs font-extrabold bg-[var(--bg-pill)] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingProduct}
              className="bloom-pill-btn w-full py-3 bg-[#D26230] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {isSavingProduct
                ? "Mengunggah & Menyimpan..."
                : "Publikasikan ke Katalog"}
            </button>
          </form>

          <div className="xl:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                Template di Database Supabase ({products.length})
              </h2>
              <button
                type="button"
                onClick={handleSeedShowcaseToSupabase}
                disabled={isSavingProduct}
                className="bloom-pill-btn px-4 py-2 bg-[var(--bg-pill)] hover:bg-[#DFD1B8] dark:hover:bg-[#3D1546] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#D26230]" />
                <span>Isi 5 Template Contoh ke DB</span>
              </button>
            </div>

            {products.map((product) => {
              const catName =
                categories.find(
                  (c) => Number(c.id) === Number(product.category_id)
                )?.name || "Koleksi Studio";

              return (
                <div
                  key={product.id}
                  className={`bloom-panel p-4 flex items-center justify-between gap-4 ${
                    !product.is_active ? "opacity-60" : ""
                  }`}
                >
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-[#D26230]">
                      {catName}
                    </span>
                    <h3 className="text-base font-extrabold">{product.title}</h3>
                    <p className="text-xs opacity-75">
                      Digital:{" "}
                      <strong>
                        {formatRupiah(Number(product.price_digital))}
                      </strong>{" "}
                      • Fisik:{" "}
                      <strong>
                        {formatRupiah(paketSettings.paket_fisik_per_pcs)}
                      </strong>{" "}
                      /pcs • Bundling:{" "}
                      <strong>
                        {formatRupiah(paketSettings.paket_bundling_per_pcs)}
                      </strong>{" "}
                      /pcs
                      • Biaya nama:{" "}
                      <strong>
                        {formatRupiah(Number(product.name_print_fee_per_pcs))}
                      </strong>{" "}
                      / pcs
                    </p>

                    {editingProductId === product.id && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {(
                          [
                            ["digital", "Harga Digital (Rp)"],
                            ["namePrintFee", "Biaya Nama / pcs (Rp)"],
                          ] as const
                        ).map(([key, label]) => (
                          <label key={key} className="text-[11px] font-bold">
                            {label}
                            <input
                              type="number"
                              min={0}
                              step={500}
                              value={editPrices[key]}
                              onChange={(e) =>
                                setEditPrices((prev) => ({
                                  ...prev,
                                  [key]: Number(e.target.value),
                                }))
                              }
                              className="mt-1 w-full px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] outline-none"
                            />
                          </label>
                        ))}
                        <div className="col-span-2 flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setEditingProductId(null)}
                            disabled={isSavingPrices}
                            className="bloom-pill-btn px-3.5 py-1.5 bg-[var(--bg-pill)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Batal</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSavePrices(product.id)}
                            disabled={isSavingPrices}
                            className="bloom-pill-btn px-3.5 py-1.5 bg-[#D26230] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>
                              {isSavingPrices ? "Menyimpan..." : "Simpan Harga"}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditPrices(product)}
                      className="bloom-pill-btn px-3.5 py-1.5 bg-[var(--bg-pill)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Ubah Harga</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleProductActive(product)}
                      className="bloom-pill-btn px-3.5 py-1.5 bg-[var(--bg-pill)] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {product.is_active ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Aktif</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Nonaktif</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 rounded-full bg-red-500/10 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "chat" && <ChatAdminInbox />}

      {activeTab === "paket" && (
        <form
          onSubmit={handleSavePaketSettings}
          className="max-w-2xl bloom-panel p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-extrabold">Harga Halaman Paket Layanan</h2>
            <p className="text-xs opacity-75 mt-1">
              Ini harga yang tampil di halaman Paket Layanan. Harga per template
              di tab Katalog tidak ikut berubah.
            </p>
          </div>

          {(
            [
              {
                title: "Paket 1: Digital Image",
                keys: ["paket_digital_mulai"] as SiteSettingKey[],
              },
              {
                title: "Paket 2: Fisik Cetak",
                keys: ["paket_fisik_per_pcs"] as SiteSettingKey[],
              },
              {
                title: "Paket 3: Bundling Lengkap",
                keys: ["paket_bundling_per_pcs"] as SiteSettingKey[],
              },
              {
                title: "Label Nama Tamu (dicetak per kartu)",
                keys: [
                  "label_nama_min_per_pcs",
                  "label_nama_max_per_pcs",
                ] as SiteSettingKey[],
              },
            ] as const
          ).map((group) => (
            <div key={group.title} className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#D26230]">
                {group.title}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {group.keys.map((key) => (
                  <label key={key} className="text-[11px] font-bold">
                    {SITE_SETTING_LABELS[key]}
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={paketSettings[key]}
                      onChange={(e) =>
                        setPaketSettings((prev) => ({
                          ...prev,
                          [key]: Number(e.target.value),
                        }))
                      }
                      className="mt-1 w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={isSavingPaket}
            className="bloom-pill-btn w-full py-3 bg-[#D26230] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
          >
            {isSavingPaket ? "Menyimpan..." : "Simpan Harga Paket Layanan"}
          </button>
        </form>
      )}

      {activeTab === "promos" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleCreatePromo}
            className="xl:col-span-5 bloom-panel p-6 space-y-4"
          >
            <h2 className="text-lg font-extrabold">Buat Kode Voucher Promo</h2>

            <div>
              <label className="text-xs font-bold block mb-1">
                Nama / Judul Promo *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Diskon Akhir Tahun Invitas"
                value={promoTitle}
                onChange={(e) => setPromoTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">
                Kode Voucher *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: INVITAS10"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold uppercase bg-[var(--bg-pill)] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">
                  Jenis Potongan
                </label>
                <select
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "percentage" | "fixed")
                  }
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-pill)] outline-none"
                >
                  <option value="percentage">Persentase (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">
                  Nilai ({discountType === "percentage" ? "%" : "Rp"})
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl text-xs font-extrabold bg-[var(--bg-pill)] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">
                  Minimal Belanja (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-[var(--bg-pill)] outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1">
                  Masa Berlaku (Hari)
                </label>
                <input
                  type="number"
                  min={1}
                  value={validDays}
                  onChange={(e) => setValidDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs font-extrabold bg-[var(--bg-pill)] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingPromo}
              className="bloom-pill-btn w-full py-3 bg-[#D26230] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
            >
              {isSavingPromo ? "Menyimpan..." : "Aktifkan Kode Promo"}
            </button>
          </form>

          <div className="xl:col-span-7 space-y-3">
            <h2 className="text-lg font-extrabold">
              Voucher Tersimpan ({promos.length})
            </h2>

            {promos.length === 0 ? (
              <div className="bloom-panel p-8 text-center text-xs opacity-75">
                Belum ada kode promo di tabel public.promos. Tambahkan melalui
                formulir di samping.
              </div>
            ) : (
              promos.map((promo) => (
                <div
                  key={promo.id}
                  className={`bloom-panel p-4 flex items-center justify-between gap-4 ${
                    !promo.is_active ? "opacity-60" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#3D1546] text-[#DFD1B8] text-xs font-extrabold tracking-wider">
                        {promo.code}
                      </span>
                      <span className="text-sm font-extrabold text-[#D26230]">
                        Diskon{" "}
                        {promo.discount_type === "percentage"
                          ? `${promo.discount_value}%`
                          : formatRupiah(Number(promo.discount_value))}
                      </span>
                    </div>
                    <p className="text-xs font-bold mt-1">{promo.title}</p>
                    <p className="text-xs opacity-75">
                      Minimal transaksi:{" "}
                      {formatRupiah(Number(promo.min_order_amount || 0))} •
                      Berlaku s/d{" "}
                      {new Date(promo.end_date).toLocaleDateString("id-ID")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePromo(promo)}
                      className="bloom-pill-btn px-3.5 py-1.5 bg-[var(--bg-pill)] text-xs font-bold cursor-pointer"
                    >
                      {promo.is_active ? "Aktif" : "Nonaktif"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePromo(promo.id)}
                      className="p-2 rounded-full bg-red-500/10 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
