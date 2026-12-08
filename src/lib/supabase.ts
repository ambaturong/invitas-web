import { createClient, type User } from "@supabase/supabase-js";
import type { UserProfile } from "@/lib/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Role admin diambil dari app_metadata, yang hanya bisa diubah dari sisi server/SQL.
export async function profileFromSession(user: User): Promise<UserProfile> {
  const email = (user.email || "").toLowerCase();
  const meta = user.user_metadata || {};
  const role = user.app_metadata?.role === "admin" ? "admin" : "customer";

  // RLS hanya mengizinkan membaca baris milik sendiri (admin boleh semua)
  const { data } = await supabase
    .from("users")
    .select("id, name, whatsapp")
    .eq("email", email)
    .maybeSingle();

  const whatsapp = data?.whatsapp && data.whatsapp !== "-" ? data.whatsapp : meta.whatsapp || "";

  return {
    id: data?.id || user.id,
    email,
    fullName: data?.name || meta.full_name || email.split("@")[0],
    whatsapp,
    role,
  };
}
