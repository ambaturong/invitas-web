import { Category, Product, ShippingMethod } from "./types";

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "Pernikahan & Lamaran",
    slug: "pernikahan-lamaran",
    description:
      "Undangan digital dan cetak elegan untuk akad, resepsi, pertunangan, dan bridal shower.",
  },
  {
    id: 2,
    name: "Ulang Tahun, Khitan, dan Acara Keluarga Lainnya",
    slug: "acara-keluarga",
    description:
      "Desain hangat dan ceria untuk ulang tahun, khitanan, aqiqah, syukuran, hingga reuni keluarga.",
  },
  {
    id: 3,
    name: "Undangan Seminar/Acara Akademik",
    slug: "seminar-akademik",
    description:
      "Tata letak informatif untuk seminar, workshop, webinar, wisuda, dan acara kampus.",
  },
  {
    id: 4,
    name: "Entertainment",
    slug: "entertainment",
    description:
      "Visual berkarakter untuk konser musik, pensi, pameran seni, bazar, dan screening.",
  },
  {
    id: 5,
    name: "Sports Event",
    slug: "sports-event",
    description:
      "Desain dinamis untuk turnamen e-sport, fun run, kompetisi olahraga, dan meetup komunitas.",
  },
];

export const DEFAULT_SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 1,
    name: "Pengiriman Digital Instan (WhatsApp / Dashboard)",
    delivery_type: "digital",
    base_cost: 0,
    cost_per_kg: 0,
    estimated_time: "Maks. 1x24 Jam setelah konfirmasi",
    is_active: true,
  },
  {
    id: 2,
    name: "JNE Reguler (Paket Undangan Cetak)",
    delivery_type: "physical",
    base_cost: 15000,
    cost_per_kg: 10000,
    estimated_time: "2-4 Hari Kerja",
    is_active: true,
  },
  {
    id: 3,
    name: "J&T Express (Paket Undangan Cetak)",
    delivery_type: "physical",
    base_cost: 16000,
    cost_per_kg: 11000,
    estimated_time: "2-3 Hari Kerja",
    is_active: true,
  },
  {
    id: 4,
    name: "GoSend / Kurir Instan (Area Kota)",
    delivery_type: "physical",
    base_cost: 25000,
    cost_per_kg: 0,
    estimated_time: "Hari yang sama setelah dikemas",
    is_active: true,
  },
];

export const SHOWCASE_PRODUCTS: Product[] = [
  {
    id: 1,
    category_id: 1,
    title: "Pernikahan — Filmstrip Monokrom",
    slug: "pernikahan-filmstrip-monokrom",
    description:
      "Undangan pernikahan hitam-putih dengan tiga bingkai foto bergaya filmstrip. Ganti nama, tanggal, dan lokasi; desain kartu tetap.",
    preview_image: "/templates/pernikahan-sd.jpg",
    live_preview_theme: "tpl:pernikahan",
    price_digital: 85000,
    price_physical: 250000,
    price_bundle: 310000,
    name_print_fee_per_pcs: 500,
    weight_gram: 500,
    is_active: true,
  },
  {
    id: 2,
    category_id: 2,
    title: "Pesta Ulang Tahun — Navy & Emas",
    slug: "pesta-ulang-tahun-navy-emas",
    description:
      "Undangan ulang tahun malam hari berlatar navy dengan huruf dan ornamen emas. Cocok untuk dinner atau perayaan dewasa.",
    preview_image: "/templates/ulang-tahun-sd.jpg",
    live_preview_theme: "tpl:ulang-tahun",
    price_digital: 60000,
    price_physical: 200000,
    price_bundle: 245000,
    name_print_fee_per_pcs: 500,
    weight_gram: 450,
    is_active: true,
  },
  {
    id: 3,
    category_id: 2,
    title: "Tasyakuran Khitan — Hijau & Emas",
    slug: "tasyakuran-khitan-hijau-emas",
    description:
      "Undangan tasyakuran khitan bernuansa hijau tosca dan emas dengan bingkai foto anak serta kotak tanggal dan jam.",
    preview_image: "/templates/khitan-sd.jpg",
    live_preview_theme: "tpl:khitan",
    price_digital: 60000,
    price_physical: 200000,
    price_bundle: 245000,
    name_print_fee_per_pcs: 500,
    weight_gram: 450,
    is_active: true,
  },
  {
    id: 4,
    category_id: 2,
    title: "Syukuran 7 Bulan Kehamilan — Floral Peach",
    slug: "syukuran-7-bulan-floral-peach",
    description:
      "Undangan syukuran tujuh bulan kehamilan dengan bunga cat air bernuansa peach dan ruang tulisan yang lega.",
    preview_image: "/templates/syukuran-7-bulan-sd.jpg",
    live_preview_theme: "tpl:syukuran-7-bulan",
    price_digital: 60000,
    price_physical: 200000,
    price_bundle: 245000,
    name_print_fee_per_pcs: 500,
    weight_gram: 450,
    is_active: true,
  },
];
