import { useState, useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const CATEGORIES = [
  "Books", "Electronics", "Mobiles", "Laptops", "Study Materials",
  "Lab Equipment", "Hostel Essentials", "Furniture", "Fashion",
  "Bags", "Sports", "Vehicles", "Gaming", "Musical Instruments", "Others"
];

const CONDITIONS = ["New", "Like New", "Used"];

export default function Sell() {
  const { isLoggedIn, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Books");
  const [condition, setCondition] = useState("Used");
  const [description, setDescription] = useState("");

  // Each entry: { localUrl: string (blob), serverUrl: string|null, uploading: bool }
  const [images, setImages] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const sellerName = user?.name || "Student";
  const sellerEmail = user?.collegeEmail || user?.email || "guest@college.edu";
  const [sellerPhone, setSellerPhone] = useState(user?.phone || "");

  useEffect(() => {
    if (!isLoggedIn && !localStorage.getItem("token")) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);

  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (fileInputRef.current) fileInputRef.current.value = "";

    const remaining = 5 - images.length;
    if (remaining <= 0) {
      setError("Maximum 5 images allowed.");
      return;
    }
    const selected = files.slice(0, remaining);
    setError("");

    // 1. Add placeholders immediately so thumbs appear right away
    const placeholders = selected.map((f) => ({
      localUrl: URL.createObjectURL(f),
      serverUrl: null,
      uploading: true,
    }));
    setImages((prev) => [...prev, ...placeholders]);

    // 2. Upload to server
    const formData = new FormData();
    selected.forEach((f) => formData.append("images", f));

    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.post("/api/v1/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      // data.urls is an array like ["/uploads/xyz.jpg", ...]
      const urls = data.urls || [];

      // 3. Replace placeholder entries with real server URLs
      setImages((prev) => {
        const updated = [...prev];
        // The placeholders we just added are at the tail
        const startIdx = updated.length - placeholders.length;
        urls.forEach((url, idx) => {
          if (updated[startIdx + idx]) {
            updated[startIdx + idx] = {
              ...updated[startIdx + idx],
              serverUrl: url,
              uploading: false,
            };
          }
        });
        return updated;
      });
    } catch (err) {
      console.error("Upload error:", err);
      setError("Image upload failed. Please try again.");
      // Mark failed ones — keep the preview but flag as failed
      setImages((prev) => {
        const updated = [...prev];
        const startIdx = updated.length - placeholders.length;
        for (let i = startIdx; i < updated.length; i++) {
          if (updated[i]) updated[i] = { ...updated[i], uploading: false, failed: true };
        }
        return updated;
      });
    }
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");

    const readyUrls = images.filter((img) => img.serverUrl).map((img) => img.serverUrl);

    if (readyUrls.length === 0) {
      setError("Please wait for images to finish uploading, or re-upload.");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/v1/product/new",
        {
          title,
          price: Number(price),
          category,
          condition,
          description,
          images: readyUrls,
          sellerName,
          sellerEmail,
          sellerPhone,
          sellerDepartment: user?.department || "",
          sellerYear: user?.year || "",
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      navigate("/");
    } catch (err) {
      console.error("Error creating listing:", err);
      setError("Failed to post listing. Please try again.");
      setSubmitting(false);
    }
  };


  /* ── Styles ──────────────────────────────────────────────────── */
  const styles = {
    page: {
      backgroundColor: "#f0f2f5",
      minHeight: "100vh",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
    },
    wrapper: {
      maxWidth: "740px",
      margin: "0 auto",
      padding: "32px 16px 60px",
    },
    card: {
      background: "#fff",
      borderRadius: "20px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
      overflow: "hidden",
    },
    cardHeader: {
      background: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
      padding: "28px 36px 24px",
      textAlign: "center",
    },
    headerTitle: {
      margin: 0,
      fontSize: "1.75rem",
      fontWeight: 800,
      color: "#4a2f00",
    },
    headerSub: {
      margin: "4px 0 0",
      color: "#7a4a10",
      fontSize: "0.95rem",
    },
    body: {
      padding: "32px 36px 36px",
    },
    label: {
      display: "block",
      fontSize: "0.72rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#6b7280",
      marginBottom: "6px",
    },
    input: {
      width: "100%",
      padding: "12px 16px",
      fontSize: "0.95rem",
      background: "#f9fafb",
      border: "1.5px solid #e5e7eb",
      borderRadius: "10px",
      outline: "none",
      transition: "border-color 0.2s",
      boxSizing: "border-box",
    },
    readOnly: {
      background: "#f3f4f6",
      color: "#9ca3af",
      cursor: "not-allowed",
    },
    row: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "16px",
    },
    mb: { marginBottom: "20px" },
    uploadZone: {
      border: "2px dashed #d1d5db",
      borderRadius: "12px",
      padding: "24px",
      textAlign: "center",
      cursor: "pointer",
      transition: "border-color 0.2s, background 0.2s",
      background: "#fafafa",
    },
    uploadZoneActive: {
      borderColor: "#fda085",
      background: "#fff8f5",
    },
    uploadIcon: { fontSize: "2rem", marginBottom: "6px" },
    uploadText: { color: "#6b7280", fontSize: "0.88rem", margin: 0 },
    uploadHint: { color: "#9ca3af", fontSize: "0.78rem", marginTop: "4px" },
    previewGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))",
      gap: "10px",
      marginTop: "12px",
    },
    previewItem: {
      position: "relative",
      borderRadius: "10px",
      overflow: "hidden",
      aspectRatio: "1",
      background: "#f3f4f6",
    },
    previewImg: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      display: "block",
    },
    removeBtn: {
      position: "absolute",
      top: "4px",
      right: "4px",
      background: "rgba(0,0,0,0.55)",
      color: "#fff",
      border: "none",
      borderRadius: "50%",
      width: "22px",
      height: "22px",
      fontSize: "13px",
      lineHeight: "22px",
      textAlign: "center",
      cursor: "pointer",
      padding: 0,
    },
    errorBox: {
      background: "#fef2f2",
      border: "1px solid #fecaca",
      color: "#dc2626",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.88rem",
      marginBottom: "20px",
    },
    divider: {
      border: "none",
      borderTop: "1px solid #f3f4f6",
      margin: "24px 0",
    },
    submitBtn: {
      width: "100%",
      padding: "15px",
      fontSize: "1rem",
      fontWeight: 700,
      background: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)",
      border: "none",
      borderRadius: "12px",
      color: "#4a2f00",
      cursor: "pointer",
      boxShadow: "0 4px 14px rgba(253,160,133,0.45)",
      transition: "opacity 0.2s, transform 0.15s",
    },
    sellerSection: {
      background: "#f9fafb",
      borderRadius: "12px",
      padding: "16px 20px",
      marginBottom: "20px",
    },
    sellerTitle: {
      fontSize: "0.72rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#6b7280",
      marginBottom: "12px",
    },
    sellerRow: {
      display: "flex",
      gap: "12px",
      flexWrap: "wrap",
    },
    sellerField: { flex: 1, minWidth: "140px" },
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.wrapper}>
        <div style={styles.card}>
          {/* Header */}
          <div style={styles.cardHeader}>
            <h1 style={styles.headerTitle}>🏷️ Post a New Listing</h1>
            <p style={styles.headerSub}>Fill in the details to reach buyers on campus.</p>
          </div>

          {/* Form Body */}
          <div style={styles.body}>
            {error && <div style={styles.errorBox}>⚠️ {error}</div>}

            <form onSubmit={submitHandler}>
              {/* Product Title */}
              <div style={styles.mb}>
                <label style={styles.label}>Product Title *</label>
                <input
                  style={styles.input}
                  placeholder="What are you selling?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={120}
                />
              </div>

              {/* Price + Category */}
              <div style={{ ...styles.row, ...styles.mb }}>
                <div>
                  <label style={styles.label}>Price (₹) *</label>
                  <input
                    type="number"
                    style={styles.input}
                    placeholder="0"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={styles.label}>Category *</label>
                  <select
                    style={styles.input}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Condition */}
              <div style={styles.mb}>
                <label style={styles.label}>Product Condition *</label>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {CONDITIONS.map((cond) => (
                    <label
                      key={cond}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "9px 18px",
                        borderRadius: "10px",
                        border: `2px solid ${condition === cond ? "#fda085" : "#e5e7eb"}`,
                        background: condition === cond ? "#fff8f5" : "#f9fafb",
                        cursor: "pointer",
                        fontWeight: condition === cond ? 700 : 500,
                        color: condition === cond ? "#c25a2a" : "#374151",
                        fontSize: "0.88rem",
                        transition: "all 0.15s",
                      }}
                    >
                      <input
                        type="radio"
                        name="condition"
                        value={cond}
                        checked={condition === cond}
                        onChange={() => setCondition(cond)}
                        style={{ display: "none" }}
                      />
                      {cond === "New" ? "✨" : cond === "Like New" ? "👍" : "🔄"} {cond}
                    </label>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div style={styles.mb}>
                <label style={styles.label}>Product Description *</label>
                <textarea
                  style={{ ...styles.input, resize: "vertical", minHeight: "100px" }}
                  placeholder="Describe your item — condition, age, reason for selling, any defects…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={4}
                />
              </div>

              {/* Image Upload */}
              <div style={styles.mb}>
                <label style={styles.label}>
                  Product Images * &nbsp;
                  <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "#9ca3af" }}>
                    ({images.filter(img => img.serverUrl).length}/5 uploaded)
                  </span>
                </label>

                {images.length < 5 && (
                  <div
                    style={styles.uploadZone}
                    onClick={() => fileInputRef.current.click()}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#fda085";
                      e.currentTarget.style.background = "#fff8f5";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#d1d5db";
                      e.currentTarget.style.background = "#fafafa";
                    }}
                  >
                    <div style={styles.uploadIcon}>
                      {images.some(img => img.uploading) ? "⏳" : "📷"}
                    </div>
                    <p style={styles.uploadText}>
                      {images.some(img => img.uploading) ? "Uploading…" : "Click to upload images"}
                    </p>
                    <p style={styles.uploadHint}>
                      JPEG, PNG or WebP · Up to 5 photos
                    </p>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={handleImageSelect}
                />

                {/* Preview Grid */}
                {images.length > 0 && (
                  <div style={styles.previewGrid}>
                    {images.map((img, i) => (
                      <div key={i} style={{
                        ...styles.previewItem,
                        border: img.failed ? "2px solid #ef4444" : img.uploading ? "2px solid #fda085" : "none"
                      }}>
                        <img src={img.localUrl} alt={`Preview ${i + 1}`} style={styles.previewImg} />
                        {img.uploading && (
                          <div style={{
                            position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: "1.2rem"
                          }}>⏳</div>
                        )}
                        <button
                          type="button"
                          style={styles.removeBtn}
                          title="Remove image"
                          onClick={() => removeImage(i)}
                        >
                          ✕
                        </button>
                        {i === 0 && (
                          <span style={{
                            position: "absolute",
                            bottom: "4px",
                            left: "4px",
                            background: "rgba(0,0,0,0.5)",
                            color: "#fff",
                            fontSize: "0.6rem",
                            fontWeight: 700,
                            padding: "2px 5px",
                            borderRadius: "4px",
                          }}>
                            MAIN
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <hr style={styles.divider} />

              {/* Seller Info (auto-filled, read-only) */}
              <div style={styles.sellerSection}>
                <div style={styles.sellerTitle}>🙋 Seller Information (auto-filled)</div>
                <div style={styles.sellerRow}>
                  <div style={styles.sellerField}>
                    <label style={styles.label}>Seller Name</label>
                    <input
                      style={{ ...styles.input, ...styles.readOnly }}
                      value={sellerName}
                      readOnly
                    />
                  </div>
                  <div style={styles.sellerField}>
                    <label style={styles.label}>College Email</label>
                    <input
                      style={{ ...styles.input, ...styles.readOnly }}
                      value={sellerEmail}
                      readOnly
                    />
                  </div>
                  <div style={styles.sellerField}>
                    <label style={styles.label}>Contact Number (Editable)</label>
                    <input
                      style={styles.input}
                      value={sellerPhone}
                      onChange={(e) => setSellerPhone(e.target.value)}
                      placeholder="+91 XXX XX XXXX"
                    />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || images.some(img => img.uploading)}
                style={{
                  ...styles.submitBtn,
                  opacity: submitting || images.some(img => img.uploading) ? 0.7 : 1,
                  cursor: submitting || images.some(img => img.uploading) ? "not-allowed" : "pointer",
                }}
                onMouseEnter={(e) => {
                  if (!submitting && !images.some(img => img.uploading)) e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {submitting ? "⏳ Posting…" : "🚀 Post Listing Now"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}