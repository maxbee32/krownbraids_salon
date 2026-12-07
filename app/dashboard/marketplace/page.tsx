// app/dashboard/marketplace/page.tsx
"use client";

import { useHydrated } from "@/lib/useHydrated";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  ShoppingBagIcon,
  XMarkIcon,
  PlusIcon,
  MinusIcon,
  TrashIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PhotoIcon,
  ChevronDownIcon,
  TruckIcon,
  LockClosedIcon,
  ArrowRightIcon,
  SparklesIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

/* ------------------------------------------------------------------ */
/* Stripe                                                              */
/* ------------------------------------------------------------------ */

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stockQuantity: number;
  lowStockThreshold?: number;
  imageUrl: string;
  status: string;
  createdAt: string;
  estimatedDeliveryDays?: number | null;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  notes: string;
}

interface CheckoutSession {
  clientSecret: string;
  sessionId: string;
  orderId: number;
  orderNumber: string;
  total: number;
  currency: string;
}

interface AddressOption {
  line_1: string;
  line_2: string;
  post_town: string;
  postcode: string;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
  { value: "name-asc", label: "Name: A–Z" },
];

const ACCENT_COLORS = [
  "#D99A76",
  "#91A889",
  "#D4AE68",
  "#91A9AC",
  "#C98F91",
  "#A58C78",
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";

  if (
    url.startsWith("/api/uploads/") ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  ) {
    return url;
  }

  const suppliersIdx = url.indexOf("/images/suppliers/");

  if (suppliersIdx !== -1) {
    const rest = url.substring(
      suppliersIdx + "/images/suppliers/".length
    );

    const clean = rest.startsWith("products/")
      ? rest.slice("products/".length)
      : rest;

    return `/api/uploads/${clean}`;
  }

  const uploadsProductsIdx = url.indexOf("/uploads/products/");

  if (uploadsProductsIdx !== -1) {
    return `/api/uploads/${url.substring(
      uploadsProductsIdx + "/uploads/products/".length
    )}`;
  }

  if (url.startsWith("/uploads/")) return `/api${url}`;
  if (url.startsWith("uploads/")) return `/api/${url}`;

  const bareMatch = url.match(
    /^\/?([a-zA-Z0-9_-]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (bareMatch) {
    return `/api/uploads/${bareMatch[1]}/${bareMatch[2]}`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return url;
};

function deliveryLabel(days: number | null | undefined): string | null {
  if (days == null) return null;
  if (days <= 0) return "Ships same day";
  if (days === 1) return "Ships next day";
  return `Ships in ${days} days`;
}

/* ------------------------------------------------------------------ */
/* Shared styling                                                      */
/* ------------------------------------------------------------------ */

const inputClass =
  "w-full bg-white border border-[#EAE2D8] rounded-xl px-3.5 py-3 text-sm text-[#46382F] placeholder:text-[#B5A99E] focus:outline-none focus:border-[#C99B79] focus:ring-4 focus:ring-[#C99B79]/10 transition-all disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9E0D6] bg-white px-4 py-2.5 text-sm font-medium text-[#66564A] transition-all hover:bg-[#FAF5EF] hover:border-[#D8C5B3] disabled:opacity-50";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  // Checkout state
  const [shippingOpen, setShippingOpen] = useState(false);
  const [checkoutSession, setCheckoutSession] =
    useState<CheckoutSession | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [shipping, setShipping] = useState<ShippingAddress>({
    name: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "United Kingdom",
    notes: "",
  });

  /* ---------- Load products ---------- */

  useEffect(() => {
    const loadProducts = async () => {
      setProductsLoading(true);
      setProductsError(null);

      try {
        const res = await fetch("/api/auth/marketplace/products", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Failed to load products (${res.status})`);
        }

        const json = await res.json();
        const raw = Array.isArray(json) ? json : json.data || [];

        const mapped: Product[] = raw.map((p: Omit<Product, "price" | "compareAtPrice"> & { price: number | string; compareAtPrice?: number | string }) => ({
          id: p.id,
          name: p.name,
          description: p.description || "",
          category: p.category || "",
          price: Number(p.price) || 0,
          compareAtPrice: p.compareAtPrice
            ? Number(p.compareAtPrice)
            : undefined,
          stockQuantity: p.stockQuantity ?? 0,
          lowStockThreshold: p.lowStockThreshold,
          imageUrl: proxyImageUrl(p.imageUrl),
          status: p.status || "ACTIVE",
          createdAt: p.createdAt || "",
          estimatedDeliveryDays: p.estimatedDeliveryDays ?? null,
        }));

        setProducts(mapped);
      } catch (err) {
        console.error("Error loading products:", err);

        setProductsError(
          err instanceof Error
            ? err.message
            : "Failed to load products"
        );

        setProducts([]);
      } finally {
        setProductsLoading(false);
      }
    };

    loadProducts();
  }, []);

  /* ---------- Load categories ---------- */

  useEffect(() => {
    const loadCategories = async () => {
      setCategoriesLoading(true);
      setCategoriesError(null);

      try {
        const res = await fetch("/api/auth/cat", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Failed to load categories (${res.status})`);
        }

        const json = await res.json();

        const raw: Category[] = Array.isArray(json)
          ? json
          : json.data || [];

        const sorted = [...raw].sort(
          (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
        );

        setCategories(sorted);
      } catch (err) {
        console.error("Error loading categories:", err);

        setCategoriesError(
          err instanceof Error
            ? err.message
            : "Failed to load categories"
        );

        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, []);

  /* ---------- Persist cart ---------- */

  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => {
    const pending = window.requestAnimationFrame(() => {
      const saved = localStorage.getItem("salonCart");
      if (saved) {
        try {
          const contents: CartItem[] = JSON.parse(saved);
          if (Array.isArray(contents)) setCart(contents);
        } catch {
          // A malformed cart cannot be restored.
        }
      }
      setCartLoaded(true);
    });
    return () => window.cancelAnimationFrame(pending);
  }, []);

  useEffect(() => {
    if (cartLoaded) localStorage.setItem("salonCart", JSON.stringify(cart));
  }, [cart, cartLoaded]);

  /* ---------- Session event ---------- */

  useEffect(() => {
    const handler = () => {
      setSelectedProduct(null);
      setCartOpen(false);
      setShippingOpen(false);
      setCheckoutSession(null);
      setShowSuccess(null);
      setProductsError(null);
      setCategoriesError(null);
      setCheckoutError(null);
    };

    window.addEventListener("session-expiring", handler);

    return () =>
      window.removeEventListener("session-expiring", handler);
  }, []);

  /* ---------- Derived data ---------- */

  const filtered = useMemo(() => {
    let result = [...products];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();

      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
      );
    }

    if (selectedCategory !== "all") {
      result = result.filter(
        (p) =>
          p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    result = result.filter(
      (p) =>
        p.price >= priceRange[0] &&
        p.price <= priceRange[1]
    );

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-desc":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "newest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
        break;
    }

    return result;
  }, [
    products,
    searchTerm,
    selectedCategory,
    priceRange,
    sortBy,
  ]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const cartSubtotal = cart.reduce(
    (sum, item) =>
      sum + item.product.price * item.quantity,
    0
  );

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedCategory !== "all" ||
    priceRange[0] > 0 ||
    priceRange[1] < 500;

  /* ---------- Cart actions ---------- */

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id
      );

      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item
        );
      }

      return [...prev, { product, quantity }];
    });

    setCartPulseKey((k) => k + 1);

    setJustAdded(product.id);
    setTimeout(() => setJustAdded(null), 1200);

    setShowSuccess(`${product.name} added to cart`);
    setTimeout(() => setShowSuccess(null), 2000);
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? {
                ...item,
                quantity: Math.max(1, item.quantity + delta),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) =>
      prev.filter((item) => item.product.id !== productId)
    );
  };

  const clearCart = () => setCart([]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("all");
    setSortBy("newest");
    setPriceRange([0, 500]);
  };

  /* ---------- Checkout ---------- */

  const openShippingModal = () => {
    setCheckoutError(null);
    setShippingOpen(true);
  };

  const startCheckout = async () => {
    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("You are not signed in.");
      }

      const onboardingRes = await fetch(
        "/api/auth/business/salons/onboarding",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (!onboardingRes.ok) {
        throw new Error("Could not load your salon.");
      }

      const onboarding = await onboardingRes.json();
      const salonId = onboarding.salonId ?? onboarding.id;

      if (!salonId) {
        throw new Error("Salon not found.");
      }

      const res = await fetch(
        "/api/auth/marketplace/checkout",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            salonId,
            items: cart.map((c) => ({
              productId: c.product.id,
              quantity: c.quantity,
            })),
            shippingName: shipping.name,
            shippingPhone: shipping.phone,
            shippingAddress: shipping.address,
            shippingCity: shipping.city,
            shippingPostalCode: shipping.postalCode,
            shippingCountry: shipping.country,
            shippingNotes: shipping.notes || null,
          }),
        }
      );

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          json.error ||
            json.message ||
            "Checkout could not be started."
        );
      }

      if (!json.clientSecret) {
        throw new Error("No payment session returned.");
      }

      setShippingOpen(false);

      setCheckoutSession({
        clientSecret: json.clientSecret,
        sessionId: json.sessionId,
        orderId: json.orderId,
        orderNumber: json.orderNumber,
        total: Number(json.total),
        currency: json.currency ?? "GBP",
      });
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Checkout failed."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <>
      <div className="space-y-7 pb-12">

        {/* HERO */}

        <section className="relative overflow-hidden rounded-[28px] border border-[#E9DED1] bg-[#F7EFE6]">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#D9A98D]/20 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#A8B9A0]/20 blur-3xl" />

          <div className="relative flex flex-col gap-7 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D8C5B3] bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#94745E]">
                <SparklesIcon className="h-3.5 w-3.5" />
                Salon wholesale marketplace
              </div>

              <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-tight text-[#44352C] sm:text-4xl lg:text-[42px]">
                Everything your salon needs,
                <span className="block font-serif italic font-normal text-[#B47E5E]">
                  all in one place.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#806F62] sm:text-base">
                Discover professional hair products, salon tools
                and everyday essentials from verified UK suppliers.
                Shop trade prices and have everything delivered
                straight to your salon.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-[#806F62]">
                <span className="flex items-center gap-2">
                  <CheckCircleIcon className="h-4 w-4 text-[#82977A]" />
                  Verified suppliers
                </span>

                <span className="flex items-center gap-2">
                  <TruckIcon className="h-4 w-4 text-[#B68D68]" />
                  UK delivery
                </span>

                <span className="flex items-center gap-2">
                  <LockClosedIcon className="h-4 w-4 text-[#91A9AC]" />
                  Secure checkout
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <button
                key={cartPulseKey}
                onClick={() => setCartOpen(true)}
                className={`inline-flex items-center gap-3 rounded-2xl bg-[#49392F] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#49392F]/10 transition-all hover:-translate-y-0.5 hover:bg-[#604A3C] ${
                  cartPulseKey > 0
                    ? "animate-[pulse_0.4s_ease-in-out]"
                    : ""
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <ShoppingBagIcon className="h-5 w-5" />
                </span>

                <span className="text-left">
                  <span className="block">Your shopping cart</span>
                  <span className="mt-0.5 block text-xs font-normal text-white/60">
                    {cartCount} item{cartCount !== 1 ? "s" : ""} ·{" "}
                    {formatCurrency(cartSubtotal)}
                  </span>
                </span>

                <ArrowRightIcon className="ml-2 h-4 w-4 text-white/60" />
              </button>

              <p className="text-xs text-[#927F70]">
                Professional products for your business
              </p>
            </div>
          </div>
        </section>

        {/* ERROR FEEDBACK */}

        {(categoriesError || productsError) && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#E9D4B6] bg-[#FBF4E8] p-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0E1C8]">
              <ExclamationTriangleIcon className="h-5 w-5 text-[#A77D42]" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#76572E]">
                {productsError
                  ? "Couldn't load products"
                  : "Couldn't load categories"}
              </p>

              <p className="mt-0.5 text-xs text-[#927B5C]">
                {productsError
                  ? "Check your connection and try again."
                  : "Showing all products — categories are currently unavailable."}
              </p>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#94703D] transition-colors hover:bg-[#F0E1C8]"
            >
              Retry
            </button>
          </div>
        )}

        {/* SUCCESS FEEDBACK */}

        {showSuccess && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-3 rounded-2xl border border-[#C9D8C3] bg-[#F0F5ED] p-4"
          >
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#DCE8D6]">
              <CheckCircleIcon className="h-5 w-5 text-[#66845D]" />
            </div>

            <p className="text-sm font-medium text-[#536D4D]">
              {showSuccess}
            </p>
          </div>
        )}

        {/* SEARCH AND FILTERS */}

        <section className="sticky top-16 z-20 -mx-4 border-y border-[#EAE2D8] bg-[#FCFAF7]/95 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
          <div className="flex items-center gap-2.5">
            <div className="group relative min-w-0 flex-1">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B2A396] transition-colors group-focus-within:text-[#B47E5E]" />

              <input
                type="text"
                placeholder="Search products, brands or categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-[#E9E0D6] bg-white py-3 pl-11 pr-10 text-sm text-[#49392F] shadow-sm shadow-[#49392F]/[0.02] outline-none transition-all placeholder:text-[#B5A99E] focus:border-[#C99B79] focus:ring-4 focus:ring-[#C99B79]/10"
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#A99A8D] transition-colors hover:bg-[#F5EEE7] hover:text-[#725744]"
                  aria-label="Clear search"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="relative hidden sm:block">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-[46px] appearance-none rounded-xl border border-[#E9E0D6] bg-white py-2.5 pl-4 pr-10 text-sm text-[#66564A] outline-none transition-all focus:border-[#C99B79] cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99A8D]" />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`relative inline-flex h-[46px] flex-shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition-all ${
                showFilters || hasActiveFilters
                  ? "border-[#CDA98C] bg-[#F5EAE0] text-[#956D50]"
                  : "border-[#E9E0D6] bg-white text-[#76665A] hover:bg-[#FAF5EF]"
              }`}
              aria-label="Toggle filters"
              aria-expanded={showFilters}
            >
              <AdjustmentsHorizontalIcon className="h-4 w-4" />
              <span className="hidden md:inline">Filters</span>

              {hasActiveFilters && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#B47E5E]" />
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 border-t border-[#EAE2D8] pt-4">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A897B]">
                      Maximum price
                    </label>

                    <span className="text-sm font-semibold tabular-nums text-[#A47758]">
                      {formatCurrency(priceRange[1])}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="500"
                    step="5"
                    value={priceRange[1]}
                    onChange={(e) =>
                      setPriceRange([
                        priceRange[0],
                        parseInt(e.target.value),
                      ])
                    }
                    className="w-full cursor-pointer accent-[#B98968]"
                  />

                  <div className="mt-1 flex justify-between text-[10px] text-[#B0A397]">
                    <span>£0</span>
                    <span>£500+</span>
                  </div>
                </div>

                <div className="sm:hidden">
                  <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A897B]">
                    Sort products
                  </label>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className={inputClass}
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#A47758] transition-colors hover:bg-[#F5EAE0]"
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* CATEGORY CHIPS */}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A58D79]">
                Browse collection
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[#49392F]">
                Shop by category
              </h2>
            </div>

            {selectedCategory !== "all" && (
              <button
                onClick={() => setSelectedCategory("all")}
                className="text-xs font-semibold text-[#A47758] hover:text-[#79563E]"
              >
                View all
              </button>
            )}
          </div>

          <div className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-2">
            {categoriesLoading ? (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-10 w-28 flex-shrink-0 animate-pulse rounded-xl bg-[#F0EAE3]"
                />
              ))
            ) : (
              <>
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`flex-shrink-0 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    selectedCategory === "all"
                      ? "border-[#49392F] bg-[#49392F] text-white shadow-md shadow-[#49392F]/10"
                      : "border-[#E9E0D6] bg-white text-[#76665A] hover:border-[#D5BDA8] hover:bg-[#FAF5EF]"
                  }`}
                >
                  All products
                </button>

                {categories.map((cat, index) => {
                  const active = selectedCategory === cat.name;

                  const backgrounds = [
                    "bg-[#F8EDE5]",
                    "bg-[#EDF2E9]",
                    "bg-[#F6F0E2]",
                    "bg-[#EAF0F0]",
                  ];

                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.name)}
                      title={cat.description}
                      className={`flex-shrink-0 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                        active
                          ? "border-[#B98D6D] bg-[#F3E6DB] text-[#8D6549] shadow-sm"
                          : `border-[#E9E0D6] ${backgrounds[index % backgrounds.length]} text-[#756557] hover:border-[#D5BDA8]`
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </section>

        {/* RESULTS HEADER */}

        {!productsLoading && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE7DF] pb-3">
            <div>
              <p className="text-sm text-[#8E8074]">
                Showing{" "}
                <span className="font-semibold text-[#49392F]">
                  {filtered.length}
                </span>{" "}
                {filtered.length === 1 ? "product" : "products"}
                {selectedCategory !== "all" && (
                  <>
                    {" "}in{" "}
                    <span className="font-semibold text-[#A47758]">
                      {selectedCategory}
                    </span>
                  </>
                )}
              </p>
            </div>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A47758] transition-colors hover:text-[#79563E]"
              >
                <XMarkIcon className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* PRODUCT GRID */}

        {productsLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-[#EDE5DC] bg-white"
              >
                <div className="aspect-[4/4.2] animate-pulse bg-[#F1ECE6]" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-20 animate-pulse rounded bg-[#F0EAE3]" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-[#F0EAE3]" />
                  <div className="h-5 w-24 animate-pulse rounded bg-[#F0EAE3]" />
                  <div className="mt-4 h-10 animate-pulse rounded-xl bg-[#F0EAE3]" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-[28px] border border-[#EAE2D8] bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F7EFE6]">
              <ShoppingBagIcon className="h-9 w-9 text-[#B98968]" />
            </div>

            <h3 className="text-xl font-semibold text-[#49392F]">
              {hasActiveFilters
                ? "No products found"
                : "No products available yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#97887B]">
              {hasActiveFilters
                ? "We couldn't find products matching your current search and filters. Try changing your selection."
                : "Our marketplace is being updated. New professional products will appear here as they become available."}
            </p>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#49392F] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#604A3C]"
              >
                <ArrowPathIcon className="h-4 w-4" />
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={() => addToCart(product)}
                onView={() => setSelectedProduct(product)}
                justAdded={justAdded === product.id}
              />
            ))}
          </div>
        )}
      </div>

      {/* CART */}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        subtotal={cartSubtotal}
        onUpdateQuantity={updateQuantity}
        onRemove={removeFromCart}
        onClear={clearCart}
        onProceed={openShippingModal}
      />

      {/* PRODUCT DETAILS */}

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={(qty) => {
            addToCart(selectedProduct, qty);
            setSelectedProduct(null);
          }}
        />
      )}

      {/* SHIPPING */}

      {shippingOpen && (
        <ShippingModal
          shipping={shipping}
          onChange={setShipping}
          onSubmit={startCheckout}
          onClose={() => setShippingOpen(false)}
          loading={checkoutLoading}
          error={checkoutError}
          total={cartSubtotal}
        />
      )}

      {/* STRIPE CHECKOUT */}

      {checkoutSession && (
        <MarketplaceCheckoutModal
          session={checkoutSession}
          onClose={() => setCheckoutSession(null)}
          onComplete={() => {
            setCart([]);
            setCheckoutSession(null);
            setShowSuccess(
              "Order placed successfully. Check your email."
            );
            setTimeout(() => setShowSuccess(null), 6000);
          }}
        />
      )}
    </>
  );
}

