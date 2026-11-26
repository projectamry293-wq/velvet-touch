
import React, { useEffect, useRef, useState } from "react";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { db } from "../firebase";

// CLOUDINARY CONFIGURATION

const CLOUDINARY_CLOUD_NAME = "punwwsck";
const CLOUDINARY_UPLOAD_PRESET = "beauty_store_upload";

const EMPTY_FORM = {
  name: "",
  price: "",
  category: "",
  description: "",
  imageUrl: "",
  available: true,
};

const formatPrice = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-LK")}`;

export default function ProductManager() {
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const [productsLoading, setProductsLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // FIREBASE REAL-TIME PRODUCTS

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
        console.error("Product loading error:", err);
        setError("Unable to load products.");
        setProductsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // FIREBASE REAL-TIME CATEGORIES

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
          )
          .sort((a, b) =>
            a.name.localeCompare(b.name)
          );

        setCategories(categoryList);
        setCategoriesLoading(false);

        // Select first available category for a new product
        setForm((previous) => {
          if (
            !previous.category &&
            categoryList.length > 0
          ) {
            return {
              ...previous,
              category: categoryList[0].name,
            };
          }

          return previous;
        });
      },
      (err) => {
        console.error("Category loading error:", err);
        setError("Unable to load categories.");
        setCategoriesLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // FORM INPUT HANDLER

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // IMAGE SELECTION AND PREVIEW

  function handleImageSelect(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  // CLOUDINARY IMAGE UPLOAD

  async function uploadImage() {
    if (!imageFile) {
      return form.imageUrl;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();

      uploadData.append("file", imageFile);
      uploadData.append(
        "upload_preset",
        CLOUDINARY_UPLOAD_PRESET
      );
      uploadData.append(
        "folder",
        "beauty-store/products"
      );

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: uploadData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || "Image upload failed."
        );
      }

      return result.secure_url;
    } finally {
      setUploading(false);
    }
  }

  // RESET FORM

  function resetForm() {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name || "",
    });

    setEditingId(null);
    setImageFile(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // ADD OR UPDATE PRODUCT

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();
    const price = Number(form.price);

    if (!name) {
      setError("Please enter product name.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    const categoryExists = categories.some(
      (item) => item.name === form.category
    );

    if (!categoryExists) {
      setError(
        "This category is no longer active. Please select another category."
      );
      return;
    }

    if (!form.imageUrl && !imageFile) {
      setError("Please select a product image.");
      return;
    }

    setLoading(true);

    try {
      const imageUrl = await uploadImage();

      const productData = {
        name,
        price,
        category: form.category,
        description,
        imageUrl,
        available: form.available,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(
          doc(db, "products", editingId),
          productData
        );

        setSuccess("Product updated successfully!");
      } else {
        await addDoc(collection(db, "products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });

        setSuccess("Product added successfully!");
      }

      resetForm();
    } catch (err) {
      console.error("Product save error:", err);

      setError(
        err.message || "Unable to save product."
      );
    } finally {
      setLoading(false);
    }
  }

  // EDIT PRODUCT

  function handleEdit(product) {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      price: String(product.price || ""),
      category: product.category || "",
      description: product.description || "",
      imageUrl: product.imageUrl || "",
      available: product.available !== false,
    });

    setImageFile(null);
    setImagePreview(product.imageUrl || "");

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // DELETE PRODUCT

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "products", product.id));

      if (editingId === product.id) {
        resetForm();
      }

      setSuccess("Product deleted successfully!");
    } catch (err) {
      console.error(err);
      setError("Unable to delete product.");
    }
  }

  // TOGGLE AVAILABILITY

  async function toggleAvailability(product) {
    try {
      await updateDoc(
        doc(db, "products", product.id),
        {
          available: product.available === false,
          updatedAt: serverTimestamp(),
        }
      );

      setSuccess("Product availability updated.");
    } catch (err) {
      console.error(err);
      setError("Unable to update availability.");
    }
  }

  // SEARCH AND FILTER

  const filteredProducts = products.filter((product) => {
    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === "All" ||
      product.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  const availableCount = products.filter(
    (product) => product.available !== false
  ).length;

  const unavailableCount =
    products.length - availableCount;

  return (
    <div className="min-h-screen bg-[#F8F5EF] px-4 py-6 text-[#183D32] sm:px-8 sm:py-10">

      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[4px] text-[#A67C42]">
              VELVET TOUCH ADMINISTRATION
            </p>

            <h1 className="mt-2 font-serif text-3xl font-bold text-[#064E3B] sm:text-4xl">
              Product Manager
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your products, images and inventory.
            </p>
          </div>

          <a
            href="/admin/dashboard"
            className="inline-flex w-fit items-center rounded-full border border-[#064E3B] px-5 py-3 text-xs font-semibold text-[#064E3B] transition hover:bg-[#064E3B] hover:text-white"
          >
            ← Dashboard
          </a>

        </div>

        {/* ALERTS */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl bg-[#064E3B] p-5 text-white shadow-sm">
            <p className="text-xs text-white/70">
              Total Products
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {products.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs text-gray-500">
              Available Products
            </p>

            <h2 className="mt-2 text-3xl font-bold text-[#064E3B]">
              {availableCount}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs text-gray-500">
              Unavailable Products
            </p>

            <h2 className="mt-2 text-3xl font-bold text-[#800020]">
              {unavailableCount}
            </h2>
          </div>

        </div>

        {/* PRODUCT FORM */}

        <section className="mb-10 rounded-2xl bg-white p-5 shadow-sm sm:p-8">

          <div className="mb-7 flex items-center justify-between gap-3">

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#A67C42]">
                Product Information
              </p>

              <h2 className="mt-2 font-serif text-2xl font-bold text-[#064E3B]">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-gray-200 px-4 py-2 text-xs"
              >
                Cancel Edit
              </button>
            )}

          </div>

          <form onSubmit={handleSubmit}>

            <div className="grid gap-7 md:grid-cols-2">

              {/* IMAGE UPLOAD */}

              <div>

                <label className="mb-3 block text-sm font-semibold">
                  Product Image
                </label>

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-64 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#064E3B]/30 bg-[#F8F5EF] text-center transition hover:border-[#064E3B]"
                >

                  {imagePreview ? (

                    <img
                      src={imagePreview}
                      alt="Product preview"
                      className="h-64 w-full object-contain"
                    />

                  ) : (

                    <>
                      <div className="text-5xl">📸</div>

                      <p className="mt-4 text-sm font-semibold text-[#064E3B]">
                        Click to upload image
                      </p>

                      <p className="mt-2 text-xs text-gray-500">
                        PNG, JPG, WEBP • Maximum 5 MB
                      </p>
                    </>

                  )}

                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 w-full rounded-xl border border-[#064E3B] py-3 text-xs font-semibold text-[#064E3B] hover:bg-[#064E3B] hover:text-white"
                >
                  {imagePreview ? "Change Image" : "Choose Image"}
                </button>

              </div>

              {/* FORM FIELDS */}

              <div className="space-y-5">

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Product Name *
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    required
                    maxLength={120}
                    className="w-full rounded-xl border border-gray-200 bg-[#F8F5EF] px-4 py-3 text-sm outline-none focus:border-[#064E3B]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Price (LKR) *
                  </label>

                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="2500"
                    min="0.01"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F8F5EF] px-4 py-3 text-sm outline-none focus:border-[#064E3B]"
                  />
                </div>

                {/* DYNAMIC CATEGORY DROPDOWN */}

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Category *
                  </label>

                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    disabled={categoriesLoading || categories.length === 0}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-[#F8F5EF] px-4 py-3 text-sm outline-none focus:border-[#064E3B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {categoriesLoading
                        ? "Loading categories..."
                        : categories.length === 0
                        ? "No categories available"
                        : "Select a category"}
                    </option>

                    {categories.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {!categoriesLoading && categories.length === 0 && (
                    <p className="mt-2 text-xs text-red-600">
                      Add a category in Category Management before adding products.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                    rows="4"
                    maxLength={2000}
                    className="w-full resize-y rounded-xl border border-gray-200 bg-[#F8F5EF] px-4 py-3 text-sm outline-none focus:border-[#064E3B]"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#F8F5EF] p-4 text-sm">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        available: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#064E3B]"
                  />

                  Product is available for customers
                </label>

              </div>

            </div>

            {/* SUBMIT */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

              <button
                type="submit"
                disabled={
                  loading ||
                  uploading ||
                  categoriesLoading ||
                  categories.length === 0
                }
                className="flex-1 rounded-full bg-[#064E3B] py-4 text-sm font-semibold text-white transition hover:bg-[#800020] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading
                  ? "Uploading Image..."
                  : loading
                  ? "Saving Product..."
                  : editingId
                  ? "Update Product"
                  : "Add Product"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-gray-300 px-8 py-4 text-sm font-semibold text-gray-600 hover:bg-gray-100"
              >
                Clear Form
              </button>

            </div>

          </form>

        </section>

        {/* INVENTORY */}

        <section>

          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#A67C42]">
              Store Inventory
            </p>

            <h2 className="mt-2 font-serif text-2xl font-bold text-[#064E3B] sm:text-3xl">
              All Products ({filteredProducts.length})
            </h2>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="mb-6 grid gap-3 sm:grid-cols-2">

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#064E3B]"
            />

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#064E3B]"
            >
              <option value="All">All Categories</option>

              {categories.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}

            </select>

          </div>

          {/* PRODUCT GRID */}

          {productsLoading ? (

            <div className="rounded-2xl bg-white p-12 text-center">
              <p className="text-sm text-gray-500">
                Loading products...
              </p>
            </div>

          ) : filteredProducts.length === 0 ? (

            <div className="rounded-2xl bg-white p-12 text-center">
              <div className="text-5xl">📦</div>

              <h3 className="mt-4 font-serif text-xl text-[#064E3B]">
                No Products Found
              </h3>

              <p className="mt-2 text-xs text-gray-500">
                Add a product or change your search.
              </p>
            </div>

          ) : (

            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">

              {filteredProducts.map((product) => (

                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-[#064E3B]/10 bg-white shadow-sm"
                >

                  <div className="relative bg-[#F1EDE5]">

                    {product.imageUrl ? (

                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />

                    ) : (

                      <div className="flex aspect-square items-center justify-center text-5xl">
                        🧴
                      </div>

                    )}

                    <span
                      className={`absolute left-2 top-2 rounded-full px-2 py-1 text-[8px] font-semibold text-white sm:text-[10px] ${
                        product.available === false
                          ? "bg-gray-600"
                          : "bg-green-700"
                      }`}
                    >
                      {product.available === false
                        ? "UNAVAILABLE"
                        : "AVAILABLE"}
                    </span>

                  </div>

                  <div className="p-3 sm:p-5">

                    <p className="text-[9px] uppercase tracking-wider text-[#A67C42]">
                      {product.category}
                    </p>

                    <h3 className="mt-2 line-clamp-2 min-h-9 font-serif text-xs font-bold text-[#064E3B] sm:text-base">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm font-bold text-[#800020]">
                      {formatPrice(product.price)}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2">

                      <button
                        onClick={() => handleEdit(product)}
                        className="rounded-lg bg-[#064E3B] py-2 text-[10px] font-semibold text-white transition hover:bg-[#800020] sm:text-xs"
                      >
                        ✏️ Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product)}
                        className="rounded-lg bg-red-50 py-2 text-[10px] font-semibold text-red-700 transition hover:bg-red-100 sm:text-xs"
                      >
                        🗑️ Delete
                      </button>

                      <button
                        onClick={() => toggleAvailability(product)}
                        className="col-span-2 rounded-lg border border-gray-200 py-2 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 sm:text-xs"
                      >
                        {product.available === false
                          ? "Make Available"
                          : "Mark Unavailable"}
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

        {/* FOOTER */}

        <footer className="mt-12 border-t border-[#064E3B]/10 py-6 text-center text-xs text-gray-500">
          VELVET TOUCH • PRODUCT MANAGEMENT
        </footer>

      </div>

    </div>
  );
}
