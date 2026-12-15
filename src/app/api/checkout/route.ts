import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

const PACKAGES = ["digital", "physical", "bundle"];
const RATIOS = ["1:1", "9:16", "16:9", "all"];
const SOURCES = ["manual", "txt", "csv"];

const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return fail("Konfigurasi Supabase di .env.local belum lengkap.", 500);

  const name = text(body?.name, 100);
  const email = text(body?.email, 100).toLowerCase();
  const whatsapp = text(body?.whatsapp, 20);
  const address = text(body?.address, 500);
  const items = Array.isArray(body?.items) ? body.items : [];
  if (!name || !whatsapp || !/^\S+@\S+\.\S+$/.test(email)) return fail("Nama, email, dan WhatsApp wajib diisi dengan benar.");
  if (items.length < 1 || items.length > 20) return fail("Keranjang kosong atau terlalu banyak.");

  const db = createClient(url, key, { auth: { persistSession: false } });

  // Harga selalu dihitung ulang dari database, bukan dari browser.
  const products = await db.from("products").select("*").eq("is_active", true);
  if (products.error) return fail(`Gagal membaca produk: ${products.error.message}`, 500);

  // Harga paket fisik & bundling per pcs dari pengaturan Paket Layanan (site_settings).
  const settings = await db
    .from("site_settings")
    .select("key, value")
    .in("key", ["paket_fisik_per_pcs", "paket_bundling_per_pcs"]);
  // Kalau tabel belum bisa dibaca, hanya pesanan fisik/bundling yang ditolak; paket digital tetap jalan.
  const perPcs = new Map<string, number>(
    (settings.data ?? []).map((r) => [String(r.key), Number(r.value)])
  );
  const physicalPerPcs = perPcs.get("paket_fisik_per_pcs");
  const bundlePerPcs = perPcs.get("paket_bundling_per_pcs");

  const rows = [];
  let subtotal = 0;
  let weight = 0;
  for (const item of items) {
    const product = products.data.find((p) => Number(p.id) === Number(item?.productId));
    if (!product) return fail("Ada produk yang tidak tersedia. Muat ulang halaman lalu pilih lagi.");
    if (!PACKAGES.includes(item.packageType) || !RATIOS.includes(item.aspectRatio)) return fail("Paket atau rasio tidak valid.");

    const digital = item.packageType === "digital";
    const quantity = digital ? 1 : Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) return fail("Jumlah pesanan tidak valid.");

    const names: string[] = (Array.isArray(item.recipientNames) ? item.recipientNames : [])
      .map((n: unknown) => text(n, 100))
      .filter(Boolean);
    if (names.length > 5000) return fail("Daftar tamu maksimal 5000 nama.");

    const unitPrice = digital
      ? Number(product.price_digital)
      : item.packageType === "physical"
      ? (physicalPerPcs ?? NaN)
      : (bundlePerPcs ?? NaN);
    if (!digital && (settings.error || !Number.isFinite(unitPrice))) {
      return fail(
        `Harga paket fisik/bundling belum bisa dibaca${settings.error ? `: ${settings.error.message}` : ""}. Hubungi admin.`,
        500
      );
    }
    subtotal += unitPrice * quantity + names.length * Number(product.name_print_fee_per_pcs || 0);
    if (!digital) weight += Number(product.weight_gram || 250) * quantity;

    const d = item.eventDetails ?? {};
    const fields: Record<string, string> = {};
    if (d.fields && typeof d.fields === "object") {
      for (const [k, v] of Object.entries(d.fields).slice(0, 30)) {
        if (typeof v === "string") fields[text(k, 40)] = text(v, 400);
      }
    }
    const templateKey = text(d.templateKey, 40);
    const details = {
      eventTitle: text(d.eventTitle, 200),
      hostNames: text(d.hostNames, 200),
      eventDate: text(d.eventDate, 200),
      eventLocation: text(d.eventLocation, 300),
      ...(templateKey ? { templateKey, fields } : {}),
    };
    rows.push({
      names,
      source: SOURCES.includes(item.sourceType) ? item.sourceType : "manual",
      data: {
        product_id: Number(product.id),
        package_type: item.packageType,
        aspect_ratio: item.aspectRatio,
        simulation_name: names[0] || text(details.hostNames, 100) || null,
        event_details_json: details,
        print_qty: digital ? 0 : quantity,
        print_recipient_names: names.length > 0,
        uploaded_name_file: text(item.uploadedNameFile, 200) || null,
        unit_price: unitPrice,
        quantity,
      },
    });
  }

  const physical = rows.some((r) => r.data.package_type !== "digital");
  if (physical && !address) return fail("Alamat pengiriman wajib diisi.");

  const shipping = await db.from("shipping_methods").select("*").eq("id", Number(body.shippingMethodId)).maybeSingle();
  if (!shipping.data || shipping.data.is_active === false || shipping.data.delivery_type !== (physical ? "physical" : "digital")) {
    return fail("Metode pengiriman tidak valid.");
  }
  const shippingCost = physical
    ? Number(shipping.data.base_cost) + Number(shipping.data.cost_per_kg) * Math.max(0, Math.ceil(weight / 1000) - 1)
    : 0;

  let promoId: number | null = null;
  let discount = 0;
  if (body.promoId) {
    const { data: promo } = await db.from("promos").select("*").eq("id", Number(body.promoId)).maybeSingle();
    const now = Date.now();
    if (
      !promo || !promo.is_active ||
      (promo.start_date && now < Date.parse(promo.start_date)) ||
      (promo.end_date && now > Date.parse(promo.end_date)) ||
      subtotal < Number(promo.min_order_amount || 0)
    ) return fail("Voucher tidak berlaku.");
    promoId = promo.id;
    discount = promo.discount_type === "percentage"
      ? Math.min(subtotal, Math.round((subtotal * Number(promo.discount_value)) / 100))
      : Math.min(subtotal, Number(promo.discount_value));
  }

  // Data akun yang sudah ada tidak ditimpa, karena checkout tidak membuktikan pemilik email.
  const found = await db.from("users").select("id").eq("email", email).maybeSingle();
  if (found.error) return fail(`Gagal membaca pelanggan: ${found.error.message}`, 500);
  let userId = found.data?.id;
  if (!userId) {
    const created = await db
      .from("users")
      .insert({ name, email, whatsapp, password_hash: "supabase_managed", role: "customer", address: address || null })
      .select("id")
      .single();
    if (created.error) return fail(`Gagal menyimpan pelanggan: ${created.error.message}`, 500);
    userId = created.data.id;
  }

  const total = Math.max(0, subtotal - discount + shippingCost);
  const invoiceCode = `INV-${randomBytes(4).toString("hex").toUpperCase()}`;
  const notes = text(body.notes, 500);
  const order = await db
    .from("orders")
    .insert({
      invoice_code: invoiceCode,
      user_id: userId,
      promo_id: promoId,
      shipping_method_id: shipping.data.id,
      shipping_address: physical ? address : "Pengiriman Digital (WhatsApp / Dashboard)",
      subtotal_amount: subtotal,
      discount_amount: discount,
      shipping_cost: shippingCost,
      unique_code: 0,
      total_amount: total,
      qris_image_ref: "/images/qris-invitas.png",
      wa_confirmation_note: [notes && `Catatan: ${notes}`, `WA Pemesan: ${whatsapp}`].filter(Boolean).join(" | "),
      order_status: "pending_payment",
    })
    .select("id")
    .single();
  if (order.error) return fail(`Gagal menyimpan pesanan: ${order.error.message}`, 500);

  const itemIds: number[] = [];
  // Jika satu bagian gagal, hapus pesanan yang baru setengah tersimpan.
  const rollback = async (message: string) => {
    if (itemIds.length) {
      await db.from("order_recipient_names").delete().in("order_item_id", itemIds);
      await db.from("order_items").delete().in("id", itemIds);
    }
    await db.from("orders").delete().eq("id", order.data.id);
    return fail(`Gagal menyimpan rincian pesanan: ${message}`, 500);
  };

  for (const row of rows) {
    const inserted = await db.from("order_items").insert({ order_id: order.data.id, ...row.data }).select("id").single();
    if (inserted.error) return rollback(inserted.error.message);
    itemIds.push(inserted.data.id);
    if (row.names.length) {
      const { error } = await db
        .from("order_recipient_names")
        .insert(row.names.map((n) => ({ order_item_id: inserted.data.id, recipient_name: n, source_type: row.source })));
      if (error) return rollback(error.message);
    }
  }

  return NextResponse.json({ invoiceCode, totalAmount: total, orderId: order.data.id });
}
