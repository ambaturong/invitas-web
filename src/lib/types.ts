export type PackageType = "digital" | "physical" | "bundle";
export type AspectRatioType = "1:1" | "9:16" | "16:9" | "all";
export type ActiveViewType = "store" | "buyer_dashboard" | "admin_dashboard";
export type OrderStatusType =
  | "pending_payment"
  | "waiting_confirmation"
  | "packed"
  | "shipped"
  | "completed"
  | "cancelled";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  whatsapp?: string;
  role: "customer" | "admin";
  isDemo?: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface Product {
  id: number;
  category_id: number;
  title: string;
  slug: string;
  description: string;
  preview_image: string;
  live_preview_theme: string;
  price_digital: number;
  price_physical: number;
  price_bundle: number;
  name_print_fee_per_pcs: number;
  weight_gram: number;
  is_active: boolean;
  created_at?: string;
}

export interface Promo {
  id: number;
  code: string;
  title: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at?: string;
}

export interface ShippingMethod {
  id: number;
  name: string;
  delivery_type: "digital" | "physical";
  base_cost: number;
  cost_per_kg: number;
  estimated_time: string;
  is_active: boolean;
}

export interface EventDetails {
  eventTitle: string;
  hostNames: string;
  eventDate: string;
  eventLocation: string;
  /** diisi untuk produk berbasis template gambar */
  templateKey?: string;
  fields?: Record<string, string>;
}

export interface CartItem {
  id: string;
  product: Product;
  packageType: PackageType;
  quantity: number;
  recipientNames: string[];
  uploadedNameFile?: string;
  sourceType: "manual" | "txt" | "csv";
  eventDetails: EventDetails;
  aspectRatio: AspectRatioType;
  unitPrice: number;
  namePrintTotal: number;
  subtotal: number;
}

export interface OrderItemRecord {
  id: number;
  order_id: number;
  product_id: number;
  package_type: PackageType;
  aspect_ratio: AspectRatioType;
  simulation_name?: string | null;
  event_details_json?: EventDetails | null;
  print_qty: number;
  print_recipient_names: boolean;
  uploaded_name_file?: string | null;
  unit_price: number;
  quantity: number;
  products?: {
    title: string;
  } | null;
  order_recipient_names?: Array<{
    recipient_name: string;
    source_type: string;
  }>;
}

export interface OrderRecord {
  id: number;
  invoice_code: string;
  user_id: string;
  promo_id?: number | null;
  shipping_method_id: number;
  shipping_address?: string | null;
  subtotal_amount: number;
  discount_amount: number;
  shipping_cost: number;
  unique_code: number;
  total_amount: number;
  qris_image_ref?: string | null;
  wa_confirmed_at?: string | null;
  wa_confirmation_note?: string | null;
  order_status: OrderStatusType;
  digital_result_files?: unknown;
  tracking_number?: string | null;
  payment_proof_path?: string | null;
  payment_proof_at?: string | null;
  payment_note?: string | null;
  shipped_at?: string | null;
  completed_at?: string | null;
  completed_by?: "customer" | "auto" | null;
  reviews?: Array<{ rating: number; comment?: string | null; created_at: string }> | null;
  confirmed_by_admin_id?: string | null;
  created_at: string;
  updated_at?: string;
  users?: {
    name: string;
    email: string;
    whatsapp: string;
  } | null;
  promos?: {
    code: string;
    title: string;
  } | null;
  shipping_methods?: {
    name: string;
    delivery_type: string;
  } | null;
  order_items?: OrderItemRecord[];
}
