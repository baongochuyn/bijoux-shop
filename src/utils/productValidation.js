/**
 * Product form validation for the admin console.
 *
 * Two levels of feedback, mirroring a real back-office:
 *   • ERRORS   — block submission (returned as `errors` keyed by field).
 *   • WARNINGS — advisory, non-blocking (returned as `warnings[]`), e.g. a
 *                thin margin or a stock/statut mismatch.
 *
 * Every message is in French and each validator returns `null` when valid,
 * or a human-readable string otherwise — same convention as utils/validation.js.
 */
import { CATEGORIES, CATEGORY_META, PRODUCT_STATUS, categoryCode, materialCode } from '../data/products.js';

export { categoryCode, materialCode };

export const MAX_IMAGES = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 Mo
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const SKU_RE = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const MONEY_RE = /^\d+(?:\.\d{1,2})?$/;

/* ------------------------------------------------------------------ *
 * Numeric helpers
 * ------------------------------------------------------------------ */

/** Normalise a user-typed amount ("1 250,90" → "1250.90") for parsing/tests. */
export function normalizeAmount(v) {
  return String(v ?? '').trim().replace(/\s/g, '').replace(',', '.');
}

export function parseAmount(v) {
  const n = Number(normalizeAmount(v));
  return Number.isFinite(n) ? n : NaN;
}

const isBlank = (v) => v == null || String(v).trim() === '';

/* ------------------------------------------------------------------ *
 * SKU helpers — SKU = [LOAI]-[MATIERE]-[ID]  (ex. COL-ORR-001)
 * ------------------------------------------------------------------ */

/** Next sequence number for a category, zero-padded to 3 digits. */
export function nextSkuSeq(products = [], category) {
  const code = categoryCode(category);
  const used = products
    .map((p) => {
      const m = String(p.sku || '').match(new RegExp(`^${code}-[A-Z0-9]+-(\\d+)$`));
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = (used.length ? Math.max(...used) : 0) + 1;
  return String(next).padStart(3, '0');
}

/** Suggest a full SKU from the current form values. */
export function suggestSku({ category, material }, products = []) {
  return `${categoryCode(category)}-${materialCode(material)}-${nextSkuSeq(products, category)}`;
}

/** Case-insensitive uniqueness check, ignoring the product being edited. */
export function skuExists(sku, products = [], selfId = null) {
  const target = String(sku || '').trim().toUpperCase();
  if (!target) return false;
  return products.some((p) => p.id !== selfId && String(p.sku || '').toUpperCase() === target);
}

/* ------------------------------------------------------------------ *
 * Field validators
 * ------------------------------------------------------------------ */

export function validateName(v) {
  if (isBlank(v)) return 'Le nom du produit est requis.';
  const t = v.trim();
  if (t.length < 3) return 'Au moins 3 caractères.';
  if (t.length > 100) return 'Maximum 100 caractères.';
  return null;
}

export function validateSku(v, products = [], selfId = null) {
  if (isBlank(v)) return 'La référence (SKU) est requise.';
  const t = v.trim();
  if (t.length < 5 || t.length > 30) return 'Entre 5 et 30 caractères.';
  if (!SKU_RE.test(t)) return 'Format attendu : lettres/chiffres majuscules et tirets (ex. COL-ORR-001).';
  if (skuExists(t, products, selfId)) return 'Ce SKU est déjà utilisé par un autre produit.';
  return null;
}

export function validateCategory(v) {
  if (isBlank(v)) return 'La catégorie est requise.';
  if (!CATEGORIES.includes(v)) return "Cette catégorie n'existe pas.";
  return null;
}

export function validateBrand(v) {
  if (isBlank(v)) return null; // optionnel
  if (v.trim().length > 50) return 'Maximum 50 caractères.';
  return null;
}

export function validateShortDescription(v) {
  if (isBlank(v)) return null; // optionnel
  if (v.trim().length > 200) return 'Maximum 200 caractères.';
  return null;
}

export function validateDescription(v) {
  if (isBlank(v)) return 'La description détaillée est requise.';
  if (v.trim().length < 20) return 'Au moins 20 caractères.';
  return null;
}

export function validatePrice(v) {
  if (isBlank(v)) return 'Le prix de vente est requis.';
  if (!MONEY_RE.test(normalizeAmount(v))) return 'Nombre positif, 2 décimales maximum.';
  if (parseAmount(v) <= 0) return 'Le prix doit être supérieur à 0.';
  return null;
}

export function validatePromoPrice(v, price) {
  if (isBlank(v)) return null; // optionnel
  if (!MONEY_RE.test(normalizeAmount(v))) return 'Nombre positif, 2 décimales maximum.';
  const promo = parseAmount(v);
  if (promo <= 0) return 'Le prix promotionnel doit être supérieur à 0.';
  const base = parseAmount(price);
  if (Number.isFinite(base) && base > 0 && promo >= base) {
    return 'Le prix promotionnel doit être inférieur au prix de vente.';
  }
  return null;
}

export function validateCostPrice(v) {
  if (isBlank(v)) return null; // optionnel
  if (!MONEY_RE.test(normalizeAmount(v))) return 'Nombre positif, 2 décimales maximum.';
  if (parseAmount(v) < 0) return "Le coût d'achat ne peut pas être négatif.";
  return null;
}

export function validateVat(v) {
  if (isBlank(v)) return null; // optionnel
  const n = parseAmount(v);
  if (!Number.isFinite(n)) return 'Valeur invalide.';
  if (n < 0 || n > 100) return 'La TVA doit être comprise entre 0 et 100.';
  return null;
}

export function validateStock(v) {
  if (isBlank(v)) return 'La quantité en stock est requise.';
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0) return 'Entier positif ou nul.';
  return null;
}

export function validateMinStock(v) {
  if (isBlank(v)) return null; // optionnel
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0) return 'Entier positif ou nul.';
  return null;
}

