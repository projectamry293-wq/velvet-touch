
import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { useSearch } from "../context/SearchContext";

const WHATSAPP_NUMBER = "94774255676";
const STORE_NAME = "VELVET TOUCH";

const formatPrice = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;

function loadSaved(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable
  }
}

export default function Home() {
  const navigate = useNavigate();
  const { search, setSearch } = useSearch();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [cart, setCart] = useState(() => loadSaved("store-cart", []));
  const [wishlist, setWishlist] = useState(() =>
    loadSaved("store-wishlist", [])
  );

  const [category, setCategory] = useState("All");
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");

  // LOAD PRODUCTS FROM FIRESTORE
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const data = snapshot.docs
          .map((item) => {
            const d = item.data();

            return {
              id: item.id,
              name: d.name || "Unnamed product",
              price: Number(d.price || 0),
              category: d.category || "Other",
              image: d.imageUrl || "",
              description: d.description || "",
              available: d.available !== false,
            };
          })
          .filter((p) => p.price > 0 && p.available);

        setProducts(data);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Product loading error:", err);
        setError("We couldn't load the products. Please try again.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // LOAD CATEGORIES FROM FIRESTORE
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const data = snapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter(
            (item) =>
              item.active !== false &&
              item.name &&
              item.imageUrl
          );

        setCategories(data);
        setCategoriesLoading(false);
        setCategoryError("");
      },
      (err) => {
        console.error("Category loading error:", err);
        setCategoryError("We couldn't load categories.");
        setCategoriesLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // SAVE CART AND WISHLIST
  useEffect(() => save("store-cart", cart), [cart]);
  useEffect(() => save("store-wishlist", wishlist), [wishlist]);

  // CART DRAWER SCROLL CONTROL
  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";

    const onKey = (e) => {
      if (e.key === "Escape") setCartOpen(false);
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  // TOAST AUTO CLOSE
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const cartCount = cart.reduce(
    (n, item) => n + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (n, item) => n + item.price * item.quantity,
    0
  );

  // PRODUCT FILTER
  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    return products.filter((p) => {
      const matchesCategory =
        category === "All" || p.category === category;

      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      const matchesWishlist =
        !onlyWishlist || wishlist.includes(p.id);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesWishlist
      );
    }).slice(0, 8);
  }, [products, category, search, onlyWishlist, wishlist]);

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function openProduct(product) {
    navigate(`/product/${product.id}`);
  }

  function addToCart(product) {
    setCart((prev) => {
      const found = prev.find(
        (item) => item.id === product.id
      );

      if (found) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });

    setToast(`${product.name} added to your bag`);
  }

  function updateQuantity(id, amount) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleWishlist(id) {
    setWishlist((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id]
    );
  }

  function chooseCategory(name) {
    setCategory(name);
    setOnlyWishlist(false);
    setSearch("");
    scrollTo("collection");
  }

  function openCustomEnquiry(selectedCategory = "") {
    const message = selectedCategory
      ? `Hello ${STORE_NAME}! I would like to make a custom enquiry about ${selectedCategory}. Please share more details.`
      : `Hello ${STORE_NAME}! I would like to make a custom beauty product enquiry. Please help me.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function checkoutOnWhatsApp() {
    if (cart.length === 0) return;

    const lines = cart
      .map(
        (item) =>
          `${item.name} x ${item.quantity} - ${formatPrice(
            item.price * item.quantity
          )}`
      )
      .join("\n");

    const message =
      `Hello ${STORE_NAME}! I would like to place an order.\n\n${lines}\n\nTotal: ${formatPrice(cartTotal)}\n\nPlease confirm my order.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <main className="store text-[#641321]">

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .store {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
          background: #FFFCFB;
          color: #641321;
          -webkit-font-smoothing: antialiased;
        }

        .store button,
        .store select,
        .store input {
          font-family: inherit;
        }

        .store :focus-visible {
          outline: 2px solid #147A5A;
          outline-offset: 3px;
        }

        .store .eyebrow {
          letter-spacing: .22em;
          text-transform: uppercase;
          font-size: 10px;
          font-weight: 800;
          color: #147A5A;
        }

        .store .premium-shadow {
          box-shadow: 0 18px 55px rgba(44,35,22,.09);
        }

        .store .img-zoom {
          transition: transform .5s ease;
        }

        .store .card:hover .img-zoom {
          transform: scale(1.04);
        }

        .store .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .store .no-scrollbar {
          scrollbar-width: none;
        }

        @keyframes drawerIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .store .drawer {
          animation: drawerIn .3s ease both;
        }

        .store .fade {
          animation: fadeIn .2s ease both;
        }

        @media (prefers-reduced-motion: reduce) {
          .store * {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      {/* ANNOUNCEMENT */}
      <div className="bg-[#641321] px-4 py-2 text-center text-xs tracking-wide text-white/90">
        A LITTLE LUXURY, DELIVERED TO YOUR DOOR · ISLANDWIDE DELIVERY
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E8D9D9] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-8">

          <button
            onClick={() => scrollTo("top")}
            className="text-lg font-extrabold tracking-[.12em]"
          >
            VELVET TOUCH
          </button>

          <nav className="ml-6 hidden items-center gap-6 text-sm font-medium text-[#75676A] md:flex">
            <button onClick={() => scrollTo("categories")} className="hover:text-[#147A5A]">
              Categories
            </button>

            <button onClick={() => scrollTo("collection")} className="hover:text-[#147A5A]">
              Collection
            </button>

            <button onClick={() => scrollTo("enquiry")} className="hover:text-[#147A5A]">
              Custom Enquiry
            </button>
          </nav>

          <div className="ml-auto hidden w-full max-w-sm items-center rounded-full bg-[#F1EBE8] px-4 md:flex">
            <span aria-hidden="true" className="text-[#8B7778]">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                scrollTo("collection");
              }}
              placeholder="Search products"
              aria-label="Search products"
              className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-[#8B7778]"
            />
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-0">

            <button
              onClick={() => {
                setOnlyWishlist(true);
                setCategory("All");
                setSearch("");
                scrollTo("collection");
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-[#F1EBE8]"
              aria-label={`Wishlist, ${wishlist.length} items`}
            >
              ♡
              {wishlist.length > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#147A5A] px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full bg-[#641321] px-4 text-sm font-semibold text-white hover:bg-[#147A5A]"
              aria-label={`Open bag, ${cartCount} items`}
            >
              Bag
              <span className="rounded-full bg-white px-2 text-xs font-bold text-[#641321]">
                {cartCount}
              </span>
            </button>

          </div>
        </div>

        <div className="px-4 pb-3 md:hidden">
          <div className="flex items-center rounded-full bg-[#F1EBE8] px-4">
            <span aria-hidden="true" className="text-[#8B7778]">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                scrollTo("collection");
              }}
              placeholder="Search products"
              aria-label="Search products"
              className="w-full bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-[#8B7778]"
            />
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="bg-[#F8F4F2]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-8 md:grid-cols-2 md:py-16">

          <div>
            <p className="eyebrow mb-5">
              THE BEAUTY EDIT · CURATED FOR YOU
            </p>

            <h1 className="max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              Beauty begins with the little things.
            </h1>

            <p className="mt-5 max-w-md text-base leading-7 text-[#75676A]">
              Discover carefully selected skincare, makeup, fragrance and hair care essentials for your everyday beauty ritual.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo("collection")}
                className="rounded-full bg-[#641321] px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#641321]/10 transition hover:-translate-y-0.5 hover:bg-[#147A5A]"
              >
                Explore collection
              </button>

              <button
                onClick={() => scrollTo("categories")}
                className="rounded-full border border-[#147A5A]/50 bg-white/60 px-8 py-4 text-sm font-semibold tracking-wide transition hover:border-[#147A5A] hover:bg-white"
              >
                Browse categories
              </button>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200"
              alt="Beauty products"
              className="h-[320px] w-full rounded-[2rem] object-cover sm:h-[480px] premium-shadow"
            />

            <div className="absolute bottom-4 left-4 rounded-2xl bg-white px-5 py-3 shadow-lg">
              <p className="text-sm font-bold tracking-wide">
                {products.length > 0
                  ? `${products.length} products available`
                  : "A considered beauty collection"}
              </p>
              <p className="text-xs text-[#75676A]">
                Discover your favourites
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* CATEGORIES - FIRESTORE DYNAMIC */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-8">

        <p className="eyebrow mb-2">EXPLORE THE COLLECTION</p>

        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Shop by category
        </h2>

        <p className="mt-2 max-w-lg text-sm leading-6 text-[#75676A]">
          Find the essentials for your skin, hair and everyday beauty routine.
        </p>

        {categoryError && (
          <p className="mt-5 text-sm text-red-600">
            {categoryError}
          </p>
        )}

        <div className="no-scrollbar mt-7 flex gap-5 overflow-x-auto pb-2 sm:gap-8">

          {categoriesLoading ? (
            <p className="py-8 text-sm text-[#75676A]">
              Loading categories...
            </p>
          ) : categories.length === 0 ? (
            <p className="py-8 text-sm text-[#75676A]">
              No categories available yet.
            </p>
          ) : (
            categories.map((c) => (
              <button
                key={c.id}
                onClick={() => chooseCategory(c.name)}
                className="group shrink-0 text-center"
              >
                <span className="block h-24 w-24 overflow-hidden rounded-full border-2 border-transparent ring-1 ring-[#E8D9D9] transition group-hover:border-[#147A5A] sm:h-32 sm:w-32">
                  <img
                    src={c.imageUrl}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </span>

                <span className="mt-3 block text-sm font-semibold">
                  {c.name}
                </span>
              </button>
            ))
          )}

        </div>
      </section>

      {/* FEATURED COLLECTION */}
      <section id="collection" className="border-y border-[#E8D9D9] bg-[#F8F4F2] scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-16">

          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow mb-2">THE STORE'S SELECTION</p>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {onlyWishlist
                  ? "Your wishlist"
                  : category === "All"
                  ? "Featured collection"
                  : category}
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-[#75676A]">
                Discover a selection of favourites from Velvet Touch.
              </p>
            </div>

            <button
              onClick={() => {
                setCategory("All");
                setOnlyWishlist(false);
                setSearch("");
              }}
              className="rounded-full border border-[#147A5A]/50 px-5 py-2.5 text-sm font-semibold transition hover:bg-white"
            >
              View featured
            </button>
          </div>

          {loading && (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/5] rounded-2xl bg-[#EFE5E7]" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-[#EFE5E7]" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-[#EFE5E7]" />
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="mt-8 rounded-2xl bg-[#FDECEC] px-6 py-8 text-center text-sm text-[#9B1C1C]">
              {error}
            </div>
          )}

          {!loading && !error && visibleProducts.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">

              {visibleProducts.map((p) => {
                const wished = wishlist.includes(p.id);
                const inCart = cart.find((item) => item.id === p.id);

                return (
                  <article key={p.id} className="card min-w-0">

                    <div className="relative overflow-hidden rounded-2xl bg-[#F1EBE8] premium-shadow">
                      <button
                        onClick={() => openProduct(p)}
                        className="block w-full"
                        aria-label={`View ${p.name}`}
                      >
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.name}
                            loading="lazy"
                            className="img-zoom aspect-[4/5] w-full object-cover"
                          />
                        ) : (
                          <div className="flex aspect-[4/5] items-center justify-center text-4xl text-[#C6AEB2]">
                            ✧
                          </div>
                        )}
                      </button>

                      <button
                        onClick={() => toggleWishlist(p.id)}
                        aria-pressed={wished}
                        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg shadow ${
                          wished ? "text-[#147A5A]" : "text-[#75676A]"
                        }`}
                      >
                        {wished ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="pt-3">
                      <p className="text-xs text-[#8B7778]">
                        {p.category}
                      </p>

                      <button
                        onClick={() => openProduct(p)}
                        className="mt-1 block w-full text-left"
                      >
                        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">
                          {p.name}
                        </h3>
                      </button>

                      <p className="mt-1 text-base font-bold text-[#147A5A]">
                        {formatPrice(p.price)}
                      </p>

                      <button
                        onClick={() => addToCart(p)}
                        className="mt-3 w-full rounded-full bg-[#641321] py-2.5 text-sm font-semibold text-white transition hover:bg-[#147A5A]"
                      >
                        {inCart
                          ? `Add another (${inCart.quantity} in bag)`
                          : "Add to bag"}
                      </button>
                    </div>
                  </article>
                );
              })}

            </div>
          )}

          {!loading && !error && visibleProducts.length === 0 && (
            <div className="mt-10 rounded-2xl bg-white px-6 py-12 text-center">
              <p className="text-lg font-bold">
                {onlyWishlist ? "Your wishlist is empty" : "No matching products"}
              </p>
              <p className="mt-2 text-sm text-[#75676A]">
                Try another category or search term.
              </p>
              <button
                onClick={() => {
                  setOnlyWishlist(false);
                  setCategory("All");
                  setSearch("");
                }}
                className="mt-5 rounded-full bg-[#641321] px-6 py-3 text-sm font-semibold text-white"
              >
                Show featured products
              </button>
            </div>
          )}

        </div>
      </section>

      {/* CUSTOM ENQUIRY */}
      <section id="enquiry" className="bg-white px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-[#064E3B] px-6 py-12 text-center text-white sm:px-12 sm:py-16">

          <p className="mb-3 text-[10px] font-bold tracking-[.25em] text-[#D6B77A]">
            PERSONAL BEAUTY ASSISTANCE
          </p>

          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Looking for something special?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75">
            Have a product request or need help choosing something? Send us a custom enquiry. Our team will assist you personally on WhatsApp.
          </p>

          <button
            onClick={() => openCustomEnquiry()}
            className="mt-8 inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold text-[#064E3B] transition hover:-translate-y-1 hover:bg-[#D6B77A]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M20.52 3.48A11.8 11.8 0 0 0 12.12 0C5.58 0 .25 5.33.25 11.87c0 2.09.55 4.13 1.6 5.93L.15 24l6.36-1.67a11.85 11.85 0 0 0 5.61 1.42h.01c6.54 0 11.87-5.33 11.87-11.87 0-3.17-1.23-6.15-3.48-8.4ZM12.13 21.7a9.84 9.84 0 0 1-5.02-1.38l-.36-.21-3.77.99 1.01-3.67-.23-.38a9.83 9.83 0 0 1-1.51-5.18c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.45-4.43 9.88-9.88 9.88Zm5.42-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.71.22 1.36.19 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
            </svg>
            Make a Custom Enquiry
          </button>

          <p className="mt-5 text-xs text-white/55">
            Connect with us directly · WhatsApp
          </p>

        </div>
      </section>

      {/* WHY VELVET TOUCH */}
      <section id="why" className="border-y border-[#E8D9D9] bg-[#F8F4F2]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">

          <div className="mb-8 text-center">
            <p className="eyebrow mb-2">THE VELVET TOUCH EXPERIENCE</p>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              A better way to shop beauty
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {[
              ["Picked with care", "Thoughtfully selected beauty essentials for your everyday routine."],
              ["Personal assistance", "Get help with product enquiries and orders through WhatsApp."],
              ["Islandwide delivery", "Contact us to confirm delivery details for your order."],
            ].map(([title, description]) => (
              <div key={title}>
                <h3 className="text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#75676A]">
                  {description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#641321] px-4 py-10 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row">

          <div>
            <p className="text-xl font-extrabold tracking-[.12em]">
              VELVET TOUCH
            </p>
            <p className="mt-3 text-sm text-white/65">
              Beauty, thoughtfully selected.
            </p>
          </div>

          <div className="text-sm">
            <p className="font-semibold">Need assistance?</p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-[#641321]"
            >
              <span aria-hidden="true">◉</span>
              Chat on WhatsApp
            </a>
          </div>

        </div>

        <p className="mx-auto mt-8 max-w-7xl border-t border-white/10 pt-6 text-xs text-white/50">
          © {new Date().getFullYear()} VELVET TOUCH. All rights reserved.
        </p>
      </footer>

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[70] max-w-[90vw] -translate-x-1/2 rounded-full bg-[#641321] px-5 py-3 text-sm font-medium text-white shadow-xl"
        >
          {toast}
        </div>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[60]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <div
            className="fade absolute inset-0 bg-black/50"
            onClick={() => setCartOpen(false)}
          />

          <aside className="drawer absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-[#E8D9D9] px-5 py-4">
              <h2 className="text-lg font-extrabold">
                Your bag ({cartCount})
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-2xl hover:bg-[#F1EBE8]"
                aria-label="Close bag"
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <p className="text-lg font-bold">Your bag is empty</p>
                <p className="mt-2 text-sm text-[#75676A]">
                  Add a few products and they'll show up here.
                </p>
                <button
                  onClick={() => {
                    setCartOpen(false);
                    scrollTo("collection");
                  }}
                  className="mt-6 rounded-full bg-[#641321] px-6 py-3 text-sm font-semibold text-white"
                >
                  Explore collection
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                  {cart.map((item) => (
                    <li key={item.id} className="flex gap-4">

                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F1EBE8] text-2xl text-[#C6AEB2]">
                          ✧
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold">
                          {item.name}
                        </h3>

                        <p className="mt-0.5 text-xs text-[#8B7778]">
                          {formatPrice(item.price)} each
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-[#E8D9D9]">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="h-8 w-8 text-lg"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="w-6 text-center text-sm font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="h-8 w-8 text-lg"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <p className="text-sm font-bold">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>

                        <button
                          onClick={() => updateQuantity(item.id, -item.quantity)}
                          className="mt-2 text-xs text-[#147A5A] underline"
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-[#E8D9D9] px-5 py-5">
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>

                  <p className="mt-1 text-xs text-[#8B7778]">
                    Delivery is confirmed with you on WhatsApp.
                  </p>

                  <button
                    onClick={checkoutOnWhatsApp}
                    className="mt-4 w-full rounded-full bg-[#147A5A] py-3.5 text-sm font-bold text-white hover:bg-[#0F6248]"
                  >
                    Send order on WhatsApp
                  </button>
                </div>
              </>
            )}

          </aside>
        </div>
      )}

      {/* FLOATING WHATSAPP */}
      <button
        onClick={() => openCustomEnquiry()}
        aria-label="Make a custom enquiry on WhatsApp"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#147A5A] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#0F6248]"
      >
        <span className="text-lg" aria-hidden="true">◉</span>
        <span className="hidden sm:inline">Custom Enquiry</span>
      </button>

    </main>
  );
}
