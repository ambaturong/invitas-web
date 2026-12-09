"use client";

import {
  ShoppingBag,
  ReceiptText,
  Heart,
  Eye,
  MessageCircle,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Truck,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { OrderRecord, OrderStatusType, Product, UserProfile } from "@/lib/types";
import InvitationArtwork from "./InvitationArtwork";
import ChatThread from "./ChatThread";

interface BuyerDashboardProps {
  currentUser: UserProfile;
  orders: OrderRecord[];
  likedProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onExploreStore: () => void;
  onOrdersUpdated?: () => Promise<void> | void;
}

const ADMIN_WHATSAPP = "6285839152149";

const STATUS_BADGES: Record<OrderStatusType, { label: string; style: string }> = {
  pending_payment: {
    label: "Menunggu Pembayaran QRIS",
    style:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  waiting_confirmation: {
    label: "Menunggu Verifikasi Admin",
    style: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  },
  packed: {
    label: "Diproses / Dikemas Studio",
    style:
      "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30",
  },
  shipped: {
    label: "Dalam Pengiriman Kurir",
    style:
      "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
  },
  completed: {
    label: "Selesai / Terkirim",
    style:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  cancelled: {
    label: "Dibatalkan",
    style: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  },
};

export default function BuyerDashboard({
  currentUser,
  orders,
  likedProducts,
  onSelectProduct,
  onExploreStore,
  onOrdersUpdated,
}: BuyerDashboardProps) {
  const formatRupiah = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);

  const myOrders = orders.filter(
    (o) =>
      o.user_id === currentUser.id ||
      (o.users?.email &&
        o.users.email.toLowerCase() === currentUser.email.toLowerCase())
  );

  const pendingCount = myOrders.filter(
    (o) =>
      o.order_status === "pending_payment" ||
      o.order_status === "waiting_confirmation" ||
      o.order_status === "packed" ||
      o.order_status === "shipped"
  ).length;
  const completedCount = myOrders.filter(
    (o) => o.order_status === "completed"
  ).length;

  const handleConfirmWaClicked = async (order: OrderRecord) => {
    if (order.order_status === "pending_payment") {
      const { error } = await supabase.rpc("confirm_my_order", { p_order_id: order.id });
      if (error) {
        alert(`Gagal memperbarui status: ${error.message}`);
        return;
      }
      if (onOrdersUpdated) await onOrdersUpdated();
    }
  };

  return (
    <section className="w-full px-8 lg:px-14 py-10 space-y-10">
      <div className="rounded-[26px] bg-[#DFD1B8]/65 dark:bg-[#2B1032] border border-[var(--border-subtle)] p-8 flex items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--bg-surface)] text-xs font-extrabold text-[#D26230]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dashboard Pelanggan Invitas</span>
          </div>
          <h1 className="text-3xl font-extrabold">
            Halo, {currentUser.fullName}!
          </h1>
          <p className="text-xs opacity-80 max-w-xl leading-relaxed">
            Pantau status verifikasi pembayaran QRIS, lacak progres desain &
            pengiriman undangan fisik, serta kelola koleksi template favorit
            Anda dari sini.
          </p>
        </div>

        <button
          type="button"
          onClick={onExploreStore}
          className="bloom-pill-btn px-6 py-3.5 bg-[#D26230] text-white text-xs font-extrabold flex items-center gap-2 shadow-md cursor-pointer shrink-0"
        >
          <span>Pesan Undangan Baru</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="stagger grid grid-cols-3 gap-6">
        <div className="bloom-panel p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#DFD1B8] text-[#3D1546] flex items-center justify-center shrink-0">
            <ReceiptText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold opacity-70">Total Pesanan Saya</p>
            <p className="text-2xl font-extrabold">{myOrders.length} Transaksi</p>
          </div>
        </div>

        <div className="bloom-panel p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-[#D26230] flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold opacity-70">Sedang Diproses</p>
            <p className="text-2xl font-extrabold">{pendingCount} Pesanan</p>
          </div>
        </div>

        <div className="bloom-panel p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold opacity-70">Selesai / Terkirim</p>
            <p className="text-2xl font-extrabold">{completedCount} Undangan</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-extrabold flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-[#D26230]" />
          <span>Chat dengan Admin Invitas</span>
        </h2>
        <ChatThread
          customerEmail={currentUser.email}
          senderRole="customer"
          emptyText="Ada pertanyaan soal desain, pembayaran, atau pengiriman? Tulis di sini, admin akan membalas."
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#D26230]" />
            <span>Riwayat & Status Pesanan Saya</span>
          </h2>
          <span className="text-xs opacity-70">
            Akun: <strong>{currentUser.email}</strong>
          </span>
        </div>

        {myOrders.length === 0 ? (
          <div className="bloom-panel p-12 text-center space-y-3">
            <p className="text-base font-extrabold">
              Anda belum memiliki riwayat pemesanan undangan.
            </p>
            <p className="text-xs opacity-75 max-w-md mx-auto">
              Pilih template favorit dari katalog, sesuaikan data acara dan
              daftar nama tamu, lalu lakukan checkout.
            </p>
            <button
              type="button"
              onClick={onExploreStore}
              className="bloom-pill-btn px-6 py-2.5 bg-[#3D1546] dark:bg-[#D26230] text-white text-xs font-extrabold cursor-pointer"
            >
              Jelajahi Katalog Sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myOrders.map((order) => {
              const statusObj = STATUS_BADGES[order.order_status] || {
                label: order.order_status,
                style: "bg-gray-500/15 text-gray-700 border-gray-500/30",
              };

              const itemsList = order.order_items || [];

              return (
                <div
                  key={order.id}
                  className="bloom-panel p-5 grid grid-cols-12 gap-6 items-center"
                >
                  <div className="col-span-4 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-0.5 rounded-full bg-[#3D1546] text-[#DFD1B8] text-xs font-extrabold">
                        {order.invoice_code}
                      </span>
                      <span className="text-xs opacity-65">
                        {new Date(order.created_at).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold">
                      {order.users?.name || currentUser.fullName}
                    </p>
                    <p className="text-xs opacity-75">
                      {order.shipping_methods?.name || "Pengiriman"} •{" "}
                      {order.shipping_address || "Digital"}
                    </p>
                    {order.tracking_number && (
                      <p className="text-xs font-bold text-[#D26230] flex items-center gap-1 pt-0.5">
                        <Truck className="w-3.5 h-3.5" />
                        <span>Resi: {order.tracking_number}</span>
                      </p>
                    )}
                  </div>

                  <div className="col-span-5 p-3.5 rounded-xl bg-[var(--bg-pill)] text-xs space-y-1">
                    {itemsList.length > 0 ? (
                      itemsList.map((item) => (
                        <div key={item.id}>
                          <p className="font-bold">
                            • {item.products?.title || `Produk #${item.product_id}`}{" "}
                            ({item.package_type.toUpperCase()} • {item.aspect_ratio} •{" "}
                            {item.quantity}x)
                          </p>
                          {item.event_details_json?.hostNames && (
                            <p className="opacity-75 pl-3">
                              Acara: {item.event_details_json.hostNames}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p>{order.wa_confirmation_note || "Pesanan Undangan Invitas"}</p>
                    )}
                  </div>

                  <div className="col-span-3 flex flex-col items-end gap-2">
                    <p className="text-lg font-extrabold text-[#D26230]">
                      {formatRupiah(Number(order.total_amount))}
                    </p>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${statusObj.style}`}
                    >
                      {statusObj.label}
                    </span>
                    <a
                      href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(
                        `Halo Admin Invitas, saya ${
                          order.users?.name || currentUser.fullName
                        } ingin konfirmasi pembayaran / menanyakan progres invoice ${
                          order.invoice_code
                        } sebesar ${formatRupiah(Number(order.total_amount))}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleConfirmWaClicked(order)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline pt-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Konfirmasi Bukti QRIS via WA</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-4 pt-2">
        <h2 className="text-xl font-extrabold flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#D26230] fill-[#D26230]" />
          <span>Koleksi Desain Favorit ({likedProducts.length})</span>
        </h2>

        {likedProducts.length === 0 ? (
          <div className="bloom-panel p-8 text-center text-xs opacity-75">
            Belum ada desain yang disukai. Klik ikon hati pada kartu desain di
            katalog untuk menyimpannya di sini.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {likedProducts.map((product) => (
              <div key={product.id} className="bloom-panel overflow-hidden">
                <div className="h-44 relative">
                  <InvitationArtwork product={product} />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold">{product.title}</h3>
                    <p className="text-xs font-bold text-[#D26230]">
                      {formatRupiah(Number(product.price_digital))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="bloom-pill-btn px-4 py-2 bg-[#D26230] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Kustomisasi</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
