
import React, { useEffect, useState } from "react";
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

const CLOUDINARY_CLOUD_NAME = "punwwsck";
const CLOUDINARY_UPLOAD_PRESET = "beauty_store_upload";

const EMPTY_FORM = {
  name: "",
  imageUrl: "",
  active: true,
};

export default function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setCategories(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Unable to load categories.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  function updateField(field, value) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  async function uploadImage(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || "Image upload failed."
        );
      }

      updateField("imageUrl", result.secure_url);
      setMessage("Image uploaded successfully.");
    } catch (err) {
      console.error(err);
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setMessage("");
    setError("");
  }

  function editCategory(category) {
    setForm({
      name: category.name || "",
      imageUrl: category.imageUrl || "",
      active: category.active !== false,
    });

    setEditingId(category.id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const name = form.name.trim();

    if (!name) {
      setError("Please enter a category name.");
      return;
    }

    if (!form.imageUrl) {
      setError("Please upload a category image.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name?.trim().toLowerCase() === name.toLowerCase() &&
        category.id !== editingId
    );

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const categoryData = {
        name,
        imageUrl: form.imageUrl,
        active: form.active,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(
          doc(db, "categories", editingId),
          categoryData
        );

        setMessage("Category updated successfully.");
      } else {
        await addDoc(collection(db, "categories"), {
          ...categoryData,
          createdAt: serverTimestamp(),
        });

        setMessage("Category added successfully.");
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setError("Unable to save category. Please check Firebase rules.");
    } finally {
      setSaving(false);
    }
  }

  async function removeCategory(category) {
    const confirmed = window.confirm(
      `Delete "${category.name}"? Products assigned to this category will not be deleted, but may no longer appear when customers filter by this category.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await deleteDoc(doc(db, "categories", category.id));

      if (editingId === category.id) {
        resetForm();
      }

      setMessage("Category deleted successfully.");
    } catch (err) {
      console.error(err);
      setError("Unable to delete category.");
    }
  }

  async function toggleActive(category) {
    try {
      await updateDoc(doc(db, "categories", category.id), {
        active: category.active === false,
        updatedAt: serverTimestamp(),
      });

      setMessage("Category status updated.");
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to update category status.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F5EF] px-4 py-8 text-[#052F26] sm:px-8">

      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <p className="text-xs font-bold tracking-[.25em] text-[#A8874F]">
            VELVET TOUCH ADMINISTRATION
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Category Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage your store categories.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">

          {/* FORM */}

          <section className="h-fit rounded-2xl border border-[#E8E0D2] bg-white p-6 shadow-sm">

            <h2 className="text-lg font-bold">
              {editingId ? "Edit Category" : "Add New Category"}
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Example: Skincare"
                  maxLength={40}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#A8874F]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category Image
                </label>

                <label className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-[#D6C7A7] bg-[#FBFAF7] px-4 py-5 text-center text-sm font-semibold text-[#064E3B] hover:bg-[#F8F5EF]">
                  {uploading ? "Uploading..." : "Choose Image"}

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadImage(file);
                      e.target.value = "";
                    }}
                  />
                </label>

                <p className="mt-2 text-xs text-gray-400">
                  JPG, PNG or WEBP · Maximum 5 MB
                </p>
              </div>

              {form.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <img
                    src={form.imageUrl}
                    alt="Category preview"
                    className="h-48 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => updateField("imageUrl", "")}
                    className="w-full border-t border-gray-200 py-2 text-xs font-semibold text-red-600"
                  >
                    Remove Image
                  </button>
                </div>
              )}

              <label className="flex items-center gap-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => updateField("active", e.target.checked)}
                  className="h-4 w-4 accent-[#064E3B]"
                />
                Active Category
              </label>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={saving || uploading}
                className="w-full rounded-full bg-[#064E3B] py-3 font-bold text-white transition hover:bg-[#052F26] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Category"
                  : "Add Category"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full rounded-full border border-gray-300 py-3 text-sm font-semibold"
                >
                  Cancel Edit
                </button>
              )}

            </form>
          </section>

          {/* CATEGORY LIST */}

          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                All Categories
              </h2>

              <span className="rounded-full bg-[#E9E3D6] px-4 py-2 text-sm font-bold">
                {categories.length} Categories
              </span>
            </div>

            {loading ? (
              <p className="rounded-xl bg-white p-8 text-center text-gray-500">
                Loading categories...
              </p>
            ) : categories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D6C7A7] bg-white p-10 text-center">
                <h3 className="font-bold">No categories yet</h3>
                <p className="mt-2 text-sm text-gray-500">
                  Add your first category using the form.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {categories.map((category) => (
                  <article
                    key={category.id}
                    className="overflow-hidden rounded-2xl border border-[#E8E0D2] bg-white shadow-sm"
                  >
                    <div className="relative">
                      <img
                        src={category.imageUrl || "https://placehold.co/600x400/F8F5EF/064E3B?text=Category"}
                        alt={category.name}
                        className="h-48 w-full object-cover"
                      />

                      <span
                        className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${
                          category.active === false
                            ? "bg-gray-200 text-gray-700"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {category.active === false ? "Inactive" : "Active"}
                      </span>
                    </div>

                    <div className="p-4">
                      <h3 className="font-bold">
                        {category.name}
                      </h3>

                      <div className="mt-4 grid grid-cols-3 gap-2">

                        <button
                          onClick={() => editCategory(category)}
                          className="rounded-lg bg-[#F1EEE7] py-2 text-xs font-bold text-[#064E3B]"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => toggleActive(category)}
                          className="rounded-lg bg-[#F1EEE7] py-2 text-xs font-bold text-[#064E3B]"
                        >
                          {category.active === false ? "Activate" : "Disable"}
                        </button>

                        <button
                          onClick={() => removeCategory(category)}
                          className="rounded-lg bg-red-50 py-2 text-xs font-bold text-red-600"
                        >
                          Delete
                        </button>

                      </div>
                    </div>
                  </article>
                ))}

              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
}
