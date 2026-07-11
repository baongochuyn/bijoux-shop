/**
 * Elegant per-category SVG placeholder as a data-URI.
 * Used as the `onError` fallback for product images so a dead
 * Unsplash link never leaves a broken-image icon on the page.
 */
const GLYPHS = {
  Bagues:
    '<circle cx="100" cy="118" r="46" fill="none" stroke="url(#g)" stroke-width="7"/><path d="M78 74 L100 40 L122 74 Z" fill="url(#g)"/>',
  Colliers:
    '<path d="M40 40 Q100 130 160 40" fill="none" stroke="url(#g)" stroke-width="5"/><circle cx="100" cy="120" r="16" fill="url(#g)"/>',
  Bracelets:
    '<ellipse cx="100" cy="100" rx="58" ry="40" fill="none" stroke="url(#g)" stroke-width="8"/><circle cx="100" cy="60" r="9" fill="url(#g)"/>',
  "Boucles d'oreilles":
    '<circle cx="75" cy="70" r="20" fill="none" stroke="url(#g)" stroke-width="5"/><circle cx="75" cy="120" r="11" fill="url(#g)"/><circle cx="125" cy="70" r="20" fill="none" stroke="url(#g)" stroke-width="5"/><circle cx="125" cy="120" r="11" fill="url(#g)"/>',
  Montres:
    '<circle cx="100" cy="100" r="42" fill="none" stroke="url(#g)" stroke-width="7"/><rect x="88" y="34" width="24" height="16" rx="3" fill="url(#g)"/><rect x="88" y="150" width="24" height="16" rx="3" fill="url(#g)"/><path d="M100 100 L100 78 M100 100 L118 100" stroke="url(#g)" stroke-width="4" stroke-linecap="round"/>',
};

export function placeholder(category = 'Bagues', label = '') {
  const glyph = GLYPHS[category] || GLYPHS.Bagues;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 200 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e8c98f"/><stop offset="1" stop-color="#b8860b"/>
      </linearGradient>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#faf7f2"/><stop offset="1" stop-color="#efe7d8"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" fill="url(#bg)"/>
    ${glyph}
    <text x="100" y="184" font-family="Georgia, serif" font-size="11" fill="#9a7b3a" text-anchor="middle" letter-spacing="1.5">${escapeXml(label)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
