"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { supabase, profileFromSession } from "@/lib/supabase";
import {
  Category,
  Product,
  Promo,
  ShippingMethod,
  OrderRecord,
  CartItem,
  UserProfile,
  ActiveViewType,
} from "@/lib/types";
import {
  DEFAULT_CATEGORIES,
  SHOWCASE_PRODUCTS,
} from "@/lib/showcaseArtwork";
import AuthModal from "@/components/AuthModal";
import CustomizeModal from "@/components/CustomizeModal";
import CartCheckoutModal from "@/components/CartCheckoutModal";

interface StoreContextValue {
  categories: Category[];
  products: Product[];
  catalogSource: Product[];
  promos: Promo[];
  shippingMethods: ShippingMethod[];
  orders: OrderRecord[];
  isLoading: boolean;
  fetchAllData: () => Promise<void>;

  currentUser: UserProfile | null;
  activeView: ActiveViewType;
  setActiveView: (view: ActiveViewType) => void;
  authModalMode: "login" | "signup" | null;
  setAuthModalMode: (mode: "login" | "signup" | null) => void;
  handleAuthSuccess: (user: UserProfile) => void;
  handleLogout: () => Promise<void>;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  likedIds: number[];
  likedProducts: Product[];
  toggleLike: (id: number) => void;

  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  handleAddToCart: (item: CartItem) => void;
  handleRequireAuthForCart: (pendingItem: CartItem) => void;
  handleRemoveCartItem: (id: string) => void;
  handleClearCart: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>([]);
  const [promos, setPromos] = useState<Promo[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeView, setActiveView] = useState<ActiveViewType>("store");
  const [authModalMode, setAuthModalMode] = useState<"login" | "signup" | null>(
    null
  );
  const [pendingCartItem, setPendingCartItem] = useState<CartItem | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.removeItem("invitas-demo-user"); // sisa login demo versi lama

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // setTimeout: Supabase melarang query langsung di dalam callback ini
      setTimeout(async () => {
        if (!session) {
          setCurrentUser(null);
          setOrders([]);
          setActiveView("store");
          return;
        }
        const profile = await profileFromSession(session.user);
        setCurrentUser(profile);
        if (event === "INITIAL_SESSION" && profile.role === "admin") {
          setActiveView("admin_dashboard");
        }
      }, 0);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);

    if (pendingCartItem) {
      if (user.role !== "admin") {
        setCart((prev) => [...prev, pendingCartItem]);
        setSelectedProduct(null);
        setIsCartOpen(true);
      }
      setPendingCartItem(null);
      return;
    }

    if (user.role === "admin") {
      setActiveView("admin_dashboard");
    } else {
      setActiveView("buyer_dashboard");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setOrders([]);
    setPendingCartItem(null);
    setActiveView("store");
  };

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    const [catRes, prodRes, promoRes, shipRes, orderRes] = await Promise.all([
      supabase.from("categories").select("*").order("id", { ascending: true }),
      supabase.from("products").select("*").order("id", { ascending: true }),
      supabase.from("promos").select("*").order("id", { ascending: false }),
      supabase
        .from("shipping_methods")
        .select("*")
        .order("id", { ascending: true }),
      (async () => {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return { data: [] };
        // Pesanan "dikirim" lebih dari 14 hari otomatis jadi selesai (gagal diam-diam bila SQL 7 belum dijalankan)
        await supabase.rpc("auto_complete_orders");
        return supabase
          .from("orders")
          .select(
            "*, users!orders_user_id_fkey(name, email, whatsapp), promos(code, title), shipping_methods(name, delivery_type), order_items(*, products(title), order_recipient_names(recipient_name, source_type)), reviews(rating, comment, created_at)"
          )
          .order("created_at", { ascending: false });
      })(),
    ]);

    if (catRes.data && catRes.data.length > 0) setCategories(catRes.data);
    if (prodRes.data) setProducts(prodRes.data);
    if (promoRes.data) setPromos(promoRes.data);
    if (shipRes.data && shipRes.data.length > 0) {
      setShippingMethods(shipRes.data);
    }
    if (orderRes.data) {
      setOrders(orderRes.data as unknown as OrderRecord[]);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData, currentUser?.id]);

  const dbActiveProducts = products.filter((p) => p.is_active);
  const catalogSource =
    dbActiveProducts.length > 0 ? dbActiveProducts : SHOWCASE_PRODUCTS;

  const likedProducts = catalogSource.filter((p) =>
    likedIds.includes(Number(p.id))
  );

  const toggleLike = (id: number) => {
    const numId = Number(id);
    setLikedIds((prev) =>
      prev.includes(numId)
        ? prev.filter((item) => item !== numId)
        : [...prev, numId]
    );
  };

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
  };

  const handleRequireAuthForCart = (pendingItem: CartItem) => {
    setPendingCartItem(pendingItem);
    setSelectedProduct(null);
    setAuthModalMode("signup");
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        catalogSource,
        promos,
        shippingMethods,
        orders,
        isLoading,
        fetchAllData,
        currentUser,
        activeView,
        setActiveView,
        authModalMode,
        setAuthModalMode,
        handleAuthSuccess,
        handleLogout,
        searchQuery,
        setSearchQuery,
        likedIds,
        likedProducts,
        toggleLike,
        selectedProduct,
        setSelectedProduct,
        cart,
        isCartOpen,
        setIsCartOpen,
        handleAddToCart,
        handleRequireAuthForCart,
        handleRemoveCartItem,
        handleClearCart,
      }}
    >
      {children}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => {
            setAuthModalMode(null);
            setPendingCartItem(null);
          }}
          onSuccess={handleAuthSuccess}
        />
      )}

      {selectedProduct && (
        <CustomizeModal
          product={selectedProduct}
          currentUser={currentUser}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onRequireAuthForCart={handleRequireAuthForCart}
        />
      )}

      {isCartOpen && (
        <CartCheckoutModal
          items={cart}
          promos={promos}
          shippingMethods={shippingMethods}
          currentUser={currentUser}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onOrderSuccess={fetchAllData}
          onClose={() => setIsCartOpen(false)}
        />
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