/* ================================================================== */
/* PRODUCT CARD                                                        */
/* ================================================================== */

function ProductCard({
  product,
  onAdd,
  onView,
  justAdded,
}: {
  product: Product;
  onAdd: () => void;
  onView: () => void;
  justAdded?: boolean;
}) {
  const discount =
    product.compareAtPrice &&
    product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) /
            product.compareAtPrice) *
            100
        )
      : 0;

  const isLowStock =
    product.stockQuantity < 30 &&
    product.stockQuantity > 0;

  const isOutOfStock = product.stockQuantity <= 0;
  const delivery = deliveryLabel(product.estimatedDeliveryDays);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[22px] border bg-white transition-all duration-300 ${
        justAdded
          ? "border-[#9CB391] ring-2 ring-[#9CB391]/20 shadow-md"
          : "border-[#EAE2D8] hover:-translate-y-1 hover:border-[#D5BDA8] hover:shadow-xl hover:shadow-[#49392F]/[0.06]"
      }`}
    >
      {/* Image */}

      <button
        onClick={onView}
        className="relative aspect-[4/4.2] overflow-hidden bg-[#F2ECE5] text-left"
        aria-label={`View ${product.name}`}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F5EFE8]">
            <PhotoIcon className="h-16 w-16 text-[#C8B8A8]" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {discount > 0 && (
            <span className="rounded-lg bg-[#B87861] px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">
              SAVE {discount}%
            </span>
          )}

          {isOutOfStock && (
            <span className="rounded-lg bg-[#49392F]/90 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">
              SOLD OUT
            </span>
          )}
        </div>

        {isLowStock && !isOutOfStock && (
          <span className="absolute right-3 top-3 rounded-lg border border-[#E9D9B8] bg-[#FBF2E0] px-2.5 py-1 text-[10px] font-semibold text-[#9A7540]">
            {product.stockQuantity} left
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-center bg-gradient-to-t from-[#34251E]/50 to-transparent pb-4 pt-12 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="rounded-full border border-white/40 bg-white/90 px-4 py-2 text-xs font-semibold text-[#49392F] shadow-sm">
            Quick view
          </span>
        </div>
      </button>

      {/* Content */}

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          {product.category ? (
            <span className="truncate text-[10px] font-bold uppercase tracking-[0.15em] text-[#A47758]">
              {product.category}
            </span>
          ) : (
            <span />
          )}

          <span className="flex-shrink-0 text-[9px] font-semibold uppercase tracking-wider text-[#A99B8E]">
            Trade
          </span>
        </div>

        <button onClick={onView} className="text-left">
          <h3 className="line-clamp-2 min-h-[40px] text-[15px] font-semibold leading-5 text-[#49392F] transition-colors group-hover:text-[#A47758]">
            {product.name}
          </h3>
        </button>

        {product.description && (
          <p className="mt-1.5 line-clamp-2 min-h-[32px] text-xs leading-4 text-[#9A8B7F]">
            {product.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-bold tracking-tight text-[#49392F]">
            {formatCurrency(product.price)}
          </span>

          {product.compareAtPrice &&
            product.compareAtPrice > product.price && (
              <span className="text-xs text-[#B6A99D] line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
        </div>

        {delivery && (
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#8F887A]">
            <TruckIcon className="h-3.5 w-3.5 text-[#91A889]" />
            {delivery}
          </div>
        )}

        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#A99B8E]">
          <CheckCircleIcon className="h-3.5 w-3.5 text-[#91A889]" />
          Verified supplier
        </div>

        <div className="mt-auto pt-4">
          <button
            onClick={onAdd}
            disabled={isOutOfStock}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
              justAdded
                ? "border-[#9CB391] bg-[#EAF1E6] text-[#5E7955]"
                : "border-[#49392F] bg-[#49392F] text-white hover:border-[#604A3C] hover:bg-[#604A3C]"
            }`}
          >
            {justAdded ? (
              <>
                <CheckCircleIcon className="h-4 w-4" />
                Added to cart
              </>
            ) : (
              <>
                <PlusIcon className="h-4 w-4" />
                {isOutOfStock ? "Out of stock" : "Add to cart"}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ================================================================== */
/* CART DRAWER                                                         */
/* ================================================================== */

function CartDrawer({
  open,
  onClose,
  cart,
  subtotal,
  onUpdateQuantity,
  onRemove,
  onClear,
  onProceed,
}: {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  subtotal: number;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onProceed: () => void;
}) {
  const mounted = useHydrated();


  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () =>
      window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!mounted || !open) return null;

  const itemCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return createPortal(
    <div className="fixed inset-0 z-[200] flex justify-end md:pl-72">
      <button
        className="absolute inset-0 bg-[#34251E]/45 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close cart overlay"
      />

      <aside className="relative flex h-full w-full max-w-md flex-col border-l border-[#EAE2D8] bg-[#FCFAF7] shadow-2xl">
        {/* Header */}

        <div className="flex items-center justify-between border-b border-[#EAE2D8] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2E7DC] text-[#A47758]">
              <ShoppingBagIcon className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#49392F]">
                Your cart
              </h2>

              <p className="mt-0.5 text-xs text-[#A29487]">
                {itemCount} item{itemCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2.5 text-[#998A7D] transition-colors hover:bg-[#F1EAE2] hover:text-[#49392F]"
            aria-label="Close cart"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}

        <div className="custom-scrollbar flex-1 overflow-y-auto p-5 sm:p-6">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center pb-10 text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#F2E7DC]">
                <ShoppingBagIcon className="h-8 w-8 text-[#B98968]" />
              </div>

              <h3 className="text-base font-semibold text-[#49392F]">
                Your cart is empty
              </h3>

              <p className="mt-2 max-w-[230px] text-sm leading-6 text-[#9A8B7F]">
                Explore the marketplace and add professional
                products for your salon.
              </p>

              <button
                onClick={onClose}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#49392F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#604A3C]"
              >
                Browse products
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-3 rounded-2xl border border-[#EAE2D8] bg-white p-3 transition-colors hover:border-[#D9C8B8]"
                >
                  <div className="h-[82px] w-[76px] flex-shrink-0 overflow-hidden rounded-xl bg-[#F1ECE6]">
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <PhotoIcon className="h-7 w-7 text-[#C8B8A8]" />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="truncate text-sm font-semibold text-[#49392F]">
                        {item.product.name}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#A29487]">
                        {item.product.category || "Salon product"}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center overflow-hidden rounded-lg border border-[#EAE2D8] bg-[#FAF7F3]">
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.product.id, -1)
                          }
                          className="p-2 text-[#8E7C6E] transition-colors hover:bg-[#F0E7DE]"
                          aria-label={`Decrease quantity of ${item.product.name}`}
                        >
                          <MinusIcon className="h-3.5 w-3.5" />
                        </button>

                        <span className="min-w-[28px] px-1 text-center text-xs font-semibold tabular-nums text-[#49392F]">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            onUpdateQuantity(item.product.id, 1)
                          }
                          className="p-2 text-[#8E7C6E] transition-colors hover:bg-[#F0E7DE]"
                          aria-label={`Increase quantity of ${item.product.name}`}
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold tabular-nums text-[#49392F]">
                          {formatCurrency(
                            item.product.price * item.quantity
                          )}
                        </span>

                        <button
                          onClick={() => onRemove(item.product.id)}
                          className="rounded-lg p-1.5 text-[#B4A69A] transition-colors hover:bg-[#F9E9E6] hover:text-[#B66E61]"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {cart.length > 1 && (
                <button
                  onClick={onClear}
                  className="w-full rounded-xl py-3 text-xs font-semibold text-[#A47758] transition-colors hover:bg-[#F5EAE0] hover:text-[#79563E]"
                >
                  Clear all items
                </button>
              )}
            </div>
          )}
        </div>

        {/* Summary */}

        {cart.length > 0 && (
          <div className="border-t border-[#EAE2D8] bg-white p-5 sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#8E8074]">Subtotal</span>
                <span className="font-semibold tabular-nums text-[#49392F]">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#8E8074]">VAT</span>
                <span className="text-xs text-[#A29487]">
                  Included
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#8E8074]">Delivery</span>
                <span className="text-xs text-[#A29487]">
                  Calculated at checkout
                </span>
              </div>
            </div>

            <div className="my-4 border-t border-dashed border-[#E7DED4]" />

            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#49392F]">
                Total
              </span>

              <span className="text-2xl font-bold tracking-tight tabular-nums text-[#49392F]">
                {formatCurrency(subtotal)}
              </span>
            </div>

            <button
              onClick={onProceed}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#49392F] py-4 text-sm font-semibold text-white transition-all hover:bg-[#604A3C] hover:shadow-lg hover:shadow-[#49392F]/10"
            >
              Proceed to checkout
              <ArrowRightIcon className="h-4 w-4" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-[#A29487]">
              <LockClosedIcon className="h-3.5 w-3.5" />
              Secure checkout · UK delivery
            </div>
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}

/* ================================================================== */
/* PRODUCT DETAIL MODAL                                                */
/* ================================================================== */

function ProductModal({
  product,
  onClose,
  onAdd,
}: {
  product: Product;
  onClose: () => void;
  onAdd: (qty: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const mounted = useHydrated();


  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    return () =>
      window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const discount =
    product.compareAtPrice &&
    product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) /
            product.compareAtPrice) *
            100
        )
      : 0;

  const isOutOfStock = product.stockQuantity <= 0;
  const delivery = deliveryLabel(product.estimatedDeliveryDays);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center overflow-y-auto bg-[#34251E]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4 md:pl-72">
      <div className="relative my-0 w-full max-w-4xl overflow-hidden rounded-t-[28px] border border-[#EAE2D8] bg-[#FCFAF7] shadow-2xl sm:my-8 sm:rounded-[28px]">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-xl border border-[#EAE2D8] bg-white/90 p-2.5 text-[#76665A] shadow-sm backdrop-blur transition-colors hover:bg-[#F5EEE7]"
          aria-label="Close product details"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image */}

          <div className="relative aspect-square bg-[#F1ECE6] md:aspect-auto md:min-h-[540px]">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[300px] items-center justify-center">
                <PhotoIcon className="h-24 w-24 text-[#C8B8A8]" />
              </div>
            )}

            {discount > 0 && (
              <span className="absolute left-5 top-5 rounded-lg bg-[#B87861] px-3 py-1.5 text-xs font-bold text-white">
                SAVE {discount}%
              </span>
            )}
          </div>

          {/* Details */}

          <div className="flex flex-col p-6 sm:p-8 lg:p-10">
            {product.category && (
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.17em] text-[#A47758]">
                {product.category}
              </p>
            )}

            <h2 className="max-w-md text-2xl font-semibold leading-tight tracking-tight text-[#49392F] sm:text-3xl">
              {product.name}
            </h2>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold tracking-tight text-[#49392F]">
                {formatCurrency(product.price)}
              </span>

              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <span className="text-base text-[#B6A99D] line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                )}
            </div>

            <div className="my-6 border-t border-[#EAE2D8]" />

            {product.description ? (
              <p className="text-sm leading-7 text-[#837469]">
                {product.description}
              </p>
            ) : (
              <p className="text-sm leading-7 text-[#A29487]">
                Professional product for your salon.
              </p>
            )}

            {delivery && (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#DDE6D8] bg-[#F0F5ED] p-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E0EBD9]">
                  <TruckIcon className="h-4 w-4 text-[#718B67]" />
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#536D4D]">
                    Delivery estimate
                  </p>
                  <p className="mt-0.5 text-xs text-[#7F9276]">
                    {delivery}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  isOutOfStock
                    ? "border-[#E8CBC6] bg-[#FAEEEB] text-[#A85F55]"
                    : product.stockQuantity < 30
                    ? "border-[#E9D9B8] bg-[#FBF2E0] text-[#9A7540]"
                    : "border-[#D5E2D0] bg-[#F0F5ED] text-[#66845D]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isOutOfStock
                      ? "bg-[#B66E61]"
                      : product.stockQuantity < 30
                      ? "bg-[#C69B54]"
                      : "bg-[#829B75]"
                  }`}
                />

                {isOutOfStock
                  ? "Out of stock"
                  : `${product.stockQuantity} in stock`}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#A29487]">
              <CheckCircleIcon className="h-4 w-4 text-[#91A889]" />
              Trade price from a verified supplier
            </div>

            {/* Actions */}

            <div className="mt-auto flex flex-col gap-3 pt-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9A897B]">
                  Quantity
                </span>

                <div className="flex items-center overflow-hidden rounded-xl border border-[#E6DCD1] bg-white">
                  <button
                    onClick={() =>
                      setQuantity(Math.max(1, quantity - 1))
                    }
                    disabled={isOutOfStock}
                    className="p-3 text-[#76665A] transition-colors hover:bg-[#F5EEE7] disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <MinusIcon className="h-4 w-4" />
                  </button>

                  <span className="min-w-[42px] text-center text-sm font-semibold tabular-nums text-[#49392F]">
                    {quantity}
                  </span>

                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={isOutOfStock}
                    className="p-3 text-[#76665A] transition-colors hover:bg-[#F5EEE7] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                onClick={() => onAdd(quantity)}
                disabled={isOutOfStock}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#49392F] py-4 text-sm font-semibold text-white transition-all hover:bg-[#604A3C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBagIcon className="h-4 w-4" />
                {isOutOfStock
                  ? "Out of stock"
                  : `Add ${quantity} to cart · ${formatCurrency(
                      product.price * quantity
                    )}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ================================================================== */
/* SHIPPING MODAL                                                      */
/* ================================================================== */

function ShippingModal({
  shipping,
  onChange,
  onSubmit,
  onClose,
  loading,
  error,
  total,
}: {
  shipping: ShippingAddress;
  onChange: (s: ShippingAddress) => void;
  onSubmit: () => void;
  onClose: () => void;
  loading: boolean;
  error: string | null;
  total: number;
}) {
  const mounted = useHydrated();


  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (loading) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () =>
      window.removeEventListener("keydown", onKey);
  }, [loading, onClose]);

  if (!mounted) return null;

  const update = (
    key: keyof ShippingAddress,
    value: string
  ) => {
    onChange({ ...shipping, [key]: value });
  };

  const canSubmit = Boolean(
    shipping.name.trim() &&
      shipping.phone.trim() &&
      shipping.address.trim() &&
      shipping.city.trim() &&
      shipping.postalCode.trim() &&
      shipping.country.trim()
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center overflow-y-auto bg-[#34251E]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4 md:pl-72"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shipping-modal-title"
    >
      <div className="flex max-h-[100dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border border-[#EAE2D8] bg-[#FCFAF7] shadow-2xl sm:my-8 sm:max-h-[calc(100dvh-2rem)] sm:rounded-[28px]">
        {/* Header */}

        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-[#EAE2D8] px-5 py-4 sm:px-6">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A47758]">
              Delivery details
            </p>

            <h2
              id="shipping-modal-title"
              className="text-base font-semibold text-[#49392F]"
            >
              Where should we deliver?
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2.5 text-[#998A7D] transition-colors hover:bg-[#F1EAE2] hover:text-[#49392F] disabled:opacity-40"
            aria-label="Close shipping details"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}

        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          <div className="rounded-xl border border-[#E9E0D6] bg-[#F8F3ED] p-3.5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white text-[#A47758]">
                <TruckIcon className="h-4 w-4" />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#665346]">
                  Delivery address
                </p>
                <p className="mt-1 text-xs leading-5 text-[#968577]">
                  Enter the address where your salon order should
                  be delivered.
                </p>
              </div>
            </div>
          </div>

          <Field
            label="Full name"
            value={shipping.name}
            onChange={(v) => update("name", v)}
            placeholder="e.g. Jane Doe"
            disabled={loading}
            autoComplete="name"
          />

          <Field
            label="Phone number"
            value={shipping.phone}
            onChange={(v) => update("phone", v)}
            placeholder="e.g. +44 7700 900000"
            disabled={loading}
            type="tel"
            autoComplete="tel"
          />

          <PostcodeLookup
            postalCode={shipping.postalCode}
            disabled={loading}
            onApply={(patch) => {
              if (patch.address) {
                onChange({
                  ...shipping,
                  address: patch.address,
                  city: patch.city,
                  postalCode: patch.postalCode,
                });
              } else {
                onChange({
                  ...shipping,
                  postalCode: patch.postalCode,
                });
              }
            }}
          />

          <Field
            label="Address"
            value={shipping.address}
            onChange={(v) => update("address", v)}
            placeholder="e.g. 1 Market Street"
            disabled={loading}
            autoComplete="street-address"
          />

          <Field
            label="City"
            value={shipping.city}
            onChange={(v) => update("city", v)}
            placeholder="e.g. London"
            disabled={loading}
            autoComplete="address-level2"
          />

          <Field
            label="Country"
            value={shipping.country}
            onChange={(v) => update("country", v)}
            placeholder="e.g. United Kingdom"
            disabled={loading}
            autoComplete="country-name"
          />

          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A897B]">
              Delivery notes
              <span className="ml-1 font-medium normal-case tracking-normal text-[#B5A99E]">
                (optional)
              </span>
            </label>

            <textarea
              value={shipping.notes}
              onChange={(e) =>
                update("notes", e.target.value)
              }
              placeholder="Any special delivery instructions?"
              disabled={loading}
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-[#E8CBC6] bg-[#FAEEEB] p-3.5">
              <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#B66E61]" />

              <p className="break-words text-xs leading-5 text-[#A85F55]">
                {error}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}

        <div className="flex flex-shrink-0 items-center gap-3 border-t border-[#EAE2D8] bg-white px-5 py-4 sm:px-6">
          <button
            onClick={onClose}
            disabled={loading}
            className={secondaryButtonClass}
          >
            Back
          </button>

          <button
            onClick={onSubmit}
            disabled={!canSubmit || loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#49392F] px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-[#604A3C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                Preparing checkout...
              </>
            ) : (
              <>
                Continue · {formatCurrency(total)}
                <ArrowRightIcon className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ================================================================== */
/* POSTCODE LOOKUP                                                     */
/* ================================================================== */

function PostcodeLookup({
  postalCode,
  onApply,
  disabled,
}: {
  postalCode: string;
  onApply: (patch: {
    address: string;
    city: string;
    postalCode: string;
  }) => void;
  disabled?: boolean;
}) {
  const [addresses, setAddresses] = useState<AddressOption[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const lookup = async () => {
    const cleaned = postalCode.trim().replace(/\s+/g, "");

    if (!cleaned) {
      setLookupError("Enter a postcode first.");
      return;
    }

    const apiKey =
      process.env.NEXT_PUBLIC_IDEAL_POSTCODES_API_KEY;

    if (!apiKey) {
      setLookupError(
        "Address lookup is not configured — please enter manually."
      );
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setAddresses([]);

    try {
      const res = await fetch(
        `https://api.ideal-postcodes.co.uk/v1/postcodes/${encodeURIComponent(
          cleaned
        )}?api_key=${apiKey}`
      );

      if (!res.ok) {
        setLookupError(
          "Could not find addresses for that postcode."
        );
        return;
      }

      const json = await res.json();
      const results = json?.result ?? [];

      if (!results.length) {
        setLookupError(
          "No addresses found for that postcode."
        );
        return;
      }

      const options: AddressOption[] = results.map(
        (r: Partial<AddressOption>) => ({
          line_1: r.line_1 || "",
          line_2: r.line_2 || "",
          post_town: r.post_town || "",
          postcode: r.postcode || "",
        })
      );

      setAddresses(options);

      if (options.length === 1) {
        applyAddress(options[0]);
      }
    } catch (err) {
      console.error("Postcode lookup failed:", err);

      setLookupError(
        "Address lookup failed. Please try again."
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const applyAddress = (addr: AddressOption) => {
    onApply({
      address: [addr.line_1, addr.line_2]
        .filter(Boolean)
        .join(", "),
      city: addr.post_town,
      postalCode: addr.postcode,
    });

    setAddresses([]);
    setLookupError(null);
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A897B]">
          Postcode
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={postalCode}
            onChange={(e) => {
              onApply({
                address: "",
                city: "",
                postalCode: e.target.value,
              });

              setLookupError(null);
              setAddresses([]);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                lookup();
              }
            }}
            placeholder="e.g. AB1 2CD"
            disabled={disabled || lookupLoading}
            autoComplete="postal-code"
            className={`${inputClass} min-h-[46px]`}
          />

          <button
            type="button"
            onClick={lookup}
            disabled={disabled || lookupLoading}
            className="flex flex-shrink-0 items-center gap-2 rounded-xl border border-[#DCC9B7] bg-[#F5EAE0] px-3.5 text-xs font-semibold text-[#90694D] transition-colors hover:bg-[#EEDDD0] disabled:opacity-50"
          >
            {lookupLoading ? (
              <ArrowPathIcon className="h-4 w-4 animate-spin" />
            ) : (
              <MagnifyingGlassIcon className="h-4 w-4" />
            )}

            <span className="hidden sm:inline">
              {lookupLoading ? "Searching..." : "Find address"}
            </span>
          </button>
        </div>

        {lookupError && (
          <p className="mt-2 text-xs leading-5 text-[#B66E61]">
            {lookupError}
          </p>
        )}
      </div>

      {addresses.length > 0 && (
        <div className="rounded-xl border border-[#EAE2D8] bg-white p-3">
          <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A897B]">
            Select address ({addresses.length} found)
          </label>

          <select
            onChange={(e) => {
              const idx = parseInt(e.target.value, 10);

              if (!isNaN(idx)) {
                applyAddress(addresses[idx]);
              }
            }}
            defaultValue=""
            className={inputClass}
          >
            <option value="" disabled>
              Choose an address...
            </option>

            {addresses.map((a, i) => (
              <option key={i} value={i}>
                {[a.line_1, a.line_2, a.post_town]
                  .filter(Boolean)
                  .join(", ")}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* REUSABLE FIELD                                                      */
/* ================================================================== */

function Field({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: "text" | "tel" | "email";
  autoComplete?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A897B]">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete={autoComplete}
        className={`${inputClass} min-h-[46px]`}
      />
    </div>
  );
}

/* ================================================================== */
/* STRIPE CHECKOUT MODAL                                               */
/* ================================================================== */


function MarketplaceCheckoutModal({
  session,
  onClose,
  onComplete,
}: {
  session: CheckoutSession;
  onClose: () => void;
  onComplete: () => void;
}) {
  const mounted = useHydrated();
  const [paid, setPaid] = useState(false);
  const [finalising, setFinalising] = useState(false);
  const [verificationError, setVerificationError] =
    useState<string | null>(null);

  const [completed, setCompleted] = useState(false);


  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (paid || finalising) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () =>
      window.removeEventListener("keydown", onKey);
  }, [paid, finalising, onClose]);

  const pollForActivation = async () => {
    if (finalising || completed) return;

    setFinalising(true);
    setVerificationError(null);

    try {
      for (let i = 0; i < 30; i++) {
        try {
          const response = await fetch(
            `/api/auth/stripe/verify/${encodeURIComponent(
              session.sessionId
            )}`,
            {
              method: "GET",
              cache: "no-store",
            }
          );

          const data = await response.json().catch(() => ({}));

          if (response.ok) {
            const isMarketplaceOrder =
              data.userType === "SALON_MARKETPLACE";

            const isPaid =
              data.orderStatus === "PAID" ||
              (isMarketplaceOrder && data.status === "PAID");

            if (isPaid) {
              setCompleted(true);
              onComplete();
              return;
            }

            if (
              data.stripeStatus &&
              data.stripeStatus !== "paid" &&
              data.stripeStatus !== "no_payment_required"
            ) {
              throw new Error(
                "Stripe has not confirmed your payment yet."
              );
            }
          }
        } catch (error) {
          console.error("Marketplace verification attempt failed:", error);
        }

        await new Promise((resolve) =>
          setTimeout(resolve, 1000)
        );
      }

      setVerificationError(
        "Your payment may have been received, but we could not confirm your order yet. Please check your orders before attempting another payment."
      );
    } finally {
      setFinalising(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[300] flex items-end justify-center overflow-y-auto bg-[#34251E]/65 p-0 backdrop-blur-md sm:items-center sm:p-4 md:pl-72"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="flex max-h-[100dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] border border-[#EAE2D8] bg-[#FCFAF7] shadow-2xl sm:my-8 sm:max-h-[calc(100dvh-2rem)] sm:rounded-[28px]">

        <div className="flex flex-shrink-0 items-start justify-between gap-4 border-b border-[#EAE2D8] bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A47758]">
              Order {session.orderNumber}
            </p>

            <h2
              id="checkout-modal-title"
              className="truncate text-base font-semibold text-[#49392F]"
            >
              Complete your payment
            </h2>

            <p className="mt-1 text-sm font-bold text-[#A47758]">
              {formatCurrency(session.total)}
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={finalising || completed}
            className="rounded-xl p-2.5 text-[#998A7D] transition-colors hover:bg-[#F1EAE2] hover:text-[#49392F] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Close checkout"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="custom-scrollbar relative flex-1 overflow-y-auto bg-white p-4 sm:p-5">

          <EmbeddedCheckoutProvider
            key={session.clientSecret}
            stripe={stripePromise}
            options={{
              clientSecret: session.clientSecret,
              onComplete: async () => {
                setPaid(true);
                await pollForActivation();
              },
            }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>

          {finalising && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#FCFAF7]/95 backdrop-blur-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF1E6]">
                <ArrowPathIcon className="h-8 w-8 animate-spin text-[#718B67]" />
              </div>

              <p className="text-base font-semibold text-[#49392F]">
                Confirming your payment
              </p>

              <p className="text-xs text-[#968577]">
                Please wait while we finalise your order.
              </p>
            </div>
          )}

          {verificationError && (
            <div className="mt-4 rounded-xl border border-[#E9D4B6] bg-[#FBF4E8] p-4">
              <div className="flex items-start gap-3">
                <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#A77D42]" />

                <div>
                  <p className="text-sm font-semibold text-[#76572E]">
                    Payment confirmation pending
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#927B5C]">
                    {verificationError}
                  </p>

                  <button
                    onClick={pollForActivation}
                    disabled={finalising}
                    className="mt-3 rounded-lg bg-[#49392F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#604A3C] disabled:opacity-50"
                  >
                    Check payment again
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        <div className="flex flex-shrink-0 items-center gap-3 border-t border-[#EAE2D8] bg-[#F8F3ED] px-5 py-4 sm:px-6">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white text-[#91A889]">
            <LockClosedIcon className="h-4 w-4" />
          </div>

          <div>
            <p className="text-xs font-semibold text-[#665346]">
              Secure payment
            </p>

            <p className="mt-0.5 text-[10px] leading-4 text-[#A29487]">
              Your order is confirmed once payment verification succeeds.
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
