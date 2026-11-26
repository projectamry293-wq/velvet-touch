
import React, { useEffect, useState } from "react";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { useParams, Link } from "react-router-dom";
import { db } from "../firebase";

const WHATSAPP_NUMBER = "94774255676";

const formatPrice = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;

function loadSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlist, setWishlist] = useState(
    () => loadSaved("store-wishlist", [])
  );
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const productRef = doc(db, "products", id);
        const productSnap = await getDoc(productRef);

        if (!productSnap.exists()) {
          setProduct(null);
          setError("Product not found.");
          return;
        }

        const data = productSnap.data();

        const currentProduct = {
          id: productSnap.id,
          name: data.name || "Unnamed product",
          price: Number(data.price || 0),
          category: data.category || "Other",
          image: data.imageUrl || "",
          description: data.description || "",
          available: data.available !== false,
        };

        setProduct(currentProduct);
        setSelectedImage(currentProduct.image);

        const productsSnap = await getDocs(collection(db, "products"));

        const otherProducts = productsSnap.docs
          .filter((item) => item.id !== id)
          .map((item) => {
            const d = item.data();

            return {
              id: item.id,
              name: d.name || "Unnamed product",
              price: Number(d.price || 0),
              category: d.category || "Other",
              image: d.imageUrl || "",
              available: d.available !== false,
            };
          })
          .filter((item) => item.price > 0 && item.available)
          .slice(0, 4);

        setRelated(otherProducts);
      } catch (err) {
        console.error(err);
        setError("Unable to load this product. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  function toggleWishlist() {
    const updated = wishlist.includes(product.id)
      ? wishlist.filter((item) => item !== product.id)
      : [...wishlist, product.id];

    setWishlist(updated);
    localStorage.setItem("store-wishlist", JSON.stringify(updated));
  }

  function addToCart() {
    const cart = loadSaved("store-cart", []);
    const existing = cart.find((item) => item.id === product.id);

    const updated = existing
      ? cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...cart, { ...product, quantity: 1 }];

    localStorage.setItem("store-cart", JSON.stringify(updated));
    alert("Product added to your bag!");
  }

  function orderOnWhatsApp() {
    const message = `Hello! I would like to order:\n\n${product.name}\nPrice: ${formatPrice(product.price)}\n\nPlease confirm availability.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-[#641321]">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-[#641321]">
        <h2 className="text-2xl font-bold">{error || "Product not found"}</h2>
        <Link to="/" className="underline">Back to store</Link>
      </div>
    );
  }

  return (
    <main className="bg-[#FFFCFB] text-[#641321]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">

        <div className="mb-8 text-sm text-[#8B7778]">
          <Link to="/" className="hover:text-[#147A5A]">Home</Link>
          {" / "}
          <span>{product.category}</span>
          {" / "}
          <span className="text-[#641321]">{product.name}</span>
        </div>

        <div className="grid gap-10 md:grid-cols-2 lg:gap-16">

          {/* PRODUCT IMAGE */}
          <div>
            <div className="overflow-hidden rounded-3xl bg-[#F1EBE8]">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="aspect-square flex items-center justify-center text-5xl">
                  ✧
                </div>
              )}
            </div>

            {product.image && (
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setSelectedImage(product.image)}
                  className="h-20 w-20 overflow-hidden rounded-xl border-2 border-[#147A5A]"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              </div>
            )}
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[#147A5A]">
              {product.category}
            </p>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-5 text-2xl font-bold text-[#147A5A]">
              {formatPrice(product.price)}
            </p>

            <div className="my-7 border-t border-[#E8D9D9]" />

            <h2 className="text-sm font-bold uppercase tracking-wider">
              Product Description
            </h2>

            <p className="mt-3 text-sm leading-8 text-[#75676A]">
              {product.description ||
                "No description has been added for this product yet."}
            </p>

            <p className="mt-6 text-sm">
              <span className="font-semibold">Availability:</span>{" "}
              <span className="text-[#147A5A]">In stock</span>
            </p>

            <button
              onClick={addToCart}
              className="mt-8 w-full rounded-full bg-[#641321] py-4 text-sm font-bold text-white transition hover:bg-[#147A5A]"
            >
              Add to Bag
            </button>

            <button
              onClick={toggleWishlist}
              className="mt-3 w-full rounded-full border border-[#641321]/30 py-4 text-sm font-semibold hover:bg-[#F8F4F2]"
            >
              {wishlist.includes(product.id)
                ? "♥ Remove from Wishlist"
                : "♡ Add to Wishlist"}
            </button>

            <button
              onClick={orderOnWhatsApp}
              className="mt-3 w-full rounded-full bg-[#147A5A] py-4 text-sm font-bold text-white hover:bg-[#0F6248]"
            >
              Order on WhatsApp
            </button>
          </div>
        </div>

        {/* RELATED PRODUCTS */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-[#E8D9D9] pt-12">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[#147A5A]">
              DISCOVER MORE
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">
              You may also like
            </h2>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
              {related.map((item) => (
                <Link
                  to={`/product/${item.id}`}
                  key={item.id}
                  className="group min-w-0"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="aspect-[4/5] w-full rounded-2xl object-cover transition group-hover:opacity-90"
                    />
                  ) : (
                    <div className="aspect-[4/5] rounded-2xl bg-[#F1EBE8]" />
                  )}

                  <p className="mt-3 text-xs text-[#8B7778]">
                    {item.category}
                  </p>

                  <h3 className="mt-1 text-sm font-semibold">
                    {item.name}
                  </h3>

                  <p className="mt-2 font-bold text-[#147A5A]">
                    {formatPrice(item.price)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
