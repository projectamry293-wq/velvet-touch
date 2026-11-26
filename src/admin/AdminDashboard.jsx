
import React, { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [productsLoading, setProductsLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [error, setError] = useState("");

  // REAL-TIME PRODUCTS

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const productList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setProducts(productList);
        setProductsLoading(false);
      },
      (err) => {
        console.error("Products dashboard error:", err);
        setError("Unable to load product statistics.");
        setProductsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // REAL-TIME CATEGORIES

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const categoryList = snapshot.docs
          .map((item) => ({
            id: item.id,
            ...item.data(),
          }))
          .filter(
            (item) =>
              item.active !== false &&
              item.name
          );

        setCategories(categoryList);
        setCategoriesLoading(false);
      },
      (err) => {
        console.error("Categories dashboard error:", err);
        setError("Unable to load category statistics.");
        setCategoriesLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // LOGOUT

  const logout = async () => {
    try {
      await signOut(auth);
      navigate("/admin", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed. Please try again.");
    }
  };

  // STATISTICS

  const availableProducts = products.filter(
    (product) => product.available !== false
  ).length;

  const unavailableProducts =
    products.length - availableProducts;

  const statsLoading =
    productsLoading || categoriesLoading;

  const stats = [
    {
      title: "Total Products",
      value: productsLoading ? "..." : products.length,
      icon: "▦",
      description: "Products in your store",
    },
    {
      title: "Active Categories",
      value: categoriesLoading ? "..." : categories.length,
      icon: "◇",
      description: "Categories available in store",
    },
    {
      title: "Available Products",
      value: productsLoading ? "..." : availableProducts,
      icon: "✓",
      description: "Ready for customers",
    },
    {
      title: "Unavailable Products",
      value: productsLoading ? "..." : unavailableProducts,
      icon: "—",
      description: "Currently unavailable",
    },
  ];

  const quickActions = [
    {
      title: "Manage Products",
      description:
        "Add, edit, upload images and manage product availability.",
      icon: "＋",
      action: () => navigate("/admin/products"),
      primary: true,
      label: "Open Product Manager",
    },
    {
      title: "Manage Categories",
      description:
        "Create, update and manage your store categories.",
      icon: "◇",
      action: () => navigate("/admin/categories"),
      primary: false,
      label: "Open Category Manager",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#183D32]">

      {/* TOP HEADER */}

      <header className="bg-[#052F26] text-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-5 px-5 py-6 md:px-10">

          <div>
            <h1 className="font-serif text-2xl tracking-[3px] md:text-3xl">
              VELVET TOUCH
            </h1>

            <p className="mt-2 text-[9px] uppercase tracking-[4px] text-[#D6B77A]">
              Administration
            </p>
          </div>

          <button
            onClick={logout}
            className="border border-[#D6B77A]/60 px-6 py-2.5 text-xs uppercase tracking-[2px] text-[#D6B77A] transition hover:bg-[#D6B77A] hover:text-[#052F26]"
          >
            Logout
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-10 md:px-10">

        {/* WELCOME */}

        <div className="mb-10">
          <p className="mb-3 text-[10px] uppercase tracking-[3px] text-[#A58A57]">
            Store Overview
          </p>

          <h2 className="font-serif text-3xl text-[#064E3B] md:text-4xl">
            Dashboard
          </h2>

          <p className="mt-3 text-sm text-[#77776F]">
            Manage your store and monitor its activity.
          </p>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-serif text-xl text-[#064E3B]">
              Store Statistics
            </h2>

            <span className="text-[9px] uppercase tracking-[2px] text-[#A58A57]">
              Live Data
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((item, index) => (
              <div
                key={item.title}
                className={`border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md ${
                  index === 0
                    ? "border-[#064E3B] bg-[#064E3B] text-white"
                    : "border-[#064E3B]/10 bg-white"
                }`}
              >

                <div className="flex items-start justify-between">
                  <p
                    className={`text-[10px] uppercase tracking-[2px] ${
                      index === 0
                        ? "text-white/70"
                        : "text-[#77776F]"
                    }`}
                  >
                    {item.title}
                  </p>

                  <span
                    className={`text-2xl ${
                      index === 0
                        ? "text-[#D6B77A]"
                        : "text-[#A58A57]"
                    }`}
                  >
                    {item.icon}
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-3xl">
                  {item.value}
                </h3>

                <p
                  className={`mt-2 text-xs ${
                    index === 0
                      ? "text-white/60"
                      : "text-[#99958C]"
                  }`}
                >
                  {item.description}
                </p>

              </div>
            ))}

          </div>
        </section>

        {/* QUICK ACTIONS */}

        <section className="mt-12">

          <div className="mb-6">
            <p className="mb-3 text-[10px] uppercase tracking-[3px] text-[#A58A57]">
              Store Management
            </p>

            <h2 className="font-serif text-2xl text-[#064E3B]">
              Quick Actions
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            {quickActions.map((item) => (
              <button
                key={item.title}
                onClick={item.action}
                className={`group p-7 text-left transition ${
                  item.primary
                    ? "bg-[#064E3B] text-white hover:bg-[#052F26]"
                    : "border border-[#064E3B]/10 bg-white text-[#064E3B] hover:border-[#A58A57]"
                }`}
              >

                <span
                  className={`text-3xl ${
                    item.primary
                      ? "text-[#D6B77A]"
                      : "text-[#A58A57]"
                  }`}
                >
                  {item.icon}
                </span>

                <h3 className="mt-5 font-serif text-xl">
                  {item.title}
                </h3>

                <p
                  className={`mt-2 text-xs leading-6 ${
                    item.primary
                      ? "text-white/60"
                      : "text-[#77776F]"
                  }`}
                >
                  {item.description}
                </p>

                <span
                  className={`mt-6 block text-[10px] uppercase tracking-[2px] ${
                    item.primary
                      ? "text-[#D6B77A]"
                      : "text-[#A58A57]"
                  }`}
                >
                  {item.label} →
                </span>

              </button>
            ))}

          </div>
        </section>

        {/* STORE INFORMATION */}

        <section className="mt-10 border border-[#064E3B]/10 bg-white p-7">

          <p className="text-[10px] uppercase tracking-[3px] text-[#A58A57]">
            Store Information
          </p>

          <h2 className="mt-3 font-serif text-2xl text-[#064E3B]">
            VELVET TOUCH
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#77776F]">
            Your online store is powered by Firebase and Cloudinary.
            Manage your products and categories from this administration panel.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">

            <span className="border border-[#064E3B]/10 px-4 py-2 text-[10px] uppercase tracking-[1px] text-[#064E3B]">
              Firebase
            </span>

            <span className="border border-[#064E3B]/10 px-4 py-2 text-[10px] uppercase tracking-[1px] text-[#064E3B]">
              Cloudinary
            </span>

            <span className="border border-[#064E3B]/10 px-4 py-2 text-[10px] uppercase tracking-[1px] text-[#064E3B]">
              React + Vite
            </span>

          </div>

        </section>

      </main>

      {/* FOOTER */}

      <footer className="border-t border-[#064E3B]/10 px-5 py-6 md:px-10">
        <p className="text-center text-[10px] uppercase tracking-[2px] text-[#99958C]">
          © {new Date().getFullYear()} Velvet Touch · Admin Panel
        </p>
      </footer>

    </div>
  );
}
