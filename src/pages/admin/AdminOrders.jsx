import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../api/fakeApi.js';
import { toast } from '../../stores/toastStore.js';
import { formatPrice } from '../../utils/format.js';
import { ORDER_STATUS, ORDER_ROUTE_STATUS } from '../../data/adminData.js';
import { useCollection, DataTable, StatusPill } from './adminUi.jsx';

export default function AdminOrders() {
  const { pathname } = useLocation();
  const { rows, loading, reload } = useCollection('orders');
  const [open, setOpen] = useState(null);

  const suffix = pathname.replace(/^\/admin\/commandes\/?/, '');
  const statusFilter = ORDER_ROUTE_STATUS[suffix] || null;
  const list = (rows || []).filter((o) => !statusFilter || o.status === statusFilter);

  async function changeStatus(order, status) {
    const res = await api.patch('orders', order.id, { status });
    if (res.ok) { toast(`${order.ref} → ${ORDER_STATUS[status].label}`); reload(); }
    else toast(res.error || 'Erreur');
  }

  const columns = [
    { key: 'ref', label: 'Référence', render: (o) => <code className="admin-sku">{o.ref}</code> },
    { key: 'customer', label: 'Client', render: (o) => <div><div className="admin-td-name">{o.customer}</div><div className="admin-td-sub">{o.email}</div></div> },
    { key: 'date', label: 'Date' },
    { key: 'total', label: 'Total', align: 'right', render: (o) => formatPrice(o.total) },
    { key: 'status', label: 'Statut', render: (o) => <StatusPill tone={ORDER_STATUS[o.status]?.tone}>{ORDER_STATUS[o.status]?.label}</StatusPill> },
    {
      key: 'actions', label: '', align: 'right',
      render: (o) => (
        <div className="admin-row-actions">
          <select className="input mini-select" value={o.status} onChange={(e) => changeStatus(o, e.target.value)}>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button className="link-edit" onClick={() => setOpen(o)}>Détail</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="order-tabs">
        {[['', 'Toutes'], ...Object.entries(ORDER_ROUTE_STATUS).map(([sfx, st]) => [sfx, ORDER_STATUS[st].label])].map(([sfx, label]) => {
          const active = (sfx === '' && !statusFilter) || ORDER_ROUTE_STATUS[sfx] === statusFilter;
          const count = (rows || []).filter((o) => !sfx || o.status === ORDER_ROUTE_STATUS[sfx]).length;
          return (
            <a key={sfx || 'all'} href={`/admin/commandes${sfx ? '/' + sfx : ''}`} className={`order-tab ${active ? 'active' : ''}`}>
              {label} <span className="order-tab-count">{count}</span>
            </a>
          );
        })}
      </div>

      <div className="panel admin-table-panel">
        <div className="admin-table-head">{list.length} commande{list.length > 1 ? 's' : ''}</div>
        <DataTable columns={columns} rows={list} loading={loading} empty="Aucune commande dans cette catégorie." />
      </div>

      {open && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: 460 }}>
            <div className="modal-head">
              <button className="modal-close" onClick={() => setOpen(null)}>×</button>
              <h2>{open.ref}</h2>
              <p>{open.customer} · {open.date}</p>
            </div>
            <div className="modal-body">
              <div style={{ marginBottom: 14 }}><StatusPill tone={ORDER_STATUS[open.status]?.tone}>{ORDER_STATUS[open.status]?.label}</StatusPill></div>
              {open.items.map((it, i) => (
                <div className="mini-item" key={i} style={{ justifyContent: 'space-between' }}>
                  <span>{it.name} <span className="m-qty">× {it.qty}</span></span>
                  <span>{formatPrice(it.price)}</span>
                </div>
              ))}
              <div className="sum-total"><span>Total</span><span>{formatPrice(open.total)}</span></div>
              <div className="hint" style={{ marginTop: 8 }}>Paiement : {open.payment}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
