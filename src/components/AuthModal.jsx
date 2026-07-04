import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUI } from '../stores/uiStore.js';
import { useAuth } from '../stores/authStore.js';
import { toast } from '../stores/toastStore.js';
import {
  validateEmail,
  validatePasswordPresent,
  validatePasswordStrength,
  validateConfirm,
  validateName,
  validatePhone,
  passwordScore,
} from '../utils/validation.js';

const STRENGTH_LABELS = ['Très faible', 'Faible', 'Moyen', 'Bon', 'Excellent'];

export default function AuthModal() {
  const open = useUI((s) => s.authOpen);
  const mode = useUI((s) => s.authMode);
  const redirectTo = useUI((s) => s.redirectTo);
  const { setAuthMode, closeAuth } = useUI.getState();

  const status = useAuth((s) => s.status);
  const { login, register, clearError } = useAuth.getState();
  const navigate = useNavigate();

  const [values, setValues] = useState(blank());
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState(null);
  const firstFieldRef = useRef(null);

  function blank() {
    return {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirm: '',
    };
  }

  // reset the form whenever the modal opens or the mode flips
  useEffect(() => {
    if (open) {
      setValues(blank());
      setErrors({});
      setTouched({});
      setServerError(null);
      clearError();
      const t = setTimeout(() => firstFieldRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [open, mode, clearError]);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && closeAuth();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeAuth]);

  if (!open) return null;
  const isRegister = mode === 'register';

  function fieldError(name, v = values[name], all = values) {
    switch (name) {
      case 'email':
        return validateEmail(v);
      case 'password':
        return isRegister ? validatePasswordStrength(v) : validatePasswordPresent(v);
      case 'confirm':
        return validateConfirm(all.password, v);
      case 'firstName':
        return validateName(v, 'Le prénom');
      case 'lastName':
        return validateName(v, 'Le nom');
      case 'phone':
        return validatePhone(v);
      default:
        return null;
    }
  }

  function activeFields() {
    return isRegister
      ? ['firstName', 'lastName', 'email', 'phone', 'password', 'confirm']
      : ['email', 'password'];
  }

  function onChange(name, v) {
    const next = { ...values, [name]: v };
    setValues(next);
    if (touched[name]) {
      setErrors((e) => ({ ...e, [name]: fieldError(name, v, next) }));
    }
    // keep confirm in sync when password changes
    if (name === 'password' && touched.confirm) {
      setErrors((e) => ({ ...e, confirm: fieldError('confirm', next.confirm, next) }));
    }
  }

  function onBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: fieldError(name) }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setServerError(null);
    const fields = activeFields();
    const nextErrors = {};
    fields.forEach((f) => {
      nextErrors[f] = fieldError(f);
    });
    setErrors(nextErrors);
    setTouched(Object.fromEntries(fields.map((f) => [f, true])));
    if (fields.some((f) => nextErrors[f])) return;

    const res = isRegister
      ? await register({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          password: values.password,
        })
      : await login({ email: values.email.trim(), password: values.password });

    if (res.ok) {
      closeAuth();
      toast(isRegister ? `Bienvenue ${res.data.firstName} !` : `Ravis de vous revoir, ${res.data.firstName} !`);
      if (redirectTo) navigate(redirectTo);
    } else {
      setServerError(res.error);
    }
  }

  const score = passwordScore(values.password);
  const busy = status === 'loading';

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && closeAuth()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={isRegister ? 'Créer un compte' : 'Se connecter'}>
        <div className="modal-head">
          <button className="modal-close" onClick={closeAuth} aria-label="Fermer">×</button>
          <div className="eyebrow">Maison Lumière</div>
          <h2>{isRegister ? 'Créer un compte' : 'Connexion'}</h2>
          <p>{isRegister ? 'Rejoignez le cercle de nos clients privilégiés.' : 'Accédez à votre espace personnel.'}</p>
        </div>

        <div className="modal-body">
          {serverError && <div className="form-alert">⚠ {serverError}</div>}

          <form onSubmit={onSubmit} noValidate>
            {isRegister && (
              <div className="field row-2">
                <div>
                  <label htmlFor="firstName">Prénom <span className="req">*</span></label>
                  <input
                    id="firstName"
                    ref={firstFieldRef}
                    className={`input ${errors.firstName ? 'error' : ''}`}
                    value={values.firstName}
                    onChange={(e) => onChange('firstName', e.target.value)}
                    onBlur={() => onBlur('firstName')}
                    autoComplete="given-name"
                  />
                  {errors.firstName && <div className="err">⚠ {errors.firstName}</div>}
                </div>
                <div>
                  <label htmlFor="lastName">Nom <span className="req">*</span></label>
                  <input
                    id="lastName"
                    className={`input ${errors.lastName ? 'error' : ''}`}
                    value={values.lastName}
                    onChange={(e) => onChange('lastName', e.target.value)}
                    onBlur={() => onBlur('lastName')}
                    autoComplete="family-name"
                  />
                  {errors.lastName && <div className="err">⚠ {errors.lastName}</div>}
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="email">E-mail <span className="req">*</span></label>
              <input
                id="email"
                type="email"
                ref={!isRegister ? firstFieldRef : undefined}
                className={`input ${errors.email ? 'error' : ''}`}
                value={values.email}
                onChange={(e) => onChange('email', e.target.value)}
                onBlur={() => onBlur('email')}
                placeholder="nom@domaine.fr"
                autoComplete="email"
              />
              {errors.email && <div className="err">⚠ {errors.email}</div>}
            </div>

            {isRegister && (
              <div className="field">
                <label htmlFor="phone">Téléphone <span className="req">*</span></label>
                <input
                  id="phone"
                  type="tel"
                  className={`input ${errors.phone ? 'error' : ''}`}
                  value={values.phone}
                  onChange={(e) => onChange('phone', e.target.value)}
                  onBlur={() => onBlur('phone')}
                  placeholder="06 12 34 56 78"
                  autoComplete="tel"
                />
                {errors.phone && <div className="err">⚠ {errors.phone}</div>}
              </div>
            )}

            <div className="field">
              <label htmlFor="password">Mot de passe <span className="req">*</span></label>
              <input
                id="password"
                type="password"
                className={`input ${errors.password ? 'error' : ''}`}
                value={values.password}
                onChange={(e) => onChange('password', e.target.value)}
                onBlur={() => onBlur('password')}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              {isRegister && values.password && (
                <>
                  <div className={`meter s${score}`}>
                    <span /><span /><span /><span />
                  </div>
                  <div className="meter-label">Sécurité : {STRENGTH_LABELS[score]}</div>
                </>
              )}
              {errors.password && <div className="err">⚠ {errors.password}</div>}
              {isRegister && !errors.password && (
                <div className="hint">8 caractères min., une majuscule, une minuscule, un chiffre et un caractère spécial.</div>
              )}
            </div>

            {isRegister && (
              <div className="field">
                <label htmlFor="confirm">Confirmer le mot de passe <span className="req">*</span></label>
                <input
                  id="confirm"
                  type="password"
                  className={`input ${errors.confirm ? 'error' : ''}`}
                  value={values.confirm}
                  onChange={(e) => onChange('confirm', e.target.value)}
                  onBlur={() => onBlur('confirm')}
                  autoComplete="new-password"
                />
                {errors.confirm && <div className="err">⚠ {errors.confirm}</div>}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy} style={{ marginTop: 8 }}>
              {busy ? <span className="spinner" /> : isRegister ? 'Créer mon compte' : 'Se connecter'}
            </button>
          </form>

          <div className="form-switch">
            {isRegister ? (
              <>Déjà client ? <button onClick={() => setAuthMode('login')}>Se connecter</button></>
            ) : (
              <>Nouveau ici ? <button onClick={() => setAuthMode('register')}>Créer un compte</button></>
            )}
          </div>

          {!isRegister && (
            <div className="demo-box">
              <b>Comptes de démonstration</b><br />
              Admin — <b>admin@bijoux.fr</b> / <b>Admin@1234</b><br />
              Client — <b>client@bijoux.fr</b> / <b>Client@1234</b>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
