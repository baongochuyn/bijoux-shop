/**
 * Fake catalogue. Prices in EUR. Images are Unsplash links; if any fail
 * to load the UI falls back to an SVG placeholder (see utils/placeholder).
 * All data is fictional — this is a mock storefront.
 */
export const CATEGORIES = [
  'Bagues',
  'Colliers',
  'Bracelets',
  "Boucles d'oreilles",
  'Montres',
];

/**
 * Metadata per category, used by the admin product form:
 *  - `code`       : the [LOAI] segment of the SKU (COL-ORR-001…)
 *  - `sizeLabel`  : how the size dimension is named for this family
 *  - `sizes`      : allowed size values (empty = free / not applicable)
 *  - `requiresSize`: if true, at least one size must be selected
 */
export const CATEGORY_META = {
  Bagues: { code: 'BAG', icon: '💍', sizeLabel: 'Taille', sizes: ['48', '50', '52', '54', '56', '58'], requiresSize: true },
  Colliers: { code: 'COL', icon: '📿', sizeLabel: 'Longueur', sizes: ['38 cm', '40 cm', '42 cm', '45 cm', '50 cm'], requiresSize: false },
  Bracelets: { code: 'BRA', icon: '🔗', sizeLabel: 'Taille', sizes: ['16 cm', '17 cm', '18 cm', '19 cm'], requiresSize: false },
  "Boucles d'oreilles": { code: 'BOU', icon: '👂', sizeLabel: 'Taille', sizes: [], requiresSize: false },
  Montres: { code: 'MON', icon: '⌚', sizeLabel: 'Boîtier', sizes: ['28 mm', '32 mm', '36 mm', '40 mm'], requiresSize: false },
};

/** Keyword → [MATIERE] segment of the SKU. Scanned in order (most specific first). */
export const MATERIAL_CODES = [
  ['or rose', 'ORR'],
  ['or blanc', 'ORB'],
  ['or jaune', 'ORJ'],
  ['or gris', 'ORG'],
  ['platine', 'PLA'],
  ['argent', 'ARG'],
  ['acier', 'ACI'],
  ['titane', 'TIT'],
  ['perle', 'PER'],
  ['or', 'ORX'],
];

/** Collections maison — proposées dans le formulaire (champ libre également possible). */
export const COLLECTIONS = [
  'Intemporels',
  'Éclat Nocturne',
  'Jardin Secret',
  'Héritage',
  'Lumière Céleste',
  'Sur-Mesure',
];

