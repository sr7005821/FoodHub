
import { useCallback, useEffect, useState } from "react";
import type { CSSProperties, ChangeEvent, FormEvent } from "react";

type Food = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
};

type FoodForm = Omit<Food, "id">;

type Props = {
  onClose: () => void;
};

const API_URL = import.meta.env.VITE_API_URL;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const emptyForm: FoodForm = {
  name: "",
  description: "",
  category: "",
  price: 0,
  imageUrl: "",
  isAvailable: true,
};

function isValidImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

async function getCsrfToken(): Promise<string> {
  const response = await fetch(
    `${API_URL}/api/auth/csrf`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      "Unable to get security token. Please login again."
    );
  }

  const data: { csrfToken?: string } =
    await response.json();

  if (!data.csrfToken) {
    throw new Error("Security token missing.");
  }

  return data.csrfToken;
}

export default function AdminFoodManagement({
  onClose,
}: Props) {
  const [foods, setFoods] = useState<Food[]>([]);
  const [form, setForm] = useState<FoodForm>({
    ...emptyForm,
  });

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [busyId, setBusyId] =
    useState<number | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [previewFailed, setPreviewFailed] =
    useState(false);

  const loadFoods = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/foods/admin/all`,
        {
          credentials: "include",
        }
      );

      if (response.status === 401 ||
          response.status === 403) {
        throw new Error("Admin login required.");
      }

      if (!response.ok) {
        throw new Error(
          `Failed to load foods (${response.status}).`
        );
      }

      const data: Food[] = await response.json();
      setFoods(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load foods."
      );
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  let cancelled = false;

  async function initialize() {
    await Promise.resolve();

    if (!cancelled) {
      await loadFoods();
    }
  }

  void initialize();

  return () => {
    cancelled = true;
  };
}, [loadFoods]);


  function resetForm() {
    setForm({ ...emptyForm });
    setEditingId(null);
    setPreviewFailed(false);
    setSelectedImage(null);
  }

  function startEditing(food: Food) {
    setEditingId(food.id);

    setForm({
      name: food.name,
      description: food.description,
      category: food.category,
      price: food.price,
      imageUrl: food.imageUrl ?? "",
      isAvailable: food.isAvailable,
    });

    setPreviewFailed(false);
    setSelectedImage(null);
    setError("");
    setMessage("");
  }

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    setError("");
    setMessage("");
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      setError("Image must be between 1 byte and 5 MB.");
      return;
    }
    setSelectedImage(file);
  }

  async function uploadImage() {
    if (!selectedImage || uploading || saving) return;
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const token = await getCsrfToken();
      const body = new FormData();
      body.append("file", selectedImage);
      const response = await fetch(`${API_URL}/api/images/upload`, {
        method: "POST",
        credentials: "include",
        headers: { "X-CSRF-Token": token },
        body,
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("Admin login or permission required. Please login again.");
        }
        throw new Error(`Image upload failed (${response.status}).`);
      }
      const result: { imageUrl?: string } = await response.json();
      if (!result.imageUrl || !isValidImageUrl(result.imageUrl)) {
        throw new Error("Upload response did not contain a valid image URL.");
      }
      setForm(current => ({ ...current, imageUrl: result.imageUrl! }));
      setPreviewFailed(false);
      setSelectedImage(null);
      setMessage("Image uploaded! Click Add Food or Save Changes to save the product.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function saveFood(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (uploading) return;
    if (selectedImage) {
      setError("Please upload your selected image first, or clear the selection.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim()
    ) {
      setError(
        "Name, description and category are required."
      );
      return;
    }

    if (
      !Number.isFinite(form.price) ||
      form.price <= 0
    ) {
      setError(
        "Enter a valid price greater than zero."
      );
      return;
    }

    if (
      form.imageUrl.trim() &&
      !isValidImageUrl(form.imageUrl.trim())
    ) {
      setError("Enter a valid HTTP or HTTPS image URL.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = await getCsrfToken();
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/foods/${editingId}`
          : `${API_URL}/api/foods`,
        {
          method: isEditing ? "PUT" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": token,
          },
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            description: form.description.trim(),
            category: form.category.trim(),
            imageUrl: form.imageUrl.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Unable to save food (${response.status}).`
        );
      }

      resetForm();
      await loadFoods();

      setMessage(
        isEditing
          ? "Food updated successfully."
          : "Food added successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Save failed."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(food: Food) {
    setBusyId(food.id);
    setError("");
    setMessage("");

    try {
      const token = await getCsrfToken();

      const response = await fetch(
        `${API_URL}/api/foods/${food.id}/availability`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": token,
          },
          body: JSON.stringify({
            isAvailable: !food.isAvailable,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Unable to update availability (${response.status}).`
        );
      }

      await loadFoods();
      setMessage(
        "Availability updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Update failed."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.panel}>
        <header style={styles.header}>
          <div>
            <h2>FoodHub — Food Management</h2>
            <p>
              Add, edit and manage food products.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={styles.darkButton}
          >
            Close
          </button>
        </header>

        {error && (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        )}

        {message && (
          <p role="status" style={styles.success}>
            {message}
          </p>
        )}

        <section style={styles.section}>
          <h3>
            {editingId === null
              ? "Add New Food"
              : `Edit Food #${editingId}`}
          </h3>

          <form
            onSubmit={(event) =>
              void saveFood(event)
            }
          >
            <div style={styles.fields}>
              <label style={styles.field}>
                Food Name
                <input
                  required
                  maxLength={150}
                  style={styles.input}
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="e.g. Chicken Burger"
                />
              </label>

              <label style={styles.field}>
                Category
                <input
                  required
                  maxLength={100}
                  style={styles.input}
                  value={form.category}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category: event.target.value,
                    })
                  }
                  placeholder="e.g. Burgers"
                />
              </label>

              <label style={styles.field}>
                Price (Rs.)
                <input
                  required
                  type="number"
                  min="0.01"
                  max="100000"
                  step="0.01"
                  style={styles.input}
                  value={form.price}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      price: Number(
                        event.target.value
                      ),
                    })
                  }
                />
              </label>

              <label style={styles.field}>
                Image URL
                <input
                  type="url"
                  style={styles.input}
                  value={form.imageUrl}
                  onChange={(event) => {
                    setPreviewFailed(false);
                    setForm({
                      ...form,
                      imageUrl: event.target.value,
                    });
                  }}
                  placeholder="https://example.com/food.jpg"
                />
              </label>
              <div style={styles.field}>
                <label htmlFor="food-image-file">Upload image from laptop</label>
                <input
                  id="food-image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={selectImage}
                  disabled={uploading || saving}
                  style={styles.input}
                />
                <small>JPG, PNG or WebP, maximum 5 MB.</small>
                {selectedImage && (
                  <div style={styles.actions}>
                    <span>{selectedImage.name}</span>
                    <button
                      type="button"
                      disabled={uploading || saving}
                      style={styles.orangeButton}
                      onClick={() => void uploadImage()}
                    >
                      {uploading ? "Uploading..." : "Upload Image"}
                    </button>
                    <button
                      type="button"
                      disabled={uploading || saving}
                      style={styles.darkButton}
                      onClick={() => setSelectedImage(null)}
                    >
                      Clear Selection
                    </button>
                  </div>
                )}
              </div>
            </div>

            <label style={styles.field}>
              Description
              <textarea
                required
                maxLength={500}
                rows={3}
                style={styles.input}
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                placeholder="Describe this food item"
              />
            </label>

            {form.imageUrl.trim() &&
              isValidImageUrl(form.imageUrl.trim()) && (
                <div style={styles.previewBox}>
                  <strong>Image Preview</strong>

                  {previewFailed ? (
                    <p style={styles.error}>
                      Image could not be loaded.
                      Check the image URL.
                    </p>
                  ) : (
                    <img
                      key={form.imageUrl}
                      src={form.imageUrl.trim()}
                      alt="Food preview"
                      style={styles.previewImage}
                      onError={() =>
                        setPreviewFailed(true)
                      }
                    />
                  )}
                </div>
              )}

            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(event) =>
                  setForm({
                    ...form,
                    isAvailable:
                      event.target.checked,
                  })
                }
              />
              Available on customer menu
            </label>

            <div style={styles.actions}>
              <button
                type="submit"
                disabled={saving}
                style={styles.orangeButton}
              >
                {saving
                  ? "Saving..."
                  : editingId === null
                    ? "Add Food"
                    : "Save Changes"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={styles.darkButton}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section style={styles.section}>
          <div style={styles.listHeader}>
            <h3>
              All Food Items ({foods.length})
            </h3>

            <button
              type="button"
              style={styles.orangeButton}
              onClick={() =>
                void loadFoods()
              }
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading foods...</p>
          ) : foods.length === 0 ? (
            <p>No food items found.</p>
          ) : (
            <div style={styles.list}>
              {foods.map((food) => (
                <article
                  key={food.id}
                  style={styles.foodCard}
                >
                  <div style={styles.foodMain}>
                    {food.imageUrl ? (
                      <img
                        src={food.imageUrl}
                        alt={food.name}
                        style={styles.foodImage}
                        loading="lazy"
                      />
                    ) : (
                      <div style={styles.noImage}>
                        No Image
                      </div>
                    )}

                    <div style={styles.foodInfo}>
                      <strong>{food.name}</strong>
                      <span>{food.category}</span>
                      <span>
                        Rs.{" "}
                        {food.price.toLocaleString()}
                      </span>
                      <span>
                        Status:{" "}
                        <b
                          style={{
                            color: food.isAvailable
                              ? "#16803d"
                              : "#b42318",
                          }}
                        >
                          {food.isAvailable
                            ? "Available"
                            : "Unavailable"}
                        </b>
                      </span>
                    </div>
                  </div>

                  <div style={styles.actions}>
                    <button
                      type="button"
                      style={styles.darkButton}
                      onClick={() =>
                        startEditing(food)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={busyId !== null}
                      style={styles.orangeButton}
                      onClick={() =>
                        void toggleAvailability(food)
                      }
                    >
                      {busyId === food.id
                        ? "Updating..."
                        : food.isAvailable
                          ? "Make Unavailable"
                          : "Make Available"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 10000,
    background: "rgba(0,0,0,0.65)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  panel: {
    background: "#fff",
    color: "#222",
    width: "100%",
    maxWidth: 1050,
    maxHeight: "92vh",
    overflowY: "auto",
    padding: 24,
    borderRadius: 16,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  section: {
    border: "1px solid #e5e5e5",
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
  },
  fields: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14,
    marginBottom: 14,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 7,
    fontWeight: 600,
    marginBottom: 12,
  },
  input: {
    padding: 12,
    border: "1px solid #ccc",
    borderRadius: 8,
    font: "inherit",
    width: "100%",
    boxSizing: "border-box",
  },
  previewBox: {
    marginTop: 15,
    marginBottom: 15,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  previewImage: {
    width: "100%",
    maxWidth: 300,
    height: 200,
    objectFit: "cover",
    borderRadius: 12,
    border: "1px solid #ddd",
  },
  checkboxLabel: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    margin: "14px 0",
  },
  actions: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    alignItems: "center",
  },
  orangeButton: {
    background: "#f4511e",
    color: "white",
    border: "none",
    borderRadius: 8,
    padding: "11px 16px",
    cursor: "pointer",
  },
  darkButton: {
    background: "#303030",
    color: "white",
    border: "none",
    borderRadius: 8,
    padding: "11px 16px",
    cursor: "pointer",
  },
  listHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  list: {
    display: "grid",
    gap: 12,
    marginTop: 16,
  },
  foodCard: {
    border: "1px solid #e5e5e5",
    borderRadius: 10,
    padding: 16,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    flexWrap: "wrap",
  },
  foodMain: {
    display: "flex",
    gap: 14,
    alignItems: "center",
    flexWrap: "wrap",
  },
  foodImage: {
    width: 100,
    height: 100,
    objectFit: "cover",
    borderRadius: 10,
  },
  noImage: {
    width: 100,
    height: 100,
    background: "#f3f3f3",
    borderRadius: 10,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#777",
  },
  foodInfo: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  error: {
    background: "#ffe7e7",
    color: "#9b1c1c",
    padding: 12,
    borderRadius: 8,
  },
  success: {
    background: "#e6f7ec",
    color: "#146c38",
    padding: 12,
    borderRadius: 8,
  },
};
