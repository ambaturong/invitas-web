"use client";

import { useRef, useState } from "react";
import { UploadCloud, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

interface PaymentProofUploadProps {
  orderId: number;
  /** true bila bukti sudah pernah diunggah (tombol berubah jadi "Ganti bukti") */
  hasProof?: boolean;
  onUploaded?: () => Promise<void> | void;
}

export default function PaymentProofUpload({
  orderId,
  hasProof = false,
  onUploaded,
}: PaymentProofUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const pick = (f: File | null) => {
    setError("");
    setDone(false);
    if (!f) return setFile(null);
    if (!ALLOWED.includes(f.type)) {
      setFile(null);
      return setError("Format harus PNG, JPG, WEBP, atau PDF.");
    }
    if (f.size > MAX_BYTES) {
      setFile(null);
      return setError("Ukuran file maksimal 5 MB.");
    }
    setFile(f);
  };

  const submit = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { data: sess } = await supabase.auth.getSession();
      const uid = sess.session?.user.id;
      if (!uid) throw new Error("Silakan log in terlebih dahulu.");

      const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
      const path = `${uid}/${orderId}-${Date.now()}.${ext}`;

      const up = await supabase.storage
        .from("payment-proofs")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (up.error) throw new Error(`Upload gagal: ${up.error.message}`);

      const rpc = await supabase.rpc("submit_payment_proof", {
        p_order_id: orderId,
        p_path: path,
      });
      if (rpc.error) throw new Error(rpc.error.message);

      setDone(true);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      if (onUploaded) await onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah bukti.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2 text-left">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,application/pdf"
        onChange={(e) => pick(e.target.files?.[0] ?? null)}
        className="block w-full text-[11px] file:mr-3 file:px-3 file:py-1.5 file:rounded-full file:border-0 file:bg-[var(--bg-pill)] file:text-xs file:font-bold file:cursor-pointer"
      />
      <button
        type="button"
        disabled={!file || busy}
        onClick={submit}
        className="bloom-pill-btn px-4 py-2 bg-[#D26230] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {busy ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <UploadCloud className="w-3.5 h-3.5" />
        )}
        <span>{hasProof ? "Ganti Bukti Pembayaran" : "Kirim Bukti Pembayaran"}</span>
      </button>
      {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
      {done && (
        <p className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Bukti terkirim. Admin akan memverifikasi pembayaran Anda.
        </p>
      )}
    </div>
  );
}