/** Product lifecycle status. Value stored on the product = the key. */
export const PRODUCT_STATUS = {
  ACTIVE: { label: 'Active', tone: 'success' },
  INACTIVE: { label: 'Inactive', tone: 'muted' },
  OUT_OF_STOCK: { label: 'Rupture de stock', tone: 'danger' },
};

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export const PRODUCTS = [
  {
    id: 'ring-solitaire-eclat',
    name: 'Solitaire Éclat',
    category: 'Bagues',
    price: 4200,
    material: 'Or blanc 18 carats',
    stone: 'Diamant 0,50 ct',
    description:
      "Un solitaire intemporel monté sur or blanc 18 carats, serti d'un diamant taille brillant de 0,50 carat. La quintessence de l'élégance parisienne.",
    image: img('1605100804763-247f67b3557e'),
    stock: 5,
    rating: 4.9,
    reviews: 128,
  },
  {
    id: 'ring-trinity-or',
    name: 'Trinité Trois Ors',
    category: 'Bagues',
    price: 1850,
    material: 'Or jaune, rose et blanc',
    stone: null,
    description:
      "Trois anneaux entrelacés en or jaune, rose et blanc, symbole d'amour, de fidélité et d'amitié.",
    image: img('1603561591411-07134e71a2a9'),
    stock: 12,
    rating: 4.7,
    reviews: 89,
  },
  {
    id: 'necklace-riviere',
    name: 'Rivière de Lumière',
    category: 'Colliers',
    price: 8900,
    material: 'Or blanc 18 carats',
    stone: 'Diamants 3,20 ct',
    description:
      "Un collier rivière serti de diamants en dégradé, capturant la lumière à chaque mouvement. Fermoir invisible signé Maison Lumière.",
    image: img('1599643478518-a784e5dc4c8f'),
    stock: 3,
    rating: 5.0,
    reviews: 41,
  },
  {
    id: 'necklace-coeur',
    name: 'Cœur Secret',
    category: 'Colliers',
    price: 990,
    material: 'Or rose 18 carats',
    stone: 'Saphir rose',
    description:
      "Un pendentif cœur en or rose orné d'un saphir rose délicat, suspendu à une chaîne fine de 42 cm.",
    image: img('1611085583191-a3b181a88401'),
    stock: 18,
    rating: 4.6,
    reviews: 203,
  },
  {
    id: 'bracelet-jonc',
    name: 'Jonc Impérial',
    category: 'Bracelets',
    price: 2650,
    material: 'Or jaune 18 carats',
    stone: 'Diamants pavés',
    description:
      "Un jonc rigide en or jaune, pavé de diamants sur une face. Épuré et sculptural, il se porte seul ou accumulé.",
    image: img('1611591437281-460bfbe1220a'),
    stock: 7,
    rating: 4.8,
    reviews: 67,
  },
  {
    id: 'bracelet-tennis',
    name: 'Bracelet Tennis',
    category: 'Bracelets',
    price: 5400,
    material: 'Or blanc 18 carats',
    stone: 'Diamants 2,00 ct',
    description:
      "L'iconique bracelet tennis : une ligne continue de diamants sertis griffes, pour une brillance ininterrompue.",
    image: img('1602752250015-52934bc45613'),
    stock: 4,
    rating: 4.9,
    reviews: 52,
  },
  {
    id: 'earrings-puces',
    name: "Puces d'Oreilles Étoile",
    category: "Boucles d'oreilles",
    price: 780,
    material: 'Or blanc 18 carats',
    stone: 'Diamants 0,30 ct',
    description:
      "Une paire de puces classiques serties de diamants, un essentiel du quotidien qui traverse les années.",
    image: img('1535632066927-ab7c9ab60908'),
    stock: 22,
    rating: 4.7,
    reviews: 311,
  },
  {
    id: 'earrings-pendantes',
    name: 'Pendantes Cascade',
    category: "Boucles d'oreilles",
    price: 3200,
    material: 'Or rose 18 carats',
    stone: 'Diamants & morganite',
    description:
      "Des boucles pendantes en or rose alliant diamants et morganite, pour un port de tête souverain.",
    image: img('1633810541554-0c1c1e0e0e0e'),
    stock: 6,
    rating: 4.8,
    reviews: 38,
  },
  {
    id: 'watch-classique',
    name: 'La Classique Or',
    category: 'Montres',
    price: 12500,
    material: 'Or jaune 18 carats',
    stone: 'Cadran nacre',
    description:
      "Une montre habillée au boîtier en or jaune 18 carats, cadran en nacre et mouvement automatique suisse.",
    image: img('1523170335258-f5ed11844a49'),
    stock: 2,
    rating: 5.0,
    reviews: 24,
  },
  {
    id: 'watch-dame',
    name: 'Montre Dame Sertie',
    category: 'Montres',
    price: 6800,
    material: 'Acier & or',
    stone: 'Lunette diamants',
    description:
      "Une montre féminine à la lunette sertie de diamants, bracelet acier et or bicolore. Élégance sportive.",
    image: img('1524805444758-089113d48a6d'),
    stock: 9,
    rating: 4.6,
    reviews: 76,
    published: 'draft',
  },
  {
    id: 'ring-eternite',
    name: "Alliance Éternité",
    category: 'Bagues',
    price: 2950,
    material: 'Platine',
    stone: 'Diamants 1,00 ct',
    description:
      "Une alliance tour complet en platine, sertie de diamants sur toute la circonférence. L'infini au doigt.",
    image: img('1602173574767-37ac01994b2a'),
    stock: 8,
    rating: 4.9,
    reviews: 95,
  },
  {
    id: 'necklace-perles',
    name: 'Sautoir Perles de Culture',
    category: 'Colliers',
    price: 1490,
    material: 'Or jaune & perles',
    stone: 'Perles Akoya',
    description:
      "Un sautoir de perles de culture Akoya au lustre incomparable, fermoir en or jaune 18 carats.",
    image: img('1611652022419-a9419f74343d'),
    stock: 11,
    rating: 4.5,
    reviews: 58,
  },
];

export function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

/* ------------------------------------------------------------------ *
 * SKU derivation helpers (pure — depend only on the constants above,
 * so both the store and the mock API can reuse them without cycles).
 * ------------------------------------------------------------------ */

export function categoryCode(category) {
  return CATEGORY_META[category]?.code || 'BIJ';
}

/** Derive the [MATIERE] segment of a SKU from a free-text material. */
export function materialCode(material = '') {
  const m = material.toLowerCase();
  for (const [keyword, code] of MATERIAL_CODES) {
    if (m.includes(keyword)) return code;
  }
  const letters = material.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z]/g, '');
  return (letters.slice(0, 3) || 'STD').toUpperCase();
}

/**
 * Fill in the richer admin fields on a bare catalogue entry so the seed
 * products look complete in the back-office (SKU, statut, collection…).
 * Idempotent: values already present are kept.
 */
export function normalizeProduct(p, index = 0) {
  const stock = Number.isFinite(p.stock) ? p.stock : 0;
  const seq = String(index + 1).padStart(3, '0');
  return {
    collection: 'Intemporels',
    brand: 'Maison Lumière',
    shortDescription: '',
    promoPrice: null,
    costPrice: null,
    vat: 20,
    minStock: 2,
    colors: [],
    sizes: [],
    weight: '',
    dimensions: '',
    images: p.image ? [p.image] : [],
    published: 'published',
    adminAdded: false,
    ...p,
    sku: p.sku || `${categoryCode(p.category)}-${materialCode(p.material)}-${seq}`,
    status: p.status || (stock <= 0 ? 'OUT_OF_STOCK' : 'ACTIVE'),
  };
}
