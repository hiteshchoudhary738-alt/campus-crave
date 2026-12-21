import { useEffect, useState } from 'react';
import { Check, ChefHat, Plus, Store, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ApiMenuItem, ApiOrder, ApiRestaurant, OrderStatus } from '../types/campus';

interface PartnerWorkspaceProps {
  page: string;
  notify: (msg: string) => void;
  fallbackOrdersCount: number;
}

const NEXT_STATUS_ACTIONS: Partial<
  Record<OrderStatus, Array<{ label: string; status: OrderStatus }>>
> = {
  confirmed: [
    { label: 'Accept Order', status: 'accepted' },
    { label: 'Reject Order', status: 'rejected' },
  ],
  accepted: [{ label: 'Start Preparing', status: 'preparing' }],
  preparing: [
    { label: 'Mark Ready', status: 'ready_for_pickup' },
    { label: 'Out for Delivery', status: 'out_for_delivery' },
  ],
  ready_for_pickup: [{ label: 'Mark Delivered', status: 'delivered' }],
  out_for_delivery: [{ label: 'Mark Delivered', status: 'delivered' }],
};

export function PartnerWorkspace({ page, notify }: PartnerWorkspaceProps) {
  const [restaurant, setRestaurant] = useState<ApiRestaurant | null>(null);
  const [menuItems, setMenuItems] = useState<ApiMenuItem[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(false);

  // Restaurant registration state
  const [regName, setRegName] = useState('');
  const [regCategory, setRegCategory] = useState('North Indian');
  const [regAddress, setRegAddress] = useState('RGIPT Campus Gate');
  const [regPhone, setRegPhone] = useState('');
  const [regUpi, setRegUpi] = useState('');

  // New dish form
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState('');
  const [dishVeg, setDishVeg] = useState(true);

  const loadPartnerData = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    try {
      const [restRes, ordRes] = await Promise.all([
        apiFetch<{ restaurant: ApiRestaurant | null }>('/api/restaurants/mine'),
        apiFetch<{ orders: ApiOrder[] }>('/api/orders/partner'),
      ]);
      setRestaurant(restRes.restaurant);
      setMenuItems(restRes.restaurant?.menu_items ?? []);
      setOrders(ordRes.orders ?? []);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load partner data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPartnerData();
  }, []);

  if (!isSupabaseConfigured) {
    return null;
  }

  const handleRegisterRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ restaurant: ApiRestaurant }>('/api/restaurants', {
        method: 'POST',
        body: JSON.stringify({
          restaurant_name: regName,
          category: regCategory,
          address: regAddress,
          phone: regPhone,
          upi_id: regUpi || undefined,
        }),
      });
      setRestaurant(res.restaurant);
      notify('Restaurant registered! Awaiting admin approval.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to register restaurant');
    }
  };

  const handleToggleOpen = async () => {
    if (!restaurant) return;
    try {
      const res = await apiFetch<{ restaurant: ApiRestaurant }>('/api/restaurants/mine', {
        method: 'PATCH',
        body: JSON.stringify({ is_open: !restaurant.is_open }),
      });
      setRestaurant(res.restaurant);
      notify(res.restaurant.is_open ? 'Restaurant is now Open' : 'Restaurant marked Closed');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ item: ApiMenuItem }>('/api/menu', {
        method: 'POST',
        body: JSON.stringify({
          item_name: dishName,
          description: dishDesc,
          price: Number(dishPrice),
          is_vegetarian: dishVeg,
        }),
      });
      setMenuItems((prev) => [res.item, ...prev]);
      setDishName('');
      setDishDesc('');
      setDishPrice('');
      notify('Dish added to menu');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add dish');
    }
  };

  const handleToggleAvailability = async (item: ApiMenuItem) => {
    try {
      const res = await apiFetch<{ item: ApiMenuItem }>(`/api/menu/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_available: !item.is_available }),
      });
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? res.item : m)));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update dish');
    }
  };

  const handleDeleteDish = async (id: string) => {
    try {
      await apiFetch(`/api/menu/${id}`, { method: 'DELETE' });
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
      notify('Dish removed');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete dish');
    }
  };

  const handleOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ new_status: newStatus }),
      });
      notify(`Order updated to ${newStatus.replace(/_/g, ' ')}`);
      await loadPartnerData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const handleVerifyPayment = async (paymentId: string, approved: boolean) => {
    try {
      await apiFetch('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ payment_id: paymentId, approved }),
      });
      notify(approved ? 'Payment verified & order confirmed!' : 'Payment rejected');
      await loadPartnerData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Verification failed');
    }
  };

  if (loading && !restaurant) {
    return <p className="muted">Loading partner workspace...</p>;
  }

  if (!restaurant) {
    return (
      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Register your restaurant</h3>
            <p className="muted">Submit your shop details for Campus Crave admin approval.</p>
          </div>
          <Store />
        </div>
        <form className="menu-admin" onSubmit={handleRegisterRestaurant}>
          <label>
            Restaurant / Cafe name
            <input required value={regName} onChange={(e) => setRegName(e.target.value)} />
          </label>
          <label>
            Category
            <input required value={regCategory} onChange={(e) => setRegCategory(e.target.value)} />
          </label>
          <label>
            Address
            <input required value={regAddress} onChange={(e) => setRegAddress(e.target.value)} />
          </label>
          <label>
            Contact phone
            <input required value={regPhone} onChange={(e) => setRegPhone(e.target.value)} />
          </label>
          <label>
            UPI ID (for direct student payments)
            <input value={regUpi} onChange={(e) => setRegUpi(e.target.value)} placeholder="merchant@upi" />
          </label>
          <button className="primary-btn" type="submit">
            Submit application
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      {restaurant.approval_status !== 'approved' && (
        <div className="active-group-banner">
          <div>
            <span className="eyebrow">APPROVAL STATUS: {restaurant.approval_status.toUpperCase()}</span>
            <h3>{restaurant.restaurant_name}</h3>
            <p>Your restaurant will appear to students once approved by a Campus Crave admin.</p>
          </div>
        </div>
      )}

      {page === 'dashboard' && (
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>{restaurant.restaurant_name}</h3>
              <p className="muted">
                {restaurant.category} · UPI: {restaurant.upi_id || 'Not set'} · Commission:{' '}
                {restaurant.commission_rate}%
              </p>
            </div>
            <button className="outline-btn" onClick={handleToggleOpen}>
              {restaurant.is_open ? '● Open (Click to Close)' : '○ Closed (Click to Open)'}
            </button>
          </div>
          <p className="muted">
            Total orders received: <b>{orders.length}</b> · Active menu items:{' '}
            <b>{menuItems.length}</b>
          </p>
        </div>
      )}

      {page === 'partner-orders' && (
        <div className="orders-list">
          {orders.length === 0 ? (
            <p className="muted">No incoming orders yet.</p>
          ) : (
            orders.map((o) => {
              const submittedPayment = o.payments?.find((p) => p.payment_status === 'submitted');
              const actions = NEXT_STATUS_ACTIONS[o.order_status] ?? [];
              return (
                <div className="order-card" key={o.id}>
                  <div className="order-icon">
                    <ChefHat />
                  </div>
                  <div className="order-main">
                    <b>
                      {o.order_number} · {o.profiles?.full_name ?? 'Student'}
                    </b>
                    <span>
                      {o.payment_method} ({o.payment_status}) ·{' '}
                      {(o.order_items ?? [])
                        .map((i) => `${i.quantity}x ${i.item_name_snapshot}`)
                        .join(', ')}
                    </span>
                    <small className="status">
                      <span className="live-dot" />
                      {o.order_status.replace(/_/g, ' ')}
                    </small>
                    {submittedPayment && (
                      <div style={{ marginTop: 8 }}>
                        <small>UTR: {submittedPayment.utr_number}</small>{' '}
                        <button
                          className="primary-btn"
                          onClick={() => handleVerifyPayment(submittedPayment.id, true)}
                        >
                          <Check size={14} /> Verify UPI
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="order-price">
                    <b>₹{Math.round(o.grand_total)}</b>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      {actions.map((act) => (
                        <button
                          key={act.status}
                          className="outline-btn small"
                          onClick={() => handleOrderStatus(o.id, act.status)}
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {page === 'menu' && (
        <div>
          <form className="panel" onSubmit={handleAddDish} style={{ marginBottom: 16 }}>
            <h3>Add new dish</h3>
            <div className="filter-row">
              <input
                required
                placeholder="Dish name"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
              />
              <input
                required
                type="number"
                min="1"
                placeholder="Price (₹)"
                value={dishPrice}
                onChange={(e) => setDishPrice(e.target.value)}
              />
              <input
                placeholder="Short description"
                value={dishDesc}
                onChange={(e) => setDishDesc(e.target.value)}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input
                  type="checkbox"
                  checked={dishVeg}
                  onChange={(e) => setDishVeg(e.target.checked)}
                />
                Veg
              </label>
              <button className="primary-btn" type="submit">
                <Plus size={15} /> Publish dish
              </button>
            </div>
          </form>

          <div className="menu-admin">
            {menuItems.map((f) => (
              <div className="menu-admin-row" key={f.id}>
                <div>
                  <b>{f.item_name}</b>
                  <small>{f.is_vegetarian ? 'Veg' : 'Non-veg'}</small>
                </div>
                <strong>₹{f.price}</strong>
                <button
                  className="outline-btn small"
                  onClick={() => handleToggleAvailability(f)}
                >
                  {f.is_available ? 'Available' : 'Unavailable'}
                </button>
                <button
                  className="icon-btn"
                  title="Delete dish"
                  onClick={() => handleDeleteDish(f.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
