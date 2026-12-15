"use client";

import { useState } from "react";
import { FileImage } from "lucide-react";
import { supabase } from "@/lib/supabase";

/** Membuka bukti pembayaran (bucket privat) lewat tautan sementara 5 menit. */
export default function PaymentProofLink({
  path,
  label = "Lihat Bukti Pembayaran",
}: {
  path: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);

  const open = async () => {
    setBusy(true);
    const { data, error } = await supabase.storage
      .from("payment-proofs")
      .createSignedUrl(path, 300);
    setBusy(false);
    if (error || !data?.signedUrl) {
      alert(`Gagal membuka bukti: ${error?.message ?? "tidak diketahui"}`);
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={open}
      disabled={busy}
      className="inline-flex items-center gap-1 text-xs font-bold text-[#D26230] hover:underline cursor-pointer disabled:opacity-60"
    >
      <FileImage className="w-3.5 h-3.5" />
      <span>{busy ? "Membuka..." : label}</span>
    </button>
  );
}
