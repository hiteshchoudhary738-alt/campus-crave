import { useEffect, useState } from 'react';
import { Check, ShoppingBag, Store, Wallet, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ApiOrder, ApiRestaurant } from '../types/campus';

interface AdminWorkspaceProps {
  page: string;
  notify: (msg: string) => void;
}

interface AdminAnalytics {
  totalOrders: number;
  grossOrderValue: number;
  groupOrdersCount: number;
  approvedRestaurants: number;
  pendingRestaurants: number;
  totalCommission: number;
  activeGroups: number;
}

interface SettlementRow {
  id: string;
  restaurant_id: string;
  period_start: string;
  period_end: string;
  amount_due: number;
  amount_paid: number;
  status: string;
  restaurants?: { restaurant_name: string };
}

export function AdminWorkspace({ page, notify }: AdminWorkspaceProps) {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [restaurants, setRestaurants] = useState<ApiRestaurant[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [settlements, setSettlements] = useState<SettlementRow[]>([]);

  const loadAdminData = async () => {
    if (!isSupabaseConfigured) return;
    try {
      const [anRes, restRes, ordRes, commRes] = await Promise.all([
        apiFetch<{ analytics: AdminAnalytics }>('/api/admin/analytics'),
        apiFetch<{ restaurants: ApiRestaurant[] }>('/api/admin/restaurants'),
        apiFetch<{ orders: ApiOrder[] }>('/api/admin/orders'),
        apiFetch<{ settlements: SettlementRow[] }>('/api/admin/commissions'),
      ]);
      setAnalytics(anRes.analytics);
      setRestaurants(restRes.restaurants);
      setOrders(ordRes.orders);
      setSettlements(commRes.settlements);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load admin data');
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, []);

  if (!isSupabaseConfigured) return null;

  const handleApproval = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/api/admin/restaurants/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      notify(`Restaurant ${status}`);
      await loadAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Approval update failed');
    }
  };

  const handleMarkSettlementPaid = async (s: SettlementRow) => {
    const ref = window.prompt('Enter settlement payment reference:', `SET-${Date.now()}`);
    if (!ref) return;
    try {
      await apiFetch(`/api/admin/settlements/${s.id}/mark-paid`, {
        method: 'PATCH',
        body: JSON.stringify({ amount_paid: Number(s.amount_due), payment_reference: ref }),
      });
      notify('Settlement marked as paid');
      await loadAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to mark settlement paid');
    }
  };

  return (
    <div>
      {(page === 'dashboard' || page === 'analytics') && analytics && (
        <>
          <div className="dashboard-stats">
            <div className="metric-card">
              <div className="metric-icon orange">
                <ShoppingBag />
              </div>
              <span>Total orders</span>
              <b>{analytics.totalOrders}</b>
              <small>{analytics.groupOrdersCount} group orders</small>
            </div>
            <div className="metric-card">
              <div className="metric-icon green">
                <Wallet />
              </div>
              <span>Gross order value</span>
              <b>₹{Math.round(analytics.grossOrderValue).toLocaleString('en-IN')}</b>
              <small>10% commission: ₹{Math.round(analytics.totalCommission)}</small>
            </div>
            <div className="metric-card">
              <div className="metric-icon purple">
                <Store />
              </div>
              <span>Approved partners</span>
              <b>{analytics.approvedRestaurants}</b>
              <small>{analytics.pendingRestaurants} pending approval</small>
            </div>
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <div className="panel-head">
              <div>
                <h3>Monthly commission settlements</h3>
                <p className="muted">10% receivable from direct-to-restaurant UPI & COD orders.</p>
              </div>
            </div>
            {settlements.length === 0 ? (
              <p className="muted">No settlements generated yet.</p>
            ) : (
              settlements.map((s) => (
                <div className="activity-row" key={s.id}>
                  <div>
                    <b>{s.restaurants?.restaurant_name ?? s.restaurant_id}</b>
                    <small>
                      {s.period_start} to {s.period_end}
                    </small>
                  </div>
                  <strong>₹{Math.round(s.amount_due)}</strong>
                  <span className="status">{s.status}</span>
                  {s.status !== 'paid' && (
                    <button
                      className="outline-btn small"
                      onClick={() => handleMarkSettlementPaid(s)}
                    >
                      Mark paid
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="panel" style={{ marginTop: 16 }}>
            <h3>Recent platform orders</h3>
            {orders.slice(0, 8).map((o) => (
              <div className="activity-row" key={o.id}>
                <div>
                  <b>
                    {o.order_number} · {o.restaurants?.restaurant_name}
                  </b>
                  <small>
                    {o.profiles?.full_name} · {o.payment_method} ({o.payment_status})
                  </small>
                </div>
                <strong>₹{Math.round(o.grand_total)}</strong>
                <span className="status">{o.order_status.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {page === 'restaurants' && (
        <div className="orders-list">
          {restaurants.map((r) => (
            <div className="order-card" key={r.id}>
              <div className="order-icon">
                <Store />
              </div>
              <div className="order-main">
                <b>{r.restaurant_name}</b>
                <span>
                  {r.category} · {r.address} · UPI: {r.upi_id || 'Not set'}
                </span>
                <small className="status">Status: {r.approval_status}</small>
              </div>
              <div className="order-price" style={{ display: 'flex', gap: 8 }}>
                {r.approval_status !== 'approved' && (
                  <button
                    className="primary-btn"
                    onClick={() => handleApproval(r.id, 'approved')}
                  >
                    <Check size={14} /> Approve
                  </button>
                )}
                {r.approval_status !== 'rejected' && (
                  <button
                    className="outline-btn small"
                    onClick={() => handleApproval(r.id, 'rejected')}
                  >
                    <X size={14} /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
