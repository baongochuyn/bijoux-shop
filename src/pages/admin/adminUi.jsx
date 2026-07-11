import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/fakeApi.js';
import { toast } from '../../stores/toastStore.js';

/**
 * Fetch a JSON-db collection into local state, with a `reload` for mutations.
 * Returns { rows, loading, reload, setRows }.
 */
export function useCollection(name) {
  const [rows, setRows] = useState(null);
  const reload = useCallback(() => {
    let alive = true;
    api.list(name).then((res) => { if (alive && res.ok) setRows(res.data); });
    return () => { alive = false; };
  }, [name]);
  useEffect(() => reload(), [reload]);
  return { rows, loading: rows === null, reload, setRows };
}

/**
 * Editable collection: keeps a local draft that mutates instantly (no per-edit
 * network round-trip). Nothing is persisted until `save()` writes the whole
 * collection back. `dirty` powers a Save button that stays disabled otherwise.
 */
export function useEditableCollection(name) {
  const [original, setOriginal] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    api.list(name).then((r) => { if (alive && r.ok) { setOriginal(r.data); setDraft(r.data); } });
    return () => { alive = false; };
  }, [name]);

  const dirty = !!draft && !!original && JSON.stringify(draft) !== JSON.stringify(original);

  const save = async () => {
    setSaving(true);
    const res = await api.saveCollection(name, draft);
    setSaving(false);
    if (res.ok) { setOriginal(res.data); toast('Modifications enregistrées.'); }
    else toast(res.error || 'Erreur');
    return res;
  };
  const reset = () => setDraft(original);

  return { draft: draft || [], setDraft, dirty, saving, loading: draft === null, save, reset };
}

/** Sticky action bar: disabled unless there are unsaved changes. */
export function SaveBar({ dirty, saving, onSave, onReset }) {
  return (
    <div className={`save-bar ${dirty ? 'active' : ''}`}>
      <span className="save-bar-msg">{dirty ? '● Modifications non enregistrées' : 'Aucune modification'}</span>
      <div className="save-bar-btns">
        <button type="button" className="btn btn-ghost btn-sm" disabled={!dirty || saving} onClick={onReset}>Annuler</button>
        <button type="button" className="btn btn-primary btn-sm" disabled={!dirty || saving} onClick={onSave}>
          {saving ? <span className="spinner" /> : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
}

/** Confirmation modal for destructive actions. */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Supprimer', busy, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 420 }}>
        <div className="modal-head">
          <h2>{title}</h2>
          {message && <p>{message}</p>}
        </div>
        <div className="modal-body" style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-ghost btn-block" onClick={onCancel} disabled={busy}>Annuler</button>
          <button className="btn btn-primary btn-block" onClick={onConfirm} disabled={busy}>
            {busy ? <span className="spinner" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Confirmation helper. `confirm({ title, message, confirmLabel, onConfirm })`
 * opens a dialog; render the returned `dialog` element once in the page.
 */
export function useConfirm() {
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const confirm = (opts) => setState(opts);
  const close = () => { setState(null); setBusy(false); };
  const run = async () => {
    setBusy(true);
    try { await state?.onConfirm?.(); } finally { close(); }
  };
  const dialog = (
    <ConfirmDialog
      open={!!state}
      title={state?.title}
      message={state?.message}
      confirmLabel={state?.confirmLabel}
      busy={busy}
      onConfirm={run}
      onCancel={close}
    />
  );
  return { confirm, dialog };
}

/** A page section wrapper: heading + optional actions + subtitle. */
export function Section({ title, subtitle, actions, children }) {
  return (
    <div className="panel admin-section-panel">
      <div className="admin-section-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="sub">{subtitle}</p>}
        </div>
        {actions && <div className="admin-section-actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

/**
 * Minimal data table.
 * @param {{key:string,label:string,align?:string,render?:(row)=>any}[]} columns
 */
export function DataTable({ columns, rows, loading, empty = 'Aucune donnée.' }) {
  if (loading) return <p className="admin-loading">Chargement…</p>;
  if (!rows || rows.length === 0) return <p style={{ color: 'var(--muted)', padding: '18px 0' }}>{empty}</p>;
  return (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} style={c.align ? { textAlign: c.align } : undefined}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td key={c.key} style={c.align ? { textAlign: c.align } : undefined}>
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatusPill({ tone = 'muted', children }) {
  return <span className={`status-badge ${tone}`}>{children}</span>;
}
