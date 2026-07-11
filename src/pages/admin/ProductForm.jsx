import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useProducts } from '../../stores/productStore.js';
import { api } from '../../api/fakeApi.js';
import { toast } from '../../stores/toastStore.js';
import { formatPrice } from '../../utils/format.js';
import { CATEGORIES, CATEGORY_META, COLLECTIONS, PRODUCT_STATUS } from '../../data/products.js';
import { Icon } from './icons.jsx';
import {
  validateProductForm,
  validateProductField,
  collectWarnings,
  validateImageFile,
  suggestSku,
  parseAmount,
  MAX_IMAGES,
  ACCEPTED_IMAGE_TYPES,
} from '../../utils/productValidation.js';

const ALL_FIELDS = [
  'name', 'sku', 'category', 'brand', 'shortDescription', 'description',
  'price', 'promoPrice', 'costPrice', 'vat', 'stock', 'minStock', 'status', 'sizes', 'images',
];

function blankForm() {
  return {
    name: '', sku: '', category: CATEGORIES[0], collection: '', brand: 'Maison Lumière',
    shortDescription: '', description: '',
    price: '', promoPrice: '', costPrice: '', vat: '20',
    images: [],
    stock: '', minStock: '2', status: 'ACTIVE',
    colors: [], sizes: [],
    material: '', stone: '', weight: '', dimensions: '',
    published: 'draft',
  };
}

function productToForm(p) {
  const s = (v) => (v == null ? '' : String(v));
  return {
    name: p.name || '', sku: p.sku || '', category: p.category || CATEGORIES[0],
    collection: p.collection || '', brand: p.brand || '',
    shortDescription: p.shortDescription || '', description: p.description || '',
    price: s(p.price), promoPrice: s(p.promoPrice), costPrice: s(p.costPrice), vat: s(p.vat),
    images: (p.images || []).map((src, i) => ({ id: `img_${i}_${src.slice(-8)}`, src, name: `image ${i + 1}` })),
    stock: s(p.stock), minStock: s(p.minStock), status: p.status || 'ACTIVE',
    colors: p.colors || [], sizes: p.sizes || [],
    material: p.material || '', stone: p.stone || '', weight: p.weight || '', dimensions: p.dimensions || '',
    published: p.published || 'draft',
  };
}

const decimalSanitize = (v) => v.replace(/[^\d.,]/g, '');
const intSanitize = (v) => v.replace(/[^\d]/g, '');

/** Trim heavy data-URIs out of the response before showing it as JSON. */
function prettyResponse(res) {
  if (!res) return '';
  const clone = JSON.parse(JSON.stringify(res));
  if (clone.data && Array.isArray(clone.data.images)) {
    clone.data.images = clone.data.images.map((s) => (String(s).startsWith('data:') ? '<data-uri>' : s));
  }
  return JSON.stringify(clone, null, 2);
}

let uid = 0;

