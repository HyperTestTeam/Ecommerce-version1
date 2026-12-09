
import React, { useEffect, useMemo, useState } from "react";

import {
  ShoppingBag,
  Package,
  Trash2,
  ImagePlus,
  Save,
  X,
  CheckCircle2,
  ClipboardList,
  ArrowUpDown,
  Tag,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Upload,
  Images,
  Check,
} from "lucide-react";

import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../utils/store.js";

import "./StoreComponents.css";

const MIN_PRODUCT_IMAGES = 3;
const MAX_PRODUCT_IMAGES = 6;

const DEFAULT_PLATFORMS = [
  "ZayloPe",
  "Amazon",
  "Flipkart",
  "Meesho",
  "Myntra",
  "Ajio",
];

const ADD_PLATFORM_VALUE = "__add_new_platform__";

const categoryOptions = [
  "Fashion",
  "Footwear",
  "Electronics",
  "Home & Living",
  "Beauty",
  "Accessories",
  "Mobiles",
  "Kitchen",
];

const subcategoryOptions = {
  Fashion: ["Men", "Women", "Kids"],
  Footwear: ["Men", "Women", "Kids"],
  Electronics: ["Mobiles", "Laptops", "Headphones", "Cameras"],
  "Home & Living": ["Living Room", "Bedroom", "Kitchen", "Home Decor"],
  Beauty: ["Skincare", "Makeup", "Haircare", "Fragrance"],
  Accessories: ["Bags", "Watches", "Jewellery", "Sunglasses"],
  Mobiles: ["Smartphones", "Tablets", "Mobile Accessories"],
  Kitchen: ["Cookware", "Appliances", "Storage"],
};

// ==========================================
// PRODUCT HELPERS
// ==========================================

const getPrice = (product) =>
  Number(product?.selling_price || product?.present_price || 0);

const getActualPrice = (product) =>
  Number(product?.mrp || product?.actual_price || 0);

const getStock = (product) =>
  Number(product?.stock_quantity ?? product?.stock ?? 0);

const getDiscount = (product) => {
  const actual = getActualPrice(product);
  const selling = getPrice(product);

  return actual > selling && actual > 0
    ? Math.round(((actual - selling) / actual) * 100)
    : 0;
};

const getUploadedImageRecords = (product) =>
  Array.isArray(product?.product_images)
    ? product.product_images
    : [];

const getImages = (product) => {
  const urlImages = Array.isArray(product?.images)
    ? product.images
    : typeof product?.images === "string"
      ? product.images
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  const uploadedImages = getUploadedImageRecords(product)
    .map((item) => item?.image)
    .filter(Boolean);

  return [...new Set([...uploadedImages, ...urlImages])];
};

// ==========================================
// DATE & TIME HELPER
// ==========================================

const toDateTimeLocalValue = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 16);
};

const toISODateTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? ""
    : date.toISOString();
};

// ==========================================
// PRODUCT TYPE MAPPING
// ==========================================

const getProductType = (product) => {
  if (product?.product_type) {
    return product.product_type;
  }

  if (product?.is_best_seller) return "Best Seller";
  if (product?.is_trending) return "Trending";
  if (product?.is_flash_deal) return "Flash Deal";
  if (product?.is_today_top_deal) return "Top Deals Today";

  return "Regular Product";
};

const getProductTypeFlags = (type) => ({
  is_trending: type === "Trending",
  is_flash_deal: type === "Flash Deal",
  is_today_top_deal: type === "Top Deals Today",
  is_best_seller: type === "Best Seller",
});

// ==========================================
// EMPTY PRODUCT FORM
// ==========================================

const emptyProductForm = () => ({
  type: "Regular Product",

  product_name: "",
  description: "",

  imageUrls: "",
  newImages: [],
  existingImages: [],
  deletedImageIds: [],

  mrp: "",
  selling_price: "",

  category: "Fashion",
  subcategory: "Men",

  stock: "",
  fabric_type: "",
  sizes: "",

  affiliate_marketing: "No",
  product_url: "",

  affiliate_platform: "ZayloPe",
  commission_type: "Percentage",
  commission_value: "",

  custom_platforms: [],

  published: true,

  // Flash Deal fields
  flash_deal_price: "",
  flash_deal_start: "",
  flash_deal_end: "",
});

// ==========================================
// IMAGE HELPERS
// ==========================================

const getFormImageCount = (form) => {
  const existingCount = form.existingImages.length;
  const newCount = form.newImages.length;

  const urlCount = (form.imageUrls || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean).length;

  return existingCount + newCount + urlCount;
};

