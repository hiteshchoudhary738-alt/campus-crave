import { useState } from 'react';
import { ChefHat, Edit3, Plus, Store, Trash2, TrendingUp, Users, XCircle } from 'lucide-react';
import { useCampus, type LifecycleStage } from '../context/CampusContext';

const PARTNER_NEXT_STAGE: Partial<
  Record<LifecycleStage, { label: string; next: LifecycleStage }>
> = {
  paid: { label: 'Accept Consolidated Order', next: 'accepted' },
  accepted: { label: 'Start Preparing', next: 'preparing' },
  preparing: { label: 'Mark Ready / Out for Delivery', next: 'ready_for_pickup' },
  ready_for_pickup: { label: 'Mark Delivered', next: 'delivered' },
};

export function PartnerDashboard2() {
  const {
    restaurants,
    orders,
    updateOrderStage,
    rejectOrder,
    toggleMenuAvailability,
    addMenuItem,
    editMenuItem,
    deleteMenuItem,
    updateRestaurantProfile,
    setRole,
  } = useCampus();

  const [selectedRestId, setSelectedRestId] = useState(restaurants[0].id);
  const [tab, setTab] = useState<'orders' | 'menu' | 'profile'>('orders');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newVeg, setNewVeg] = useState(true);

  const activeRest =
    restaurants.find((r) => r.id === selectedRestId) ?? restaurants[0];
  const restOrders = orders.filter((o) => o.restaurantId === activeRest.id);
  const groupOrdersCount = restOrders.filter((o) => o.orderType === 'group').length;
  const totalSales = restOrders
    .filter((o) => o.stage !== 'rejected' && o.stage !== 'cancelled')
    .reduce((s, o) => s + o.grandTotal, 0);

  const [upiDraft, setUpiDraft] = useState(activeRest.upiId);
  const [descDraft, setDescDraft] = useState(activeRest.description);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    addMenuItem(activeRest.id, {
      name: newName.trim(),
      description: 'Freshly added campus special',
      price: Number(newPrice),
      category: 'Specials',
      image: activeRest.image,
      isVeg: newVeg,
      isAvailable: true,
      prepTime: 15,
    });
    setNewName('');
    setNewPrice('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
            <Store className="h-3.5 w-3.5" /> Restaurant Partner Console
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {activeRest.name}{' '}
            <span
              className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                activeRest.isOpen
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-600'
              }`}
            >
              {activeRest.isOpen ? '● Open' : '○ Closed'}
            </span>
          </h1>
          <p className="text-sm text-slate-600">
            Consolidated campus orders reduce packaging & rider trips while boosting ticket size.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedRestId}
            onChange={(e) => {
              const next = restaurants.find((r) => r.id === e.target.value);
              setSelectedRestId(e.target.value);
              if (next) {
                setUpiDraft(next.upiId);
                setDescDraft(next.description);
              }
            }}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setTab('orders')}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold ${
              tab === 'orders'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 text-slate-700'
            }`}
          >
            Orders ({restOrders.length})
          </button>
          <button
            onClick={() => setTab('menu')}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold ${
              tab === 'menu'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 text-slate-700'
            }`}
          >
            Menu ({activeRest.items.length})
          </button>
          <button
            onClick={() => setTab('profile')}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold ${
              tab === 'profile'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 text-slate-700'
            }`}
          >
            Profile
          </button>
        </div>
      </div>

      {/* Partner KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Session Revenue (Demo Baseline + Live)</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            ₹{(totalSales + 4850).toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-xs text-emerald-700">Live session orders: ₹{totalSales}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Consolidated Group Orders</span>
            <Users className="h-4 w-4 text-orange-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{groupOrdersCount}</div>
          <div className="mt-1 text-xs text-slate-500">Single drop-off per hostel block</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Avg Consolidated Ticket</span>
            <ChefHat className="h-4 w-4 text-purple-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            ₹{restOrders.length > 0 ? Math.round(totalSales / restOrders.length) : 780}
          </div>
          <div className="mt-1 text-xs text-purple-700">4.3x higher than solo orders</div>
        </div>
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {restOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                No live orders for {activeRest.name} yet. Place a group order in Student Mode!
              </p>
              <button
                onClick={() => setRole('student')}
                className="mt-3 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Go to Student Group Ordering
              </button>
            </div>
          ) : (
            restOrders.map((o) => {
              const nextAction = PARTNER_NEXT_STAGE[o.stage];
              return (
                <div
                  key={o.id}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{o.orderNumber}</span>
                        {o.groupName && (
                          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                            Group: {o.groupName} ({o.memberCount} students)
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            o.stage === 'rejected'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {o.stage.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="mt-1.5 text-xs text-slate-600">
                        Deliver to: <b>{o.hostel}</b> · {o.itemsSummary.join(' · ')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="mr-2 text-right">
                        <div className="text-lg font-bold text-slate-900">₹{o.grandTotal}</div>
                        <div className="text-[11px] text-slate-500">{o.paymentMode}</div>
                      </div>
                      {nextAction && (
                        <button
                          onClick={() => updateOrderStage(o.id, nextAction.next)}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          {nextAction.label}
                        </button>
                      )}
                      {o.stage === 'paid' && (
                        <button
                          onClick={() => {
                            const reason = window.prompt('Reason for rejecting order:', 'Kitchen overloaded');
                            if (reason) rejectOrder(o.id, reason);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Consolidated Order Items Grouped by Participant */}
                  {o.participantBreakdown && o.participantBreakdown.length > 0 && (
                    <div className="grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-3">
                      {o.participantBreakdown.map((p) => (
                        <div
                          key={p.studentName}
                          className="rounded-xl bg-slate-50 p-2.5 text-xs"
                        >
                          <div className="font-semibold text-slate-800">{p.studentName}</div>
                          <div className="mt-0.5 text-slate-600">{p.items.join(', ')}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'menu' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddItem}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <input
              required
              placeholder="New dish name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              min="10"
              placeholder="Price (₹)"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-1.5 text-xs font-semibold">
              <input
                type="checkbox"
                checked={newVeg}
                onChange={(e) => setNewVeg(e.target.checked)}
              />
              Veg
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add Item
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {activeRest.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
              >
                <div>
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="text-xs text-slate-500">
                    ₹{item.price} · {item.isVeg ? 'Veg' : 'Non-veg'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleMenuAvailability(activeRest.id, item.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      item.isAvailable
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.isAvailable ? 'Available' : 'Out'}
                  </button>
                  <button
                    title="Edit price"
                    onClick={() => {
                      const nextPrice = window.prompt(`New price for ${item.name}:`, String(item.price));
                      if (nextPrice && Number(nextPrice) > 0) {
                        editMenuItem(activeRest.id, item.id, { price: Number(nextPrice) });
                      }
                    }}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    title="Delete item"
                    onClick={() => deleteMenuItem(activeRest.id, item.id)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Restaurant Profile & Availability</h3>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
            <input
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">UPI ID (Direct Settlement)</label>
            <input
              value={upiDraft}
              onChange={(e) => setUpiDraft(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                updateRestaurantProfile(activeRest.id, {
                  description: descDraft,
                  upiId: upiDraft,
                })
              }
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Profile
            </button>
            <button
              onClick={() =>
                updateRestaurantProfile(activeRest.id, { isOpen: !activeRest.isOpen })
              }
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              {activeRest.isOpen ? 'Close Restaurant Temporarily' : 'Re-open Restaurant'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