export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const products = useProducts((s) => s.products);
  const status = useProducts((s) => s.status);
  const saving = useProducts((s) => s.saving);
  const { create, update } = useProducts.getState();

  const editing = Boolean(id);
  const existing = editing ? products.find((p) => p.id === id) : null;

  const [form, setForm] = useState(() => (existing ? productToForm(existing) : blankForm()));
  // `ready` gates the form until the product to edit has been loaded from the db.
  const [ready, setReady] = useState(() => !editing || Boolean(existing));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [skuDirty, setSkuDirty] = useState(editing);
  const [colorInput, setColorInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState(null);
  const [brands, setBrands] = useState([]);
  const [variantsCfg, setVariantsCfg] = useState(null); // { [category]: {sizes, sizeLabel, requiresSize} }
  const fileRef = useRef(null);
  const topRef = useRef(null);

  // Load configurable reference data (brands + variant options) from the JSON db.
  useEffect(() => {
    let alive = true;
    api.list('brands').then((r) => { if (alive && r.ok) setBrands(r.data); });
    api.list('variants').then((r) => {
      if (alive && r.ok) {
        const map = {};
        r.data.forEach((v) => { map[v.category] = v; });
        setVariantsCfg(map);
      }
    });
    return () => { alive = false; };
  }, []);

  // Hydrate the form once the product arrives (handles a hard reload on the edit URL).
  useEffect(() => {
    if (editing && !ready && existing) {
      setForm(productToForm(existing));
      setReady(true);
    }
  }, [editing, ready, existing]);

  // Bounce back only once the catalogue is loaded and the id truly doesn't exist.
  useEffect(() => {
    if (editing && status === 'ready' && !existing) navigate('/admin/produits', { replace: true });
  }, [editing, status, existing, navigate]);

  const ctx = useMemo(() => ({ products, selfId: id || null, variantsMeta: variantsCfg }), [products, id, variantsCfg]);
  const meta = (variantsCfg && variantsCfg[form.category]) || CATEGORY_META[form.category] || { sizes: [], sizeLabel: 'Taille', requiresSize: false };
  const warnings = useMemo(() => collectWarnings(form), [form]);
  const warnFor = (field) => warnings.find((w) => w.field === field)?.message;

  // live financial read-outs
  const price = parseAmount(form.price);
  const cost = parseAmount(form.costPrice);
  const promo = parseAmount(form.promoPrice);
  const margin = Number.isFinite(price) && Number.isFinite(cost) && price > 0 ? Math.round((1 - cost / price) * 100) : null;
  const discount = Number.isFinite(price) && Number.isFinite(promo) && price > 0 && promo < price
    ? Math.round((1 - promo / price) * 100) : null;

  function revalidate(nextForm, names) {
    setErrors((prev) => {
      const out = { ...prev };
      names.forEach((n) => {
        const err = validateProductField(n, nextForm, ctx);
        if (err) out[n] = err;
        else delete out[n];
      });
      return out;
    });
  }

  function setField(name, value, extraRevalidate = []) {
    setForm((f) => {
      const next = { ...f, [name]: value };
      // SKU auto-suggestion (create mode, until the user edits it manually)
      if (!editing && !skuDirty && (name === 'category' || name === 'material')) {
        next.sku = suggestSku({ category: next.category, material: next.material }, products);
      }
      // switching category invalidates size choices
      if (name === 'category') next.sizes = [];
      const toCheck = [name, ...extraRevalidate].filter((n) => submitted || touched[n]);
      if (toCheck.length) revalidate(next, toCheck);
      return next;
    });
  }

  function onBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((prev) => {
      const err = validateProductField(name, form, ctx);
      const out = { ...prev };
      if (err) out[name] = err; else delete out[name];
      return out;
    });
  }

  function generateSku() {
    const sku = suggestSku({ category: form.category, material: form.material }, products);
    setSkuDirty(true);
    setField('sku', sku);
    setTouched((t) => ({ ...t, sku: true }));
    revalidate({ ...form, sku }, ['sku']);
  }

  /* ---------- images ---------- */
  function addImages(files) {
    const room = MAX_IMAGES - form.images.length;
    if (room <= 0) { toast(`Maximum ${MAX_IMAGES} images atteint.`); return; }
    const chosen = Array.from(files).slice(0, room);
    const valid = [];
    for (const file of chosen) {
      const err = validateImageFile(file);
      if (err) { toast(err); continue; }
      valid.push(file);
    }
    if (files.length > room) toast(`Seules ${room} image(s) supplémentaire(s) acceptées.`);
    Promise.all(
      valid.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ id: `up_${++uid}`, src: reader.result, name: file.name });
            reader.readAsDataURL(file);
          }),
      ),
    ).then((imgs) => {
      if (!imgs.length) return;
      setForm((f) => {
        const next = { ...f, images: [...f.images, ...imgs] };
        if (submitted || touched.images) revalidate(next, ['images']);
        return next;
      });
    });
  }

  function addUrlImage() {
    const url = urlInput.trim();
    if (!url) return;
    if (form.images.length >= MAX_IMAGES) { toast(`Maximum ${MAX_IMAGES} images.`); return; }
    setUrlInput('');
    setForm((f) => {
      const next = { ...f, images: [...f.images, { id: `url_${++uid}`, src: url, name: 'URL' }] };
      if (submitted || touched.images) revalidate(next, ['images']);
      return next;
    });
  }

  function removeImage(imgId) {
    setForm((f) => {
      const next = { ...f, images: f.images.filter((i) => i.id !== imgId) };
      if (submitted || touched.images) revalidate(next, ['images']);
      return next;
    });
  }

  function makePrincipale(imgId) {
    setForm((f) => {
      const hit = f.images.find((i) => i.id === imgId);
      if (!hit) return f;
      return { ...f, images: [hit, ...f.images.filter((i) => i.id !== imgId)] };
    });
  }

  /* ---------- variants ---------- */
  const addColor = () => {
    const c = colorInput.trim();
    if (c && !form.colors.includes(c)) setField('colors', [...form.colors, c]);
    setColorInput('');
  };
  const removeColor = (c) => setField('colors', form.colors.filter((x) => x !== c));

  const toggleSize = (sz) => {
    const has = form.sizes.includes(sz);
    setField('sizes', has ? form.sizes.filter((x) => x !== sz) : [...form.sizes, sz]);
  };
  const addCustomSize = () => {
    const s = sizeInput.trim();
    if (s && !form.sizes.includes(s)) setField('sizes', [...form.sizes, s]);
    setSizeInput('');
  };

  /* ---------- submit ---------- */
  async function onSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    const { errors: errs, isValid } = validateProductForm(form, ctx);
    setErrors(errs);
    setTouched(Object.fromEntries(ALL_FIELDS.map((f) => [f, true])));
    if (!isValid) {
      toast('Veuillez corriger les champs en rouge.');
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const payload = { ...form, images: form.images.map((i) => i.src) };
    const res = editing ? await update(id, payload) : await create(payload);
    setResult(res);
    if (res.ok) {
      if (res.persisted === false) {
        toast('Enregistré, mais images non sauvegardées (quota local dépassé).');
      } else {
        toast(editing ? 'Produit mis à jour.' : 'Produit créé avec succès.');
      }
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      if (res.fields) setErrors((prev) => ({ ...prev, ...res.fields }));
      toast(res.error || 'Erreur serveur.');
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetForNew() {
    setForm(blankForm());
    setErrors({}); setTouched({}); setSubmitted(false); setSkuDirty(false); setResult(null);
  }

  const errorCount = Object.keys(errors).length;

  // Field renderer for text/number inputs
  const field = (name, label, opts = {}) => {
    const { required, type = 'text', placeholder, sanitize, textarea, maxLength, inputMode } = opts;
    const val = form[name];
    const err = errors[name];
    const warn = !err && warnFor(name);
    const onChange = (e) => {
      const v = sanitize ? sanitize(e.target.value) : e.target.value;
      if (name === 'sku') setSkuDirty(true);
      setField(name, v, opts.revalidate || []);
    };
    const cls = `input ${err ? 'error' : ''} ${warn ? 'warn' : ''}`;
    return (
      <div className="field">
        <label htmlFor={`f-${name}`}>
          {label} {required && <span className="req">*</span>}
        </label>
        {textarea ? (
          <textarea id={`f-${name}`} className={cls} rows={opts.rows || 3} value={val}
            onChange={onChange} onBlur={() => onBlur(name)} placeholder={placeholder}
            maxLength={maxLength} style={{ resize: 'vertical' }} />
        ) : (
          <input id={`f-${name}`} className={cls} type={type} value={val}
            onChange={onChange} onBlur={() => onBlur(name)} placeholder={placeholder}
            inputMode={inputMode} maxLength={maxLength} />
        )}
        {maxLength && <div className="char-count">{val.length}/{maxLength}</div>}
        {err && <div className="err"><Icon name="alert" size={13} className="ic-inline" /> {err}</div>}
        {warn && <div className="warn-msg"><Icon name="alert" size={13} className="ic-inline" /> {warn}</div>}
      </div>
    );
  };

  if (editing && !ready) {
    return <div className="admin-loading" style={{ padding: 24 }}>Chargement du produit…</div>;
  }

  /* ---------- success view ---------- */
  if (result?.ok) {
    return (
      <div className="form-result" ref={topRef}>
        <div className="panel result-ok">
          <div className="result-ico"><Icon name="check" size={30} strokeWidth={1.8} /></div>
          <h2>{editing ? 'Produit mis à jour' : 'Produit créé'}</h2>
          <p className="sub">{result.message} — SKU <code className="admin-sku">{result.data.sku}</code></p>
          <div className="result-actions">
            <button className="btn btn-primary" onClick={() => navigate('/admin/produits')}>Voir la liste</button>
            {!editing && <button className="btn btn-outline" onClick={resetForNew}>Ajouter un autre</button>}
          </div>
        </div>
        <ResponsePanel res={result} />
      </div>
    );
  }

  return (
    <form className="product-form" onSubmit={onSubmit} noValidate ref={topRef}>
      <div className="form-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/produits')}>
          <Icon name="back" size={15} /> Retour
        </button>
        <div className="form-top-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <span className="spinner" /> : editing ? 'Enregistrer les modifications' : 'Enregistrer le produit'}
          </button>
        </div>
      </div>

      {submitted && errorCount > 0 && (
        <div className="form-alert">
          <Icon name="alert" size={15} className="ic-inline" /> {errorCount} champ{errorCount > 1 ? 's' : ''} à corriger avant l’enregistrement.
        </div>
      )}
      {result && !result.ok && (
        <div className="form-alert">
          <Icon name="alert" size={15} className="ic-inline" /> Réponse serveur {result.status} — {result.error}
        </div>
      )}
      {warnings.length > 0 && (
        <div className="form-warn-banner">
          <b><Icon name="alert" size={15} className="ic-inline" /> {warnings.length} avertissement{warnings.length > 1 ? 's' : ''}</b> (non bloquant) :
          <ul>{warnings.map((w, i) => <li key={i}>{w.message}</li>)}</ul>
        </div>
      )}

      {/* 1. Informations générales */}
      <section className="form-section">
        <h3>Informations générales</h3>
        {field('name', 'Nom du produit', { required: true, placeholder: 'Bague en argent 925 avec zircon' })}
        <div className="field">
          <label htmlFor="f-sku">Référence (SKU) <span className="req">*</span></label>
          <div className="sku-row">
            <input id="f-sku" className={`input ${errors.sku ? 'error' : ''}`} value={form.sku}
              onChange={(e) => { setSkuDirty(true); setField('sku', e.target.value.toUpperCase()); }}
              onBlur={() => onBlur('sku')} placeholder="COL-ORR-001" />
            <button type="button" className="btn btn-ghost btn-sm" onClick={generateSku}>Générer</button>
          </div>
          <div className="hint">Format [TYPE]-[MATIÈRE]-[N°] — ex. COL-ORR-001 (Collier · Or rose · 001).</div>
          {errors.sku && <div className="err"><Icon name="alert" size={13} className="ic-inline" /> {errors.sku}</div>}
        </div>
        <div className="field row-2">
          <div>
            <label htmlFor="f-category">Catégorie <span className="req">*</span></label>
            <select id="f-category" className="input" value={form.category} onChange={(e) => setField('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-collection">Collection</label>
            <select id="f-collection" className="input" value={form.collection} onChange={(e) => setField('collection', e.target.value)}>
              <option value="">— Aucune —</option>
              {form.collection && !COLLECTIONS.includes(form.collection) && <option value={form.collection}>{form.collection}</option>}
              {COLLECTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="f-brand">Marque</label>
          <select id="f-brand" className="input" value={form.brand} onChange={(e) => setField('brand', e.target.value)}>
            <option value="">— Aucune —</option>
            {form.brand && !brands.some((b) => b.name === form.brand) && <option value={form.brand}>{form.brand}</option>}
            {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
          </select>
          <div className="hint">Gérez la liste dans Produits → Marques.</div>
        </div>
        {field('shortDescription', 'Description courte', { placeholder: 'Bague élégante en argent', maxLength: 200, textarea: true, rows: 2 })}
        {field('description', 'Description détaillée', { required: true, textarea: true, rows: 4, placeholder: 'Cette bague en argent 925…' })}
      </section>

      {/* 2. Prix */}
      <section className="form-section">
        <h3>Prix</h3>
        <div className="field row-2">
          <div>
            {field('price', 'Prix de vente (€)', { required: true, placeholder: '89.99', sanitize: decimalSanitize, inputMode: 'decimal', revalidate: ['promoPrice'] })}
          </div>
          <div>
            {field('promoPrice', 'Prix promotionnel (€)', { placeholder: '69.99', sanitize: decimalSanitize, inputMode: 'decimal' })}
            {discount != null && !errors.promoPrice && <div className="hint">Remise appliquée : −{discount} %</div>}
          </div>
        </div>
        <div className="field row-2">
          <div>
            {field('costPrice', 'Coût d’achat (€)', { placeholder: '40.00', sanitize: decimalSanitize, inputMode: 'decimal' })}
            {margin != null && !errors.costPrice && (
              <div className="hint">Marge estimée : {margin} %{promo && Number.isFinite(promo) ? ' (prix de vente plein)' : ''}</div>
            )}
          </div>
          <div>
            {field('vat', 'TVA (%)', { placeholder: '20', sanitize: intSanitize, inputMode: 'numeric', maxLength: 3 })}
          </div>
        </div>
      </section>

      {/* 3. Images */}
      <section className="form-section">
        <h3>Images <span className="req">*</span></h3>
        <p className="section-hint">Image principale obligatoire · JPG, PNG ou WEBP · 5 Mo max · {MAX_IMAGES} images max.</p>
        <div className={`dropzone ${errors.images ? 'error' : ''}`} onClick={() => fileRef.current?.click()}>
          <input ref={fileRef} type="file" accept={ACCEPTED_IMAGE_TYPES.join(',')} multiple hidden
            onChange={(e) => { addImages(e.target.files); e.target.value = ''; }} />
          <span className="dropzone-ico"><Icon name="image" size={26} strokeWidth={1.3} /></span>
          <span>Cliquez pour ajouter des images</span>
        </div>
        <div className="url-row">
          <input className="input" value={urlInput} onChange={(e) => setUrlInput(e.target.value)}
            placeholder="…ou collez une URL d’image" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrlImage(); } }} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={addUrlImage}>Ajouter l’URL</button>
        </div>
        {errors.images && <div className="err"><Icon name="alert" size={13} className="ic-inline" /> {errors.images}</div>}
        {warnFor('images') && !errors.images && <div className="warn-msg"><Icon name="alert" size={13} className="ic-inline" /> {warnFor('images')}</div>}
        {form.images.length > 0 && (
          <div className="img-grid">
            {form.images.map((img, i) => (
              <div className={`img-cell ${i === 0 ? 'is-main' : ''}`} key={img.id}>
                <img src={img.src} alt={img.name} />
                {i === 0 && <span className="img-main-tag">Principale</span>}
                <div className="img-actions">
                  {i !== 0 && <button type="button" onClick={() => makePrincipale(img.id)} title="Définir comme principale"><Icon name="star" size={14} /></button>}
                  <button type="button" onClick={() => removeImage(img.id)} title="Retirer"><Icon name="close" size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Stock */}
      <section className="form-section">
        <h3>Stock</h3>
        <div className="field row-2">
          <div>{field('stock', 'Quantité en stock', { required: true, sanitize: intSanitize, inputMode: 'numeric', placeholder: '0', revalidate: ['status'] })}</div>
          <div>{field('minStock', 'Stock minimum', { sanitize: intSanitize, inputMode: 'numeric', placeholder: '2' })}</div>
        </div>
        <div className="field">
          <label htmlFor="f-status">Statut <span className="req">*</span></label>
          <select id="f-status" className={`input ${warnFor('status') ? 'warn' : ''}`} value={form.status}
            onChange={(e) => setField('status', e.target.value)}>
            {Object.entries(PRODUCT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label} ({k})</option>)}
          </select>
          {warnFor('status') && <div className="warn-msg"><Icon name="alert" size={13} className="ic-inline" /> {warnFor('status')}</div>}
        </div>
      </section>

      {/* 5. Variantes */}
      <section className="form-section">
        <h3>Variantes</h3>
        <div className="field">
          <label>Couleurs</label>
          <div className="chip-input">
            {form.colors.map((c) => (
              <span className="var-chip" key={c}>{c}<button type="button" onClick={() => removeColor(c)}>✕</button></span>
            ))}
            <input value={colorInput} onChange={(e) => setColorInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addColor(); } }}
              placeholder="+ Ajouter une couleur (Entrée)" />
          </div>
        </div>
        <div className="field">
          <label>
            {meta.sizeLabel}
            {meta.requiresSize && <span className="req"> *</span>}
          </label>
          {meta.sizes.length > 0 ? (
            <div className="size-toggle">
              {meta.sizes.map((sz) => (
                <button type="button" key={sz} className={`toggle-chip ${form.sizes.includes(sz) ? 'active' : ''}`}
                  onClick={() => toggleSize(sz)}>{sz}</button>
              ))}
            </div>
          ) : (
            <div className="chip-input">
              {form.sizes.map((s) => (
                <span className="var-chip" key={s}>{s}<button type="button" onClick={() => toggleSize(s)}>✕</button></span>
              ))}
              <input value={sizeInput} onChange={(e) => setSizeInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSize(); } }}
                placeholder={`+ Ajouter (${meta.sizeLabel.toLowerCase()})`} />
            </div>
          )}
          {meta.sizes.length > 0 && form.sizes.length > 0 && (
            <div className="hint">Sélectionnées : {form.sizes.join(', ')}</div>
          )}
          {errors.sizes && <div className="err"><Icon name="alert" size={13} className="ic-inline" /> {errors.sizes}</div>}
        </div>
      </section>

      {/* 6. Caractéristiques */}
      <section className="form-section">
        <h3>Caractéristiques</h3>
        <div className="field row-2">
          <div>{field('material', 'Matière', { placeholder: 'Or rose 18 carats' })}</div>
          <div>{field('stone', 'Pierre', { placeholder: 'Diamant 0,40 ct' })}</div>
        </div>
        <div className="field row-2">
          <div>{field('weight', 'Poids', { placeholder: '4,2 g' })}</div>
          <div>{field('dimensions', 'Dimensions', { placeholder: 'Ø 18 mm' })}</div>
        </div>
      </section>

      {/* 7. Publication */}
      <section className="form-section">
        <h3>Publication</h3>
        <div className="radio-row">
          <label className={`radio-card ${form.published === 'draft' ? 'active' : ''}`}>
            <input type="radio" name="published" checked={form.published === 'draft'} onChange={() => setField('published', 'draft')} />
            <span><b>Brouillon</b><small>Non visible dans la boutique</small></span>
          </label>
          <label className={`radio-card ${form.published === 'published' ? 'active' : ''}`}>
            <input type="radio" name="published" checked={form.published === 'published'} onChange={() => setField('published', 'published')} />
            <span><b>Publié</b><small>Visible immédiatement</small></span>
          </label>
        </div>
      </section>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/produits')}>Annuler</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <span className="spinner" /> : editing ? 'Enregistrer les modifications' : 'Enregistrer le produit'}
        </button>
      </div>

      {result && !result.ok && <ResponsePanel res={result} />}
    </form>
  );
}

function ResponsePanel({ res }) {
  return (
    <details className="response-panel" open>
      <summary>Réponse serveur (mock JSON) — HTTP {res.status}</summary>
      <pre>{prettyResponse(res)}</pre>
    </details>
  );
}
