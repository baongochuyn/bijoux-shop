/**
 * Form validators. Each returns `null` when valid, or a French error string.
 * Rules follow common French web conventions (RGPD-friendly, French phone/CP).
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// French mobile/landline: 0X XX XX XX XX or +33 X XX XX XX XX (spaces/dots tolerated)
const PHONE_RE = /^(?:(?:\+33|0033|0)\s*[1-9])(?:[\s.-]*\d{2}){4}$/;
const POSTAL_RE = /^\d{5}$/;
// letters incl. accents, spaces, hyphens, apostrophes
const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[ '-][A-Za-zÀ-ÖØ-öø-ÿ]+)*$/;

export function validateEmail(v) {
  if (!v || !v.trim()) return "L'e-mail est requis.";
  if (!EMAIL_RE.test(v.trim())) return 'Format d’e-mail invalide (ex. nom@domaine.fr).';
  return null;
}

/** Login password: just presence (don't leak policy on the sign-in form). */
export function validatePasswordPresent(v) {
  if (!v) return 'Le mot de passe est requis.';
  return null;
}

/** Registration password policy. */
export function validatePasswordStrength(v) {
  if (!v) return 'Le mot de passe est requis.';
  if (v.length < 8) return 'Au moins 8 caractères.';
  if (!/[a-z]/.test(v)) return 'Au moins une minuscule.';
  if (!/[A-Z]/.test(v)) return 'Au moins une majuscule.';
  if (!/\d/.test(v)) return 'Au moins un chiffre.';
  if (!/[^A-Za-z0-9]/.test(v)) return 'Au moins un caractère spécial.';
  return null;
}

export function validateConfirm(pwd, confirm) {
  if (!confirm) return 'Veuillez confirmer le mot de passe.';
  if (pwd !== confirm) return 'Les mots de passe ne correspondent pas.';
  return null;
}

export function validateName(v, label = 'Ce champ') {
  if (!v || !v.trim()) return `${label} est requis.`;
  if (v.trim().length < 2) return `${label} est trop court.`;
  if (!NAME_RE.test(v.trim())) return `${label} contient des caractères invalides.`;
  return null;
}

export function validatePhone(v) {
  if (!v || !v.trim()) return 'Le téléphone est requis.';
  if (!PHONE_RE.test(v.trim())) return 'Numéro français invalide (ex. 06 12 34 56 78).';
  return null;
}

export function validatePostal(v) {
  if (!v || !v.trim()) return 'Le code postal est requis.';
  if (!POSTAL_RE.test(v.trim())) return 'Code postal invalide (5 chiffres).';
  return null;
}

export function validateRequired(v, label = 'Ce champ') {
  if (!v || !v.trim()) return `${label} est requis.`;
  return null;
}

/** 0–4 strength score for the meter. */
export function passwordScore(v = '') {
  let s = 0;
  if (v.length >= 8) s++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
  if (/\d/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  return s;
}
