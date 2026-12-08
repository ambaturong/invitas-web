"use client";

import { useState } from "react";
import {
  X,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { supabase, profileFromSession } from "@/lib/supabase";
import { UserProfile } from "@/lib/types";

interface AuthModalProps {
  initialMode: "login" | "signup";
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal({
  initialMode,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setIsLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      setErrorMsg("Masukkan format alamat email yang valid.");
      setIsLoading(false);
      return;
    }

    if (mode === "signup") {
      if (!fullName.trim()) {
        setErrorMsg("Nama lengkap wajib diisi.");
        setIsLoading(false);
        return;
      }

      if (!whatsapp.trim()) {
        setErrorMsg("Nomor WhatsApp aktif wajib diisi.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: fullName.trim(), whatsapp: whatsapp.trim() },
        },
      });

      if (error) {
        setIsLoading(false);
        setErrorMsg(
          error.message.toLowerCase().includes("rate limit")
            ? "Terlalu banyak percobaan. Coba lagi beberapa saat lagi."
            : error.message
        );
        return;
      }

      if (!data.session || !data.user) {
        setIsLoading(false);
        setPassword("");
        setMode("login");
        setInfoMsg("Cek email kamu dan klik tautan konfirmasi, lalu Log in.");
        return;
      }

      const profile = await profileFromSession(data.user);
      setIsLoading(false);
      onSuccess(profile);
      onClose();
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error || !data.session) {
      setIsLoading(false);
      setErrorMsg(
        error?.message === "Email not confirmed"
          ? "Email belum dikonfirmasi. Cek kotak masukmu."
          : "Email atau kata sandi salah."
      );
      return;
    }

    const profile = await profileFromSession(data.user);
    setIsLoading(false);
    onSuccess(profile);
    onClose();
  };

  return (
    <div className="anim-overlay fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <div className="anim-modal bloom-panel w-full max-w-5xl min-h-[620px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Modal Autentikasi"
          className="absolute top-6 right-6 z-10 w-11 h-11 rounded-full bg-[var(--bg-pill)] hover:bg-[#D26230] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Sisi Kiri */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#3D1546] text-[#DFD1B8] p-11 flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-14 -bottom-14 w-64 h-64 rounded-full bg-[#D26230]/25 pointer-events-none" />

          <div>
            <img
              src="/images/invitas-horizontal-reversed.svg"
              alt="Invitas"
              width={175}
            />
            <h2 className="text-4xl font-extrabold text-white mt-10 leading-tight">
              Merangkai Kala,
              <br />
              <span className="text-[#D26230]">Mengukir Makna.</span>
            </h2>
            <p className="text-sm text-[#DFD1B8]/85 mt-4 leading-relaxed">
              Masuk ke akun Invitas Anda untuk menyimpan inspirasi desain,
              mengatur detail acara, dan memantau status pesanan undangan secara
              praktis.
            </p>
          </div>

          <p className="text-xs text-[#DFD1B8]/65 relative z-10">
            © 2026 Invitas Studio. All rights reserved.
          </p>
        </div>

        {/* Sisi Kanan */}
        <div className="lg:col-span-7 p-8 sm:p-11 flex flex-col justify-center space-y-6">
          <div className="flex items-center gap-2 p-1.5 rounded-full bg-[var(--bg-pill)] w-fit">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              className={`bloom-pill-btn px-8 py-3 text-base font-extrabold cursor-pointer ${
                mode === "login"
                  ? "bg-[#3D1546] dark:bg-[#D26230] text-white shadow-sm"
                  : "opacity-75 hover:opacity-100"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
              }}
              className={`bloom-pill-btn px-8 py-3 text-base font-extrabold cursor-pointer ${
                mode === "signup"
                  ? "bg-[#3D1546] dark:bg-[#D26230] text-white shadow-sm"
                  : "opacity-75 hover:opacity-100"
              }`}
            >
              Sign up
            </button>
          </div>

          <div>
            <h3 className="text-3xl font-extrabold">
              {mode === "login"
                ? "Selamat Datang Kembali"
                : "Buat Akun Invitas"}
            </h3>
            <p className="text-sm opacity-75 mt-1.5">
              {mode === "login"
                ? "Masukkan email dan kata sandi untuk melanjutkan."
                : "Daftar gratis dalam hitungan detik untuk mulai memesan."}
            </p>
          </div>

          {infoMsg && (
            <div role="status" className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm font-semibold">
              {infoMsg}
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm font-semibold flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold block mb-2">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Nadira Putri"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-14 pl-12 pr-4 rounded-xl text-base font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] focus:bg-[var(--bg-surface)] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold block mb-2">
                    Nomor WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="tel"
                      required
                      placeholder="08123456789"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full h-14 pl-12 pr-4 rounded-xl text-base font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] focus:bg-[var(--bg-surface)] outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="text-sm font-bold block mb-2">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-14 pl-12 pr-4 rounded-xl text-base font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] focus:bg-[var(--bg-surface)] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-bold block mb-2">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-14 pl-12 pr-4 rounded-xl text-base font-semibold bg-[var(--bg-pill)] border border-transparent focus:border-[#D26230] focus:bg-[var(--bg-surface)] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="bloom-pill-btn w-full h-14 bg-[#D26230] text-white text-base font-extrabold flex items-center justify-center gap-2.5 cursor-pointer hover:opacity-95 disabled:opacity-50 shadow-md"
            >
              <span>
                {isLoading
                  ? "Memproses..."
                  : mode === "login"
                  ? "Log in"
                  : "Sign up"}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <p className="text-sm text-center opacity-80">
            {mode === "login" ? (
              <>
                Belum punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setErrorMsg(null);
                  }}
                  className="font-extrabold text-[#D26230] hover:underline cursor-pointer"
                >
                  Daftar sekarang
                </button>
              </>
            ) : (
              <>
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                  }}
                  className="font-extrabold text-[#D26230] hover:underline cursor-pointer"
                >
                  Log in di sini
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
