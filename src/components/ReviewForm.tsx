"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/lib/supabase";

export function StarRow({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-3.5 h-3.5 ${
            n <= rating ? "fill-amber-400 text-amber-400" : "text-gray-400/60"
          }`}
        />
      ))}
    </span>
  );
}

interface ReviewFormProps {
  orderId: number;
  customerEmail: string;
  onSaved?: () => Promise<void> | void;
}

export default function ReviewForm({ orderId, customerEmail, onSaved }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (rating < 1) return setError("Pilih jumlah bintang dulu.");
    setBusy(true);
    setError("");
    const { error: err } = await supabase.from("reviews").insert({
      order_id: orderId,
      customer_email: customerEmail.toLowerCase(),
      rating,
      comment: comment.trim() || null,
    });
    setBusy(false);
    if (err) {
      return setError(
        err.code === "23505" ? "Pesanan ini sudah Anda ulas." : `Gagal menyimpan ulasan: ${err.message}`
      );
    }
    if (onSaved) await onSaved();
  };

  return (
    <div className="w-full space-y-2 p-3.5 rounded-xl bg-[var(--bg-pill)] text-left">
      <p className="text-xs font-extrabold">Beri penilaian pesanan ini</p>
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            className="cursor-pointer"
            aria-label={`${n} bintang`}
          >
            <Star
              className={`w-6 h-6 ${
                n <= (hover || rating) ? "fill-amber-400 text-amber-400" : "text-gray-400/60"
              }`}
            />
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        rows={2}
        placeholder="Tulis ulasan Anda (opsional)"
        className="w-full px-3 py-2 rounded-lg text-xs bg-[var(--bg-surface)] outline-none resize-none"
      />
      {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={submit}
        className="bloom-pill-btn px-4 py-2 bg-[#D26230] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
      >
        {busy ? "Menyimpan..." : "Kirim Ulasan"}
      </button>
    </div>
  );
}