const getImagePreviewItems = (form) => {
  const existing = form.existingImages.map((item) => ({
    key: `existing-${item.id}`,
    src: item.image,
    kind: "existing",
    id: item.id,
  }));

  const added = form.newImages.map((item, index) => ({
    key: `new-${index}-${item.name}`,
    src: item.preview,
    kind: "new",
    index,
  }));

  const urls = (form.imageUrls || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map((url, index) => ({
      key: `url-${index}-${url}`,
      src: url,
      kind: "url",
      url,
    }));

  return [...existing, ...added, ...urls];
};

const makeProductId = () =>
  `ZAYLO-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

// ==========================================
// NORMALIZE PRODUCT FROM BACKEND
// ==========================================

const normalizeProduct = (product) => ({
  ...product,

  stock: getStock(product),

  fabric_type:
    product.quality_fabric_type ||
    product.fabric_type ||
    "",

  affiliate_marketing: product.affiliate_enabled
    ? "Yes"
    : "No",

  product_url: product.product_url || "",

  affiliate_platform: product.affiliate_platform || "ZayloPe",

  commission_type: product.commission_type || "Percentage",

  commission_value: product.commission_value ?? "",

  custom_platforms: Array.isArray(product.custom_platforms)
    ? product.custom_platforms
    : [],

  published: Boolean(product.status),

  status: Boolean(product.status),

  status_label: product.status
    ? "Published"
    : "Draft",

  type: getProductType(product),

  // Flash Deal fields
  flash_deal_price: product.flash_deal_price ?? "",
  flash_deal_start: product.flash_deal_start || "",
  flash_deal_end: product.flash_deal_end || "",
});

// ==========================================
// FORM DATA BUILDER
// ==========================================

function buildProductFormData(form, productId) {
  const data = new FormData();

  data.append("product_id", productId || makeProductId());
  data.append("product_name", form.product_name.trim());
  data.append("description", form.description.trim());
  data.append("category", form.category);
  data.append("subcategory", form.subcategory || "");

  data.append("mrp", String(Number(form.mrp)));
  data.append("selling_price", String(Number(form.selling_price)));
  data.append("stock_quantity", String(Number(form.stock)));

  data.append("quality_fabric_type", form.fabric_type.trim());
  data.append("sizes", form.sizes.trim());

  data.append("product_type", form.type);

  const affiliateEnabled = form.affiliate_marketing === "Yes";

  data.append("affiliate_enabled", String(affiliateEnabled));

  data.append(
    "product_url",
    affiliateEnabled ? form.product_url.trim() : ""
  );

  data.append(
    "affiliate_platform",
    affiliateEnabled ? (form.affiliate_platform || "").trim() : ""
  );

  data.append(
    "commission_type",
    form.commission_type || "Percentage"
  );

  data.append(
    "commission_value",
    String(
      affiliateEnabled
        ? Number(form.commission_value || 0)
        : 0
    )
  );

  data.append("status", String(Boolean(form.published)));

  const typeFlags = getProductTypeFlags(form.type);

  data.append("is_trending", String(typeFlags.is_trending));
  data.append("is_flash_deal", String(typeFlags.is_flash_deal));
  data.append("is_today_top_deal", String(typeFlags.is_today_top_deal));
  data.append("is_best_seller", String(typeFlags.is_best_seller));

  // Image URLs
  const imageUrls = (form.imageUrls || "")
    .split(/\r?\n|,/)
    .map((url) => url.trim())
    .filter(Boolean);

  data.append("images", imageUrls.join(","));

  // Uploaded images
  form.newImages.forEach((item) => {
    data.append("uploaded_images", item.file);
  });

  // Deleted image IDs
  if (form.deletedImageIds.length) {
    data.append(
      "delete_image_ids",
      form.deletedImageIds.join(",")
    );
  }

  // Flash Deal settings
  // These fields are sent only for Flash Deal products.
  data.append(
    "flash_deal_price",
    form.type === "Flash Deal"
      ? String(Number(form.flash_deal_price))
      : ""
  );

  data.append(
    "flash_deal_start",
    form.type === "Flash Deal"
      ? toISODateTime(form.flash_deal_start)
      : ""
  );

  data.append(
    "flash_deal_end",
    form.type === "Flash Deal"
      ? toISODateTime(form.flash_deal_end)
      : ""
  );

  return data;
}

// ==========================================
// FORM VALIDATION
// ==========================================

function validateProductForm(form) {
  const imageCount = getFormImageCount(form);

  if (imageCount < MIN_PRODUCT_IMAGES) {
    return `Please add at least ${MIN_PRODUCT_IMAGES} product images. Currently added: ${imageCount}.`;
  }

  if (imageCount > MAX_PRODUCT_IMAGES) {
    return `Maximum ${MAX_PRODUCT_IMAGES} images are allowed. Currently added: ${imageCount}.`;
  }

  if (!form.product_name.trim()) {
    return "Please enter product name.";
  }

  const actualPrice = Number(form.mrp);
  const sellingPrice = Number(form.selling_price);
  const stock = Number(form.stock);

  if (!Number.isFinite(actualPrice) || actualPrice <= 0) {
    return "Enter a valid actual price.";
  }

  if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
    return "Enter a valid present price.";
  }

  if (sellingPrice > actualPrice) {
    return "Present price cannot be greater than actual price.";
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return "Enter a valid stock quantity.";
  }

  // Flash Deal validation
  if (form.type === "Flash Deal") {
    const flashPrice = Number(form.flash_deal_price);

    if (
      !form.flash_deal_price ||
      !Number.isFinite(flashPrice) ||
      flashPrice <= 0
    ) {
      return "Please enter a valid Flash Deal price.";
    }

    if (flashPrice > actualPrice) {
      return "Flash Deal price cannot be greater than actual price.";
    }

    if (!form.flash_deal_start) {
      return "Please select Flash Deal start date and time.";
    }

    if (!form.flash_deal_end) {
      return "Please select Flash Deal end date and time.";
    }

    const startDate = new Date(form.flash_deal_start);
    const endDate = new Date(form.flash_deal_end);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return "Please select valid Flash Deal dates.";
    }

    if (endDate <= startDate) {
      return "Flash Deal end date must be later than start date.";
    }
  }

  if (form.affiliate_marketing === "Yes") {
    if (!form.product_url.trim()) {
      return "Please enter the affiliate product URL.";
    }

    try {
      const parsedUrl = new URL(form.product_url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return "Affiliate URL must start with http:// or https://.";
      }
    } catch {
      return "Please enter a valid affiliate product URL.";
    }

    if (!form.affiliate_platform?.trim()) {
      return "Please select an affiliate platform.";
    }

    if (!["Percentage", "Fixed"].includes(form.commission_type)) {
      return "Please select a valid commission type.";
    }

    const commission = Number(form.commission_value);

    if (!Number.isFinite(commission) || commission <= 0) {
      return "Commission value must be greater than 0.";
    }

    if (
      form.commission_type === "Percentage" &&
      commission > 100
    ) {
      return "Percentage commission cannot exceed 100%.";
    }
  }

  return "";
}

// ==========================================
// IMAGE PREVIEW
// ==========================================

function ImagePreviewGrid({ form, onRemove }) {
  const images = getImagePreviewItems(form);

  if (!images.length) return null;

  return (
    <div className="store-image-preview-grid">
      {images.map((item, index) => (
        <div className="store-image-preview" key={item.key}>
          <img
            src={item.src}
            alt={`Product preview ${index + 1}`}
          />

          <span>
            {index === 0 ? "Main image" : `Image ${index + 1}`}
          </span>

          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`Remove image ${index + 1}`}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ==========================================
// ADD IMAGE FILES
// ==========================================

function addFilesToForm(form, files) {
  const currentCount = getFormImageCount(form);
  const remaining = MAX_PRODUCT_IMAGES - currentCount;

  if (files.length > remaining) {
    throw new Error(
      `You can add only ${remaining} more image(s). Maximum is ${MAX_PRODUCT_IMAGES}.`
    );
  }

  const validFiles = files.filter((file) =>
    file.type.startsWith("image/")
  );

  if (validFiles.length !== files.length) {
    throw new Error("Please select image files only.");
  }

  const newImages = validFiles.map((file) => ({
    file,
    name: file.name,
    preview: URL.createObjectURL(file),
  }));

  return {
    ...form,
    newImages: [...form.newImages, ...newImages],
  };
}

// ==========================================
// REMOVE IMAGE
// ==========================================

function removeImageFromForm(form, item) {
  if (item.kind === "existing") {
    return {
      ...form,

      existingImages: form.existingImages.filter(
        (image) => image.id !== item.id
      ),

      deletedImageIds: [
        ...form.deletedImageIds,
        item.id,
      ],
    };
  }

  if (item.kind === "new") {
    const removed = form.newImages[item.index];

    if (removed?.preview) {
      URL.revokeObjectURL(removed.preview);
    }

    return {
      ...form,

      newImages: form.newImages.filter(
        (_, index) => index !== item.index
      ),
    };
  }

  return {
    ...form,

    imageUrls: form.imageUrls
      .split(/\r?\n|,/)
      .map((url) => url.trim())
      .filter((url) => url !== item.url)
      .join("\n"),
  };
}

// ==========================================
// FORM CONVERSION FOR EDIT
// ==========================================

function productToForm(product) {
  const uploadedImages = getUploadedImageRecords(product).map(
    (item) => ({
      id: item.id,
      image: item.image,
    })
  );

  const urlImages = Array.isArray(product.images)
    ? product.images
    : typeof product.images === "string"
      ? product.images
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

  return {
    ...emptyProductForm(),

    type: getProductType(product),

    product_name: product.product_name || "",
    description: product.description || "",

    existingImages: uploadedImages,
    imageUrls: urlImages.join("\n"),

    mrp: String(getActualPrice(product) || ""),
    selling_price: String(getPrice(product) || ""),

    category: product.category || "Fashion",

    subcategory:
      product.subcategory ||
      subcategoryOptions[product.category]?.[0] ||
      "",

    stock: String(getStock(product)),

    fabric_type:
      product.quality_fabric_type ||
      product.fabric_type ||
      "",

    sizes: Array.isArray(product.sizes)
      ? product.sizes.join(", ")
      : product.sizes || "",

    affiliate_marketing: product.affiliate_enabled
      ? "Yes"
      : "No",

    product_url: product.product_url || "",

    affiliate_platform: product.affiliate_platform || "ZayloPe",

    commission_type: product.commission_type || "Percentage",

    commission_value: product.commission_value ?? "",

    custom_platforms: [],

    published: Boolean(product.status),

    // Load Flash Deal settings from backend
    flash_deal_price: product.flash_deal_price ?? "",
    flash_deal_start: toDateTimeLocalValue(product.flash_deal_start),
    flash_deal_end: toDateTimeLocalValue(product.flash_deal_end),
  };
}

// ==========================================
// SHARED FORM FIELD HANDLERS
// ==========================================

function useProductFormHandlers(setForm, setError) {
  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((old) => ({
      ...old,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const updateCategory = (event) => {
    const category = event.target.value;

    setForm((old) => ({
      ...old,
      category,
      subcategory: subcategoryOptions[category]?.[0] || "",
    }));

    setError("");
  };

  const addImages = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    try {
      setForm((old) => addFilesToForm(old, files));
      setError("");
    } catch (error) {
      setError(error.message);
    }

    event.target.value = "";
  };

  const removeImage = (item) => {
    setForm((old) => removeImageFromForm(old, item));
    setError("");
  };

  return {
    updateField,
    updateCategory,
    addImages,
    removeImage,
  };
}

// ==========================================
// BRAND
// ==========================================

export function Brand({ light = false }) {
  return (
    <div className={`store-brand ${light ? "store-brand-light" : ""}`}>
      <span className="store-brand-icon">
        <ShoppingBag size={18} />
      </span>

      <span className="store-brand-name">ZAYLO</span>
    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

export function Stat({ icon: Icon, label, value, change }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>

        <i>
          {Icon ? <Icon size={17} /> : <Package size={17} />}
        </i>
      </div>

      <strong>{value}</strong>
      <small>{change}</small>
    </article>
  );
}

// ==========================================
// PRODUCT TYPE OPTIONS
// ==========================================

function ProductTypeOptions() {
  return (
    <>
      <option value="Regular Product">Regular Product</option>
      <option value="New Arrival">New Arrival</option>
      <option value="Trending">Trending</option>
      <option value="Flash Deal">Flash Deal</option>
      <option value="Top Deals Today">Top Deals Today</option>
      <option value="Best Seller">Best Seller</option>
    </>
  );
}

// ==========================================
// FLASH DEAL FORM FIELDS
// ==========================================

function FlashDealFields({ form, updateField }) {
  if (form.type !== "Flash Deal") return null;

  return (
    <div className="store-form-field store-form-span-2 store-flash-deal-fields">
      <div className="store-flash-deal-heading">
        <div>
          <b>Flash Deal Settings</b>
          <small>
            Set a special price and schedule for this limited-time deal.
          </small>
        </div>

        <Tag size={20} />
      </div>

      <div className="store-form-grid">
        <label className="store-form-field">
          <span>Flash Deal Price (₹) *</span>

          <input
            type="number"
            name="flash_deal_price"
            min="0.01"
            step="0.01"
            value={form.flash_deal_price}
            onChange={updateField}
            placeholder="Example: 999"
            required
          />

          <small>
            Special price customers pay during the Flash Deal.
          </small>
        </label>

        <label className="store-form-field">
          <span>Flash Deal Start Date & Time *</span>

          <input
            type="datetime-local"
            name="flash_deal_start"
            value={form.flash_deal_start}
            onChange={updateField}
            required
          />

          <small>When should this deal become active?</small>
        </label>

        <label className="store-form-field">
          <span>Flash Deal End Date & Time *</span>

          <input
            type="datetime-local"
            name="flash_deal_end"
            value={form.flash_deal_end}
            onChange={updateField}
            min={form.flash_deal_start || undefined}
            required
          />

          <small>When should this deal expire?</small>
        </label>
      </div>
    </div>
  );
}

// ==========================================
// AFFILIATE MARKETING
// ==========================================

function AffiliateMarketingFields({ form, setForm }) {
  const [showAddPlatform, setShowAddPlatform] = useState(false);
  const [newPlatform, setNewPlatform] = useState("");

  const customPlatforms = Array.isArray(form.custom_platforms)
    ? form.custom_platforms
    : [];

  const platforms = [
    ...new Set([
      ...DEFAULT_PLATFORMS,
      ...customPlatforms,
      ...(form.affiliate_platform ? [form.affiliate_platform] : []),
    ]),
  ];

  const update = (field, value) => {
    setForm((old) => ({
      ...old,
      [field]: value,
    }));
  };

  const handlePlatformChange = (value) => {
    if (value === ADD_PLATFORM_VALUE) {
      setShowAddPlatform(true);
      setNewPlatform("");
      return;
    }

    update("affiliate_platform", value);
    setShowAddPlatform(false);
  };

  const addPlatform = () => {
    const name = newPlatform.trim();

    if (!name) return;

    const existingPlatform = platforms.find(
      (platform) =>
        platform.toLowerCase() === name.toLowerCase()
    );

    const selectedPlatform = existingPlatform || name;

    update("affiliate_platform", selectedPlatform);

    if (!existingPlatform) {
      setForm((old) => ({
        ...old,
        custom_platforms: [
          ...(old.custom_platforms || []),
          selectedPlatform,
        ],
      }));
    }

    setNewPlatform("");
    setShowAddPlatform(false);
  };

  const cancelAddPlatform = () => {
    setNewPlatform("");
    setShowAddPlatform(false);

    if (!form.affiliate_platform) {
      update("affiliate_platform", "ZayloPe");
    }
  };

  return (
    <div className="store-form-field store-form-span-2 store-affiliate-manager">
      <label className="store-affiliate-enable">
        <span>Affiliate Marketing</span>

        <select
          name="affiliate_marketing"
          value={form.affiliate_marketing}
          onChange={(event) =>
            update("affiliate_marketing", event.target.value)
          }
        >
          <option value="No">No</option>
          <option value="Yes">Yes</option>
        </select>
      </label>

      {form.affiliate_marketing === "Yes" && (
        <div className="store-affiliate-details">
          <label className="store-form-field">
            <span>Affiliate Product URL *</span>

            <input
              type="url"
              value={form.product_url}
              onChange={(event) =>
                update("product_url", event.target.value)
              }
              placeholder="https://example.com/product-link"
              required
            />

            <small>Enter the product or affiliate link.</small>
          </label>

          <div className="store-form-grid store-affiliate-commission-grid">
            <div className="store-form-field">
              <label htmlFor="affiliate-platform">
                Affiliate Platform *
              </label>

              <select
                id="affiliate-platform"
                value={form.affiliate_platform || "ZayloPe"}
                onChange={(event) =>
                  handlePlatformChange(event.target.value)
                }
              >
                {platforms.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}

                <option value={ADD_PLATFORM_VALUE}>
                  + Add New Platform
                </option>
              </select>

              <small>Select the affiliate platform.</small>

              {showAddPlatform && (
                <div className="store-add-platform-box">
                  <input
                    type="text"
                    value={newPlatform}
                    onChange={(event) =>
                      setNewPlatform(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addPlatform();
                      }

                      if (event.key === "Escape") {
                        cancelAddPlatform();
                      }
                    }}
                    placeholder="Enter new platform name"
                    autoFocus
                  />

                  <div className="store-add-platform-actions">
                    <button
                      type="button"
                      onClick={addPlatform}
                      disabled={!newPlatform.trim()}
                    >
                      <Check size={15} />
                      Add Platform
                    </button>

                    <button
                      type="button"
                      onClick={cancelAddPlatform}
                    >
                      <X size={15} />
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <label className="store-form-field">
              <span>Commission Type *</span>

              <select
                name="commission_type"
                value={form.commission_type || "Percentage"}
                onChange={(event) =>
                  update("commission_type", event.target.value)
                }
              >
                <option value="Percentage">Percentage (%)</option>
                <option value="Fixed">Fixed Amount (₹)</option>
              </select>

              <small>
                Choose percentage-based or fixed commission.
              </small>
            </label>

            <label className="store-form-field">
              <span>
                {form.commission_type === "Fixed"
                  ? "Commission Amount (₹) *"
                  : "Commission Percentage (%) *"}
              </span>

              <input
                type="number"
                min="0.01"
                max={
                  form.commission_type === "Percentage"
                    ? "100"
                    : undefined
                }
                step="0.01"
                value={form.commission_value}
                onChange={(event) =>
                  update("commission_value", event.target.value)
                }
                placeholder={
                  form.commission_type === "Fixed"
                    ? "Example: 250"
                    : "Example: 10"
                }
                required
              />

              <small>
                {form.commission_type === "Fixed"
                  ? "Enter the fixed commission amount in rupees."
                  : "Enter commission percentage between 0 and 100."}
              </small>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// ADD PRODUCT FORM
// ==========================================

export function ProductDetailsForm({
  user,
  creatorRole = "admin",
  onSubmitted,
}) {
  const [form, setForm] = useState(emptyProductForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [savedProduct, setSavedProduct] = useState(null);

  const {
    updateField,
    updateCategory,
    addImages,
    removeImage,
  } = useProductFormHandlers(setForm, setError);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validateProductForm(form);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const formData = buildProductFormData(form);
      const product = await createProduct(formData);

      setSavedProduct(normalizeProduct(product));

      form.newImages.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });

      setForm(emptyProductForm());
      setShowSuccess(true);
    } catch (saveError) {
      console.error("Product create error:", saveError);

      setError(
        saveError.message || "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  const goToProducts = () => {
    setShowSuccess(false);

    if (typeof onSubmitted === "function") {
      onSubmitted(savedProduct);
    }
  };

  const imageCount = getFormImageCount(form);

  return (
    <section className="admin-panel full-panel store-product-form-panel">
      <div className="store-component-heading">
        <div>
          <span className="eyebrow">PRODUCT MANAGEMENT</span>
          <h2>Add a new product</h2>

          <p>
            Enter product information and publish it to your storefront.
          </p>
        </div>

        <span className="store-form-heading-icon">
          <ImagePlus size={21} />
        </span>
      </div>

      <form className="store-product-form" onSubmit={handleSubmit}>
        <div className="store-form-grid">
          <label className="store-form-field">
            <span>Product Type *</span>

            <select
              name="type"
              value={form.type}
              onChange={updateField}
              required
            >
              <ProductTypeOptions />
            </select>
          </label>

          <label className="store-form-field">
            <span>Product name *</span>

            <input
              name="product_name"
              value={form.product_name}
              onChange={updateField}
              placeholder="Enter product name"
              maxLength={200}
              required
            />
          </label>

          <label className="store-form-field">
            <span>Category *</span>

            <select
              name="category"
              value={form.category}
              onChange={updateCategory}
              required
            >
              {categoryOptions.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="store-form-field">
            <span>Subcategory *</span>

            <select
              name="subcategory"
              value={form.subcategory}
              onChange={updateField}
              required
            >
              {(subcategoryOptions[form.category] || []).map(
                (item) => (
                  <option key={item}>{item}</option>
                )
              )}
            </select>
          </label>

          {/* PRODUCT IMAGES */}

          <div className="store-form-field store-form-span-2 store-image-manager">
            <span>
              Product images * (Minimum {MIN_PRODUCT_IMAGES}, Maximum{" "}
              {MAX_PRODUCT_IMAGES})
            </span>

            <label className="store-image-upload">
              <Upload size={19} />
              <b>Choose product images</b>

              <small>
                JPG, PNG or WEBP. Original image files upload to the backend.
              </small>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={addImages}
                disabled={imageCount >= MAX_PRODUCT_IMAGES}
              />
            </label>

            <label className="store-form-field store-image-url-field">
              <span>Add image URLs</span>

              <textarea
                name="imageUrls"
                value={form.imageUrls}
                onChange={updateField}
                rows={3}
                placeholder="Paste image URLs (one per line or comma separated)"
              />
            </label>

            <div className="store-image-count">
              Images added: <b>{imageCount}/{MAX_PRODUCT_IMAGES}</b>

              <small>
                Add at least {MIN_PRODUCT_IMAGES} images to save this product.
              </small>
            </div>

            <ImagePreviewGrid form={form} onRemove={removeImage} />

            <small>
              You can combine uploaded images and image URLs.
            </small>
          </div>

          {/* DESCRIPTION */}

          <label className="store-form-field store-form-span-2">
            <span>Description</span>

            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Write product description"
              rows={4}
            />
          </label>

          {/* PRICES */}

          <label className="store-form-field">
            <span>Actual price (₹) *</span>

            <input
              name="mrp"
              type="number"
              min="0.01"
              step="0.01"
              value={form.mrp}
              onChange={updateField}
              placeholder="Example: 1999"
              required
            />
          </label>

          <label className="store-form-field">
            <span>Present price (₹) *</span>

            <input
              name="selling_price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.selling_price}
              onChange={updateField}
              placeholder="Example: 1499"
              required
            />
          </label>

          {/* FLASH DEAL FIELDS */}

          <FlashDealFields
            form={form}
            updateField={updateField}
          />

          {/* STOCK */}

          <label className="store-form-field">
            <span>Stock quantity *</span>

            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={updateField}
              placeholder="Available quantity"
              required
            />
          </label>

          <label className="store-form-field">
            <span>Fabric / quality type</span>

            <input
              name="fabric_type"
              value={form.fabric_type}
              onChange={updateField}
              placeholder="Example: Cotton"
            />
          </label>

          <label className="store-form-field">
            <span>Available sizes</span>

            <input
              name="sizes"
              value={form.sizes}
              onChange={updateField}
              placeholder="S, M, L, XL"
            />

            <small>Separate sizes with commas.</small>
          </label>

          <AffiliateMarketingFields form={form} setForm={setForm} />

          {/* PUBLISH */}

          <label className="store-publish-field store-form-span-2">
            <input
              name="published"
              type="checkbox"
              checked={form.published}
              onChange={updateField}
            />

            <span>
              <b>Publish to Website</b>

              <small>
                Enabled products can be shown in the customer storefront.
              </small>
            </span>
          </label>
        </div>

        {error && (
          <p className="store-form-message store-form-error" role="alert">
            {error}
          </p>
        )}

        <div className="store-form-actions">
          <button className="add-product" type="submit" disabled={saving}>
            <Save size={15} />
            {saving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </form>

      {/* SUCCESS MODAL */}

      {showSuccess && (
        <div className="store-success-overlay" role="presentation">
          <section
            className="store-success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-success-title"
          >
            <button
              type="button"
              className="store-success-close"
              onClick={() => setShowSuccess(false)}
              aria-label="Close success message"
            >
              <X size={18} />
            </button>

            <div className="store-success-icon">
              <CheckCircle2 size={34} />
            </div>

            <span className="eyebrow">PRODUCT MANAGEMENT</span>

            <h2 id="store-success-title">
              Product saved successfully!
            </h2>

            <p>
              <strong>{savedProduct?.product_name}</strong> has been saved
              to the database as a{" "}
              {savedProduct?.published ? "published product" : "draft"}.
            </p>

            <div className="store-success-actions">
              <button
                type="button"
                className="store-success-secondary"
                onClick={() => setShowSuccess(false)}
              >
                Add Another Product
              </button>

              <button
                type="button"
                className="add-product"
                onClick={goToProducts}
              >
                View Products <ChevronRight size={16} />
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

// ==========================================
// PRODUCT ACTIVITY
// ==========================================

export function AdminProductSubmissions({
  title = "Product activity",
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active) {
          setProducts(
            Array.isArray(data) ? data.map(normalizeProduct) : []
          );
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="admin-panel full-panel">
      <div className="store-component-heading">
        <div>
          <span className="eyebrow">STORE ACTIVITY</span>
          <h2>{title}</h2>

          <p>Products currently saved in the database.</p>
        </div>

        <span className="store-form-heading-icon">
          <ClipboardList size={21} />
        </span>
      </div>

      {loading ? (
        <div className="store-empty-state">
          <Package size={28} />
          <b>Loading products...</b>
        </div>
      ) : error ? (
        <p className="store-form-message store-form-error">{error}</p>
      ) : products.length === 0 ? (
        <div className="store-empty-state">
          <Package size={28} />
          <b>No products yet</b>

          <span>
            Products added from Product Details will appear here.
          </span>
        </div>
      ) : (
        <div className="store-product-list">
          {products.map((product) => {
            const images = getImages(product);

            return (
              <article
                className="store-product-row"
                key={product.product_id}
              >
                <div className="store-product-row-image">
                  {images[0] ? (
                    <img
                      src={images[0]}
                      alt={product.product_name || "Product"}
                    />
                  ) : (
                    <Package size={20} />
                  )}
                </div>

                <div className="store-product-row-info">
                  <b>{product.product_name || "Untitled Product"}</b>

                  <span>
                    {product.category} · {product.subcategory}
                  </span>

                  <small>
                    ₹{getPrice(product).toLocaleString("en-IN")} · Stock:{" "}
                    {getStock(product)} · {images.length} image(s)
                  </small>
                </div>

                <span className="status-pill">
                  {product.status_label}
                </span>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ==========================================
// ADMIN PRODUCT CARD
// ==========================================

function AdminProductCard({
  product,
  onDelete,
  onEdit,
  confirming = false,
}) {
  const discount = getDiscount(product);
  const images = getImages(product);

  return (
    <article className="admin-product-card">
      <div className="admin-product-card-image">
        {images[0] ? (
          <img
            src={images[0]}
            alt={product.product_name || "Product"}
          />
        ) : (
          <div className="admin-product-no-image">
            <Package size={36} />
            <span>No image</span>
          </div>
        )}

        <span className="admin-product-type">
          {product.type || "Regular Product"}
        </span>

        {discount > 0 && (
          <span className="admin-product-discount">
            {discount}% OFF
          </span>
        )}

        {images.length > 1 && (
          <span className="admin-product-image-count">
            <Images size={12} /> {images.length} photos
          </span>
        )}
      </div>

      <div className="admin-product-card-body">
        <div className="admin-product-card-category">
          <Tag size={12} />

          {product.category || "Uncategorized"}

          {product.subcategory && ` / ${product.subcategory}`}
        </div>

        <h3>{product.product_name || "Untitled Product"}</h3>

        <p className="admin-product-description">
          {product.description || "No description added."}
        </p>

        <div className="admin-product-prices">
          <strong>
            ₹{getPrice(product).toLocaleString("en-IN")}
          </strong>

          {getActualPrice(product) > getPrice(product) && (
            <del>
              ₹{getActualPrice(product).toLocaleString("en-IN")}
            </del>
          )}
        </div>

        {product.type === "Flash Deal" && (
          <div className="admin-product-flash-info">
            <b>Flash Deal Price: ₹{Number(product.flash_deal_price || 0).toLocaleString("en-IN")}</b>
            <small>
              Ends: {product.flash_deal_end
                ? new Date(product.flash_deal_end).toLocaleString("en-IN")
                : "Not scheduled"}
            </small>
          </div>
        )}

        <div className="admin-product-meta">
          <span>
            Stock: <b>{getStock(product)}</b>
          </span>

          <span>
            {product.quality_fabric_type ||
              product.fabric_type ||
              "Fabric not specified"}
          </span>
        </div>

        <div className="admin-product-card-footer">
          <span
            className={`admin-product-status ${
              product.status ? "published" : "draft"
            }`}
          >
            <i />
            {product.status_label}
          </span>

          <div className="admin-product-card-actions">
            <button
              type="button"
              className="admin-product-edit"
              onClick={onEdit}
            >
              <Pencil size={14} /> Edit
            </button>

            <button
              type="button"
              className={`admin-product-delete ${
                confirming ? "confirming" : ""
              }`}
              onClick={onDelete}
              aria-label={
                confirming
                  ? "Confirm product deletion"
                  : `Delete ${product.product_name || "product"}`
              }
              title={confirming ? "Confirm delete" : "Delete product"}
            >
              {confirming ? (
                <CheckCircle2 size={16} />
              ) : (
                <Trash2 size={16} />
              )}

              {confirming ? "Confirm" : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ==========================================
// EDIT PRODUCT MODAL
// ==========================================

function EditProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(() => productToForm(product));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const {
    updateField,
    updateCategory,
    addImages,
    removeImage,
  } = useProductFormHandlers(setForm, setError);

  useEffect(() => {
    return () => {
      form.newImages.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });
    };
  }, [form.newImages]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validateProductForm(form);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const formData = buildProductFormData(
        form,
        product.product_id
      );

      const updated = await updateProduct(
        product.product_id,
        formData
      );

      onSave(normalizeProduct(updated));
    } catch (saveError) {
      console.error("Product update error:", saveError);

      setError(
        saveError.message || "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  const imageCount = getFormImageCount(form);

  return (
    <div
      className="store-edit-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="store-edit-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="store-edit-title"
      >
        <div className="store-edit-heading">
          <div>
            <span className="eyebrow">INVENTORY MANAGEMENT</span>
            <h2 id="store-edit-title">Edit product</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit form"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="store-edit-grid">
            <label className="store-form-field">
              <span>Product name *</span>

              <input
                name="product_name"
                value={form.product_name}
                onChange={updateField}
                required
              />
            </label>

            <label className="store-form-field">
              <span>Product type</span>

              <select
                name="type"
                value={form.type}
                onChange={updateField}
              >
                <ProductTypeOptions />
              </select>
            </label>

            <label className="store-form-field">
              <span>Category</span>

              <select
                name="category"
                value={form.category}
                onChange={updateCategory}
              >
                {categoryOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="store-form-field">
              <span>Subcategory</span>

              <select
                name="subcategory"
                value={form.subcategory}
                onChange={updateField}
              >
                {(subcategoryOptions[form.category] || []).map(
                  (item) => (
                    <option key={item}>{item}</option>
                  )
                )}
              </select>
            </label>

            <label className="store-form-field">
              <span>Actual price (₹) *</span>

              <input
                name="mrp"
                type="number"
                min="0.01"
                step="0.01"
                value={form.mrp}
                onChange={updateField}
                required
              />
            </label>

            <label className="store-form-field">
              <span>Present price (₹) *</span>

              <input
                name="selling_price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.selling_price}
                onChange={updateField}
                required
              />
            </label>

            {/* FLASH DEAL FIELDS */}

            <FlashDealFields
              form={form}
              updateField={updateField}
            />

            <label className="store-form-field">
              <span>Stock *</span>

              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={updateField}
                required
              />
            </label>

            <label className="store-form-field">
              <span>Fabric / quality</span>

              <input
                name="fabric_type"
                value={form.fabric_type}
                onChange={updateField}
              />
            </label>

            <label className="store-form-field store-form-span-2">
              <span>Description</span>

              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={updateField}
              />
            </label>

            <label className="store-form-field">
              <span>Available sizes</span>

              <input
                name="sizes"
                value={form.sizes}
                onChange={updateField}
                placeholder="S, M, L, XL"
              />
            </label>

            <AffiliateMarketingFields form={form} setForm={setForm} />

            {/* EDIT PRODUCT IMAGES */}

            <div className="store-form-field store-form-span-2 store-image-manager">
              <span>
                Product images * (Minimum {MIN_PRODUCT_IMAGES}, Maximum{" "}
                {MAX_PRODUCT_IMAGES})
              </span>

              <label className="store-image-upload compact">
                <Upload size={17} />
                <b>Add more images</b>

                <small>Select images from your computer</small>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={addImages}
                  disabled={imageCount >= MAX_PRODUCT_IMAGES}
                />
              </label>

              <label className="store-form-field store-image-url-field">
                <span>Image URLs</span>

                <textarea
                  name="imageUrls"
                  value={form.imageUrls}
                  onChange={updateField}
                  rows={3}
                  placeholder="Paste image URLs (one per line or comma separated)"
                />
              </label>

              <div className="store-image-count">
                Images added: <b>{imageCount}/{MAX_PRODUCT_IMAGES}</b>

                <small>
                  At least {MIN_PRODUCT_IMAGES} images are required.
                </small>
              </div>

              <ImagePreviewGrid form={form} onRemove={removeImage} />
            </div>

            {/* PUBLISH STATUS */}

            <label className="store-publish-field store-form-span-2">
              <input
                name="published"
                type="checkbox"
                checked={form.published}
                onChange={updateField}
              />

              <span>
                <b>Publish to Website</b>

                <small>Uncheck to save as draft.</small>
              </span>
            </label>
          </div>

          {error && (
            <p className="store-form-message store-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="store-edit-actions">
            <button
              type="button"
              className="store-edit-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              className="add-product"
              type="submit"
              disabled={saving}
            >
              <Save size={15} />
              {saving ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

// ==========================================
// ALL PRODUCTS - ADMIN CRUD
// ==========================================

export function CustomerProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sortOrder, setSortOrder] = useState("ascending");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const pageSize = 6;

  const loadProducts = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const data = await fetchProducts();

      setProducts(
        Array.isArray(data) ? data.map(normalizeProduct) : []
      );
    } catch (error) {
      setLoadError(
        error.message || "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = products.filter(
    (product) =>
      categoryFilter === "All Categories" ||
      product.category === categoryFilter
  );

  const sortedProducts = useMemo(
    () =>
      [...filteredProducts].sort((a, b) => {
        const diff = getPrice(a) - getPrice(b);

        return sortOrder === "ascending" ? diff : -diff;
      }),
    [filteredProducts, sortOrder]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(sortedProducts.length / pageSize)
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;

  const visibleProducts = sortedProducts.slice(
    startIndex,
    startIndex + pageSize
  );

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) =>
      Math.max(
        1,
        Math.min(currentPage - 2, totalPages - 4)
      ) + index
  );

  const handleDelete = async (target) => {
    if (!target?.product_id) {
      setNotice("Product ID is missing.");
      return;
    }

    setDeleting(true);
    setNotice("");

    try {
      await deleteProduct(target.product_id);

      setProducts((old) =>
        old.filter(
          (product) =>
            product.product_id !== target.product_id
        )
      );

      setConfirmDelete(null);
      setNotice("Product deleted successfully.");
    } catch (error) {
      setNotice(
        error.message || "Unable to delete product."
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleEditSave = (updatedProduct) => {
    setProducts((old) =>
      old.map((product) =>
        product.product_id === updatedProduct.product_id
          ? updatedProduct
          : product
      )
    );

    setEditingProduct(null);
    setNotice("Product updated successfully.");
  };

  const handleCategoryChange = (event) => {
    setCategoryFilter(event.target.value);
    setCurrentPage(1);
    setConfirmDelete(null);
  };

  const handleSortChange = (event) => {
    setSortOrder(event.target.value);
    setCurrentPage(1);
  };

  return (
    <section className="admin-panel full-panel admin-products-panel">
      <div className="store-component-heading">
        <div>
          <span className="eyebrow">INVENTORY MANAGEMENT</span>
          <h2>All Products</h2>

          <p>
            Manage your products, prices, stock and publishing status.
          </p>
        </div>

        <span className="store-form-heading-icon">
          <ShoppingBag size={21} />
        </span>
      </div>

      {/* TOOLBAR */}

      <div className="admin-products-toolbar">
        <label className="admin-category-filter">
          <span>Category</span>

          <select
            value={categoryFilter}
            onChange={handleCategoryChange}
          >
            <option>All Categories</option>

            {categoryOptions.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="admin-price-sort">
          <span>
            <ArrowUpDown size={15} /> Sort by price
          </span>

          <select
            value={sortOrder}
            onChange={handleSortChange}
          >
            <option value="ascending">Low to High</option>
            <option value="descending">High to Low</option>
          </select>
        </label>
      </div>

      {/* RESULT COUNT */}

      <div className="admin-products-result-count">
        Showing {visibleProducts.length ? startIndex + 1 : 0}–
        {Math.min(startIndex + pageSize, sortedProducts.length)}{" "}
        of {sortedProducts.length} products
      </div>

      {notice && (
        <p
          className="store-form-message store-form-success"
          role="status"
        >
          {notice}
        </p>
      )}

      {loadError && (
        <p
          className="store-form-message store-form-error"
          role="alert"
        >
          {loadError}

          <button type="button" onClick={loadProducts}>
            Retry
          </button>
        </p>
      )}

      {/* PRODUCT LIST */}

      {loading ? (
        <div className="store-empty-state">
          <Package size={28} />
          <b>Loading products from database...</b>
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="store-empty-state">
          <Package size={28} />

          <b>
            {products.length === 0
              ? "No products added yet"
              : "No products in this category"}
          </b>

          <span>
            {products.length === 0
              ? "Open Product Details to add your first product."
              : "Choose another category to see more products."}
          </span>
        </div>
      ) : (
        <div className="admin-products-grid">
          {visibleProducts.map((product, index) => {
            const key =
              product.product_id ||
              `${product.product_name || "product"}-${startIndex + index}`;

            const confirming = confirmDelete === key;

            return (
              <AdminProductCard
                key={key}
                product={product}
                confirming={confirming}
                onEdit={() => {
                  setEditingProduct(product);
                  setConfirmDelete(null);
                }}
                onDelete={() => {
                  if (confirming) {
                    handleDelete(product);
                  } else {
                    setConfirmDelete(key);
                    setNotice("");
                  }
                }}
              />
            );
          })}
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {confirmDelete && (
        <div className="admin-delete-hint">
          {deleting
            ? "Deleting product..."
            : "Delete this product? Click its Delete button again to confirm."}

          <button
            type="button"
            onClick={() => setConfirmDelete(null)}
            disabled={deleting}
          >
            Cancel
          </button>
        </div>
      )}

      {/* PAGINATION */}

      {sortedProducts.length > pageSize && (
        <nav
          className="admin-products-pagination"
          aria-label="Product pages"
        >
          <button
            type="button"
            className="admin-page-arrow"
            disabled={currentPage === 1}
            onClick={() =>
              setCurrentPage((page) => Math.max(1, page - 1))
            }
          >
            <ChevronLeft size={16} /> Previous
          </button>

          <div className="admin-page-numbers">
            {pageNumbers.map((page) => (
              <button
                type="button"
                key={page}
                className={currentPage === page ? "active" : ""}
                aria-current={
                  currentPage === page ? "page" : undefined
                }
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="admin-page-arrow"
            disabled={currentPage === totalPages}
            onClick={() =>
              setCurrentPage((page) =>
                Math.min(totalPages, page + 1)
              )
            }
          >
            Next <ChevronRight size={16} />
          </button>
        </nav>
      )}

      {/* EDIT MODAL */}

      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={handleEditSave}
        />
      )}
    </section>
  );
}
