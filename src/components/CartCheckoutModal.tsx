"use client";

import { useState, useEffect } from "react";
import {
  X,
  Trash2,
  Tag,
  Truck,
  QrCode,
  MessageCircle,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import { CartItem, Promo, ShippingMethod, UserProfile } from "@/lib/types";
import { DEFAULT_SHIPPING_METHODS } from "@/lib/showcaseArtwork";

interface CartCheckoutModalProps {
  items: CartItem[];
  promos: Promo[];
  shippingMethods: ShippingMethod[];
  currentUser: UserProfile | null;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOrderSuccess: () => void;
  onClose: () => void;
}

const ADMIN_WHATSAPP = "6285839152149";

export default function CartCheckoutModal({
  items,
  promos,
  shippingMethods,
  currentUser,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
  onClose,
}: CartCheckoutModalProps) {
  const effectiveShippingMethods =
    shippingMethods.length > 0 ? shippingMethods : DEFAULT_SHIPPING_METHODS;

  const digitalShippingMethod =
    effectiveShippingMethods.find(
      (m) => m.is_active !== false && m.delivery_type === "digital"
    ) || effectiveShippingMethods[0];

  const physicalShippingMethods = effectiveShippingMethods.filter(
    (m) => m.is_active !== false && m.delivery_type === "physical"
  );

  const [customerName, setCustomerName] = useState(currentUser?.fullName || "");
  const [customerWhatsapp, setCustomerWhatsapp] = useState(
    currentUser?.whatsapp || ""
  );
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || "");
  const [shippingAddress, setShippingAddress] = useState("");
  const [selectedPhysicalShippingId, setSelectedPhysicalShippingId] =
    useState<number>(physicalShippingMethods[0]?.id || 2);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (currentUser) {
      if (!customerName) setCustomerName(currentUser.fullName);
      if (!customerEmail) setCustomerEmail(currentUser.email);
      if (!customerWhatsapp && currentUser.whatsapp) {
        setCustomerWhatsapp(currentUser.whatsapp);
      }
    }
  }, [currentUser, customerName, customerEmail, customerWhatsapp]);

  useEffect(() => {
    if (
      physicalShippingMethods.length > 0 &&
      !physicalShippingMethods.some((m) => m.id === selectedPhysicalShippingId)
    ) {
      setSelectedPhysicalShippingId(physicalShippingMethods[0].id);
    }
  }, [physicalShippingMethods, selectedPhysicalShippingId]);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<Promo | null>(null);
  const [promoMessage, setPromoMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qrisImgError, setQrisImgError] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{
    invoiceCode: string;
    totalAmount: number;
    customerName: string;
    itemSummary: string;
  } | null>(null);

  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const hasPhysicalItem = items.some(
    (item) => item.packageType === "physical" || item.packageType === "bundle"
  );

  const totalWeightGram = items.reduce((sum, item) => {
    if (item.packageType === "digital") return sum;
    return sum + (item.product.weight_gram || 250) * item.quantity;
  }, 0);

  const totalWeightKg = Math.max(1, Math.ceil(totalWeightGram / 1000));

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);

  const discountAmount = appliedPromo
    ? appliedPromo.discount_type === "percentage"
      ? Math.round((subtotal * Number(appliedPromo.discount_value)) / 100)
      : Math.min(subtotal, Number(appliedPromo.discount_value))
    : 0;

  const activeShipping = hasPhysicalItem
    ? physicalShippingMethods.find((m) => m.id === selectedPhysicalShippingId) ||
      physicalShippingMethods[0] ||
      digitalShippingMethod
    : digitalShippingMethod;

  const shippingCost =
    hasPhysicalItem && activeShipping
      ? Number(activeShipping.base_cost || 0) +
        Number(activeShipping.cost_per_kg || 0) * Math.max(0, totalWeightKg - 1)
      : 0;

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleApplyPromo = () => {
    const cleanCode = promoInput.trim().toUpperCase();
    if (!cleanCode) {
      setPromoMessage({ type: "error", text: "Masukkan kode voucher dulu." });
      return;
    }

    const now = new Date();
    const found = promos.find(
      (p) => p.is_active && p.code.toUpperCase() === cleanCode
    );

    if (!found) {
      setAppliedPromo(null);
      setPromoMessage({
        type: "error",
        text: "Kode promo tidak ditemukan atau tidak aktif.",
      });
      return;
    }

    if (
      (found.start_date && now < new Date(found.start_date)) ||
      (found.end_date && now > new Date(found.end_date))
    ) {
      setAppliedPromo(null);
      setPromoMessage({
        type: "error",
        text: "Masa berlaku voucher promo ini sudah berakhir / belum dimulai.",
      });
      return;
    }

    if (subtotal < Number(found.min_order_amount || 0)) {
      setAppliedPromo(null);
      setPromoMessage({
        type: "error",
        text: `Minimal belanja ${formatRupiah(Number(found.min_order_amount))}.`,
      });
      return;
    }

    setAppliedPromo(found);
    setPromoMessage({
      type: "success",
      text: `Voucher ${found.code} (${found.title}) berhasil diterapkan!`,
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim() || !customerWhatsapp.trim()) {
      alert("Nama lengkap dan nomor WhatsApp wajib diisi.");
      return;
    }

    if (!customerEmail.trim()) {
      alert("Email wajib diisi untuk pencatatan akun & pengiriman file digital.");
      return;
    }

    if (hasPhysicalItem && !shippingAddress.trim()) {
      alert("Alamat pengiriman wajib diisi untuk pesanan cetak fisik/bundling.");
      return;
    }

    if (!activeShipping?.id) {
      alert("Metode pengiriman belum tersedia di tabel shipping_methods.");
      return;
    }

    setIsSubmitting(true);

    const itemSummary = items
      .map((item) => {
        const pkgLabel =
          item.packageType === "digital"
            ? "Digital"
            : item.packageType === "physical"
            ? "Fisik Cetak"
            : "Bundling";
        return `• ${item.product.title} (${pkgLabel}, Rasio ${item.aspectRatio}, ${item.quantity}x, ${item.recipientNames.length} nama tamu) — Acara: ${item.eventDetails.hostNames}`;
      })
      .join("\n");

    // Pesanan disimpan oleh server agar tabel tidak perlu dibuka ke browser
    let result: { invoiceCode: string; totalAmount: number };
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customerName,
          email: customerEmail,
          whatsapp: customerWhatsapp,
          address: shippingAddress,
          notes,
          promoId: appliedPromo?.id ?? null,
          shippingMethodId: activeShipping.id,
          items: items.map((item) => ({
            productId: item.product.id,
            packageType: item.packageType,
            aspectRatio: item.aspectRatio,
            quantity: item.quantity,
            recipientNames: item.recipientNames,
            sourceType: item.sourceType,
            uploadedNameFile: item.uploadedNameFile,
            eventDetails: item.eventDetails,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      result = json;
    } catch (err) {
      setIsSubmitting(false);
      alert(err instanceof Error ? err.message : "Gagal membuat pesanan.");
      return;
    }

    const { invoiceCode, totalAmount: savedTotal } = result;

    setIsSubmitting(false);

    setCompletedOrder({
      invoiceCode,
      totalAmount: savedTotal,
      customerName: customerName.trim(),
      itemSummary,
    });
    onClearCart();
    onOrderSuccess();
  };

  const buildWhatsappUrl = () => {
    if (!completedOrder) return "#";
    const message = `Halo Admin Invitas! Saya sudah melakukan pemesanan dan pembayaran QRIS:\n\n*Kode Invoice:* ${completedOrder.invoiceCode}\n*Nama:* ${completedOrder.customerName}\n*Total Bayar:* ${formatRupiah(completedOrder.totalAmount)}\n\n*Detail Item:*\n${completedOrder.itemSummary}\n\nBerikut saya lampirkan bukti transfer QRIS-nya. Terima kasih!`;
    return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="anim-overlay fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 lg:p-6">
      <div className="anim-modal bloom-panel w-[97vw] max-w-[1640px] h-[94vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D26230]" />
            <h2 className="text-xl font-extrabold">
              {completedOrder
                ? "Invoice Berhasil Dibuat"
                : "Keranjang & Checkout Pembayaran"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[var(--bg-pill)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {completedOrder ? (
          <div className="p-10 text-center max-w-xl mx-auto space-y-5 overflow-y-auto">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#D26230] text-white flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#D26230]">
                Tercatat di Database Supabase
              </p>
              <h3 className="text-3xl font-extrabold mt-1">
                {completedOrder.invoiceCode}
              </h3>
              <p className="text-sm opacity-80 mt-2">
                Terima kasih <strong>{completedOrder.customerName}</strong>!
                Total tagihan sebesar{" "}
                <strong className="text-[#D26230]">
                  {formatRupiah(completedOrder.totalAmount)}
                </strong>{" "}
                berstatus <strong>Menunggu Pembayaran QRIS</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-pill)] text-left text-xs space-y-1.5">
              <p className="font-extrabold uppercase">Konfirmasi Bukti Bayar:</p>
              <p>
                Klik tombol WhatsApp di bawah untuk mengirim rincian kode
                invoice otomatis beserta <em>screenshot</em> bukti transfer QRIS.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <a
                href={buildWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="bloom-pill-btn px-6 py-3.5 bg-[#25D366] text-[#111] font-extrabold text-sm flex items-center gap-2 shadow-md"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Kirim Bukti QRIS via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="bloom-pill-btn px-5 py-3.5 bg-[var(--bg-pill)] font-bold text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-14 text-center space-y-4">
            <p className="text-lg font-extrabold">
              Keranjang belanja Anda masih kosong.
            </p>
            <p className="text-sm opacity-75">
              Pilih template undangan di katalog dan atur paketnya terlebih dahulu.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="bloom-pill-btn px-6 py-2.5 bg-[#D26230] text-white text-sm font-bold cursor-pointer"
            >
              Jelajahi Katalog
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="grid grid-cols-12 flex-1 overflow-y-auto"
          >
            <div className="col-span-12 lg:col-span-7 p-7 lg:p-10 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] space-y-7 overflow-y-auto">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-3">
                  1. Rincian Undangan ({items.length} Item)
                </h3>
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-[var(--bg-pill)] flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold">
                            {item.product.title}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#3D1546] text-[#DFD1B8]">
                            {item.packageType === "digital"
                              ? "Digital"
                              : item.packageType === "physical"
                              ? "Fisik Cetak"
                              : "Bundling"}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--bg-surface)]">
                            {item.aspectRatio}
                          </span>
                        </div>
                        <p className="text-xs opacity-85">
                          Acara: <strong>{item.eventDetails.hostNames}</strong>{" "}
                          ({item.eventDetails.eventDate})
                        </p>
                        <p className="text-xs opacity-75">
                          Jumlah: <strong>{item.quantity}x</strong> • Tamu:{" "}
                          <strong>{item.recipientNames.length} nama</strong>
                        </p>
                      </div>

                      <div className="text-right shrink-0 flex flex-col items-end gap-2">
                        <span className="text-sm font-extrabold text-[#D26230]">
                          {formatRupiah(item.subtotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider mb-3">
                  2. Data Pemesan & Pengiriman
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold block mb-1">
                      Nama Lengkap Pemesan *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Nadira Putri"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold block mb-1">
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Contoh: 08123456789"
                      value={customerWhatsapp}
                      onChange={(e) => setCustomerWhatsapp(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[11px] font-bold block mb-1">
                      Email (Untuk sinkronisasi akun & file digital) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="nadira@email.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>

                  {hasPhysicalItem ? (
                    <>
                      <div className="col-span-2">
                        <label className="text-[11px] font-bold flex items-center gap-1.5 mb-1">
                          <Truck className="w-3.5 h-3.5 text-[#D26230]" />
                          Kurir Pengiriman Cetak Fisik (Estimasi Berat{" "}
                          {totalWeightKg} kg) *
                        </label>
                        <select
                          value={selectedPhysicalShippingId}
                          onChange={(e) =>
                            setSelectedPhysicalShippingId(Number(e.target.value))
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-pill)] outline-none"
                        >
                          {physicalShippingMethods.map((method) => {
                            const computedCost =
                              Number(method.base_cost || 0) +
                              Number(method.cost_per_kg || 0) *
                                Math.max(0, totalWeightKg - 1);
                            return (
                              <option key={method.id} value={method.id}>
                                {method.name} ({method.estimated_time}) —{" "}
                                {formatRupiah(computedCost)}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="text-[11px] font-bold block mb-1">
                          Alamat Lengkap Pengiriman *
                        </label>
                        <textarea
                          rows={2}
                          required
                          placeholder="Jalan, Nomor Rumah, RT/RW, Kecamatan, Kota, Kode Pos"
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          className="w-full p-3 rounded-xl text-xs font-medium bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="col-span-2 p-3.5 rounded-xl bg-[var(--bg-pill)] text-xs">
                      Metode: <strong>{digitalShippingMethod?.name}</strong> (
                      {digitalShippingMethod?.estimated_time}) — tanpa biaya
                      ongkir.
                    </div>
                  )}

                  <div className="col-span-2">
                    <label className="text-[11px] font-bold block mb-1">
                      Catatan Tambahan (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Misal: Tolong tambahkan turunan keluarga di bagian bawah"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5 p-7 lg:p-10 bg-[var(--bg-pill)] flex flex-col justify-between space-y-6 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 mb-2">
                    <Tag className="w-4 h-4 text-[#D26230]" />
                    Kode Voucher Promo
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Contoh: INVITAS10"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl text-xs font-extrabold uppercase bg-[var(--bg-surface)] border border-[var(--border-subtle)] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="bloom-pill-btn px-4 py-2 bg-[#3D1546] dark:bg-[#D26230] text-white text-xs font-extrabold cursor-pointer"
                    >
                      Pakai
                    </button>
                  </div>
                  {promoMessage && (
                    <p
                      className={`text-xs font-bold mt-1.5 ${
                        promoMessage.type === "success"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-red-500"
                      }`}
                    >
                      {promoMessage.text}
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>Subtotal Desain & Cetak</span>
                    <span className="font-bold">{formatRupiah(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                      <span>Diskon Promo ({appliedPromo?.code})</span>
                      <span>- {formatRupiah(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Biaya Pengiriman</span>
                    <span className="font-bold">
                      {shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-between items-center text-base font-extrabold">
                    <span>Total Bayar</span>
                    <span className="text-[#D26230]">
                      {formatRupiah(totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider">
                    Scan Pembayaran QRIS Statis
                  </p>
                  <a
                    href="/images/qris-invitas.png"
                    target="_blank"
                    rel="noreferrer"
                    title="Buka QRIS ukuran penuh"
                    className="block w-full max-w-[260px] mx-auto rounded-xl border border-[var(--border-subtle)] bg-white p-2 flex flex-col items-center justify-center"
                  >
                    {!qrisImgError ? (
                      <img
                        src="/images/qris-invitas.png"
                        alt="QRIS Invitas"
                        onError={() => setQrisImgError(true)}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-[#3D1546] flex flex-col items-center justify-center gap-1">
                        <QrCode className="w-14 h-14" />
                        <span className="text-[10px] font-extrabold">
                          QRIS INVITAS
                        </span>
                        <span className="text-[8px] opacity-70">
                          public/images/qris-invitas.png
                        </span>
                      </div>
                    )}
                  </a>
                  <p className="text-[11px] opacity-75">
                    Transfer sesuai nominal{" "}
                    <strong>{formatRupiah(totalAmount)}</strong> via aplikasi
                    pembayaran atau mobile banking berlogo QRIS. QRIS ini statis,
                    jadi ketik nominalnya sendiri lalu kirim bukti bayar.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bloom-pill-btn w-full py-3.5 bg-[#D26230] text-white text-xs font-extrabold cursor-pointer disabled:opacity-50 shadow-md"
              >
                {isSubmitting
                  ? "Menyimpan Pesanan..."
                  : "Buat Pesanan & Lanjut Konfirmasi WA"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