export function validateStatus(v) {
  if (isBlank(v)) return 'Le statut est requis.';
  if (!Object.keys(PRODUCT_STATUS).includes(v)) return 'Statut invalide.';
  return null;
}

/** Sizes are mandatory only for categories flagged `requiresSize`.
 *  `meta` (from the configurable variants store) overrides the static default. */
export function validateSizes(sizes = [], category, meta) {
  const m = meta || CATEGORY_META[category];
  if (m?.requiresSize && sizes.length === 0) {
    return `Au moins une ${(m.sizeLabel || 'taille').toLowerCase()} est requise pour « ${category} ».`;
  }
  return null;
}

export function validateImages(images = []) {
  if (images.length === 0) return "L'image principale est obligatoire.";
  if (images.length > MAX_IMAGES) return `Maximum ${MAX_IMAGES} images.`;
  return null;
}

/** Per-file check used at upload time (type + size). */
export function validateImageFile(file) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return `« ${file.name} » : format non supporté (JPG, PNG ou WEBP).`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `« ${file.name} » : image trop lourde (max 5 Mo).`;
  }
  return null;
}

/* ------------------------------------------------------------------ *
 * Business warnings — advisory only, never block submission
 * ------------------------------------------------------------------ */

export function collectWarnings(form) {
  const w = [];
  const price = parseAmount(form.price);
  const promo = parseAmount(form.promoPrice);
  const cost = parseAmount(form.costPrice);
  const stock = Number(form.stock);
  const minStock = Number(form.minStock);

  if (Number.isFinite(cost) && Number.isFinite(price) && price > 0) {
    if (cost >= price) {
      w.push({ field: 'costPrice', message: "Marge négative : le coût d'achat atteint ou dépasse le prix de vente." });
    } else if ((price - cost) / price < 0.15) {
      w.push({ field: 'costPrice', message: 'Marge faible (moins de 15 %).' });
    }
  }

  if (Number.isFinite(promo) && Number.isFinite(price) && price > 0 && promo < price) {
    const discount = Math.round((1 - promo / price) * 100);
    if (discount >= 60) {
      w.push({ field: 'promoPrice', message: `Remise élevée (−${discount} %) : vérifiez le prix promotionnel.` });
    }
  }

  // Stock-related advice only once a quantity has actually been entered.
  const stockEntered = form.stock !== '' && form.stock != null;
  if (stockEntered) {
    if (Number.isFinite(stock) && Number.isFinite(minStock) && minStock > 0 && stock <= minStock) {
      w.push({ field: 'stock', message: 'Stock au niveau ou sous le seuil minimum.' });
    }
    if (stock === 0 && form.status === 'ACTIVE') {
      w.push({ field: 'status', message: 'Stock à 0 mais statut « Active » — envisagez « Rupture de stock ».' });
    }
    if (stock > 0 && form.status === 'OUT_OF_STOCK') {
      w.push({ field: 'status', message: 'Statut « Rupture » alors que le stock est positif.' });
    }
  }

  if ((form.images?.length || 0) === 1) {
    w.push({ field: 'images', message: 'Une seule image : ajoutez des visuels complémentaires pour rassurer l’acheteur.' });
  }

  return w;
}

/* ------------------------------------------------------------------ *
 * Whole-form validation
 * ------------------------------------------------------------------ */

/**
 * @returns {{ errors: Record<string,string>, warnings: {field?:string,message:string}[], isValid: boolean }}
 */
export function validateProductForm(form, { products = [], selfId = null, variantsMeta = null } = {}) {
  const raw = {
    name: validateName(form.name),
    sku: validateSku(form.sku, products, selfId),
    category: validateCategory(form.category),
    brand: validateBrand(form.brand),
    shortDescription: validateShortDescription(form.shortDescription),
    description: validateDescription(form.description),
    price: validatePrice(form.price),
    promoPrice: validatePromoPrice(form.promoPrice, form.price),
    costPrice: validateCostPrice(form.costPrice),
    vat: validateVat(form.vat),
    stock: validateStock(form.stock),
    minStock: validateMinStock(form.minStock),
    status: validateStatus(form.status),
    sizes: validateSizes(form.sizes, form.category, variantsMeta?.[form.category]),
    images: validateImages(form.images),
  };

  const errors = {};
  for (const [k, v] of Object.entries(raw)) if (v) errors[k] = v;

  return { errors, warnings: collectWarnings(form), isValid: Object.keys(errors).length === 0 };
}

/** Field-by-field validator used for live/onBlur feedback. */
export function validateProductField(name, form, ctx = {}) {
  switch (name) {
    case 'name': return validateName(form.name);
    case 'sku': return validateSku(form.sku, ctx.products, ctx.selfId);
    case 'category': return validateCategory(form.category);
    case 'brand': return validateBrand(form.brand);
    case 'shortDescription': return validateShortDescription(form.shortDescription);
    case 'description': return validateDescription(form.description);
    case 'price': return validatePrice(form.price);
    case 'promoPrice': return validatePromoPrice(form.promoPrice, form.price);
    case 'costPrice': return validateCostPrice(form.costPrice);
    case 'vat': return validateVat(form.vat);
    case 'stock': return validateStock(form.stock);
    case 'minStock': return validateMinStock(form.minStock);
    case 'status': return validateStatus(form.status);
    case 'sizes': return validateSizes(form.sizes, form.category, ctx.variantsMeta?.[form.category]);
    case 'images': return validateImages(form.images);
    default: return null;
  }
}
