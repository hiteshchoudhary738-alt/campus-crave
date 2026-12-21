import { useMemo, useState } from 'react';
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bot,
  Clock3,
  Flame,
  Home,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_CAMPUS, DEMO_HOSTELS, type SeedMenuItem, type SeedRestaurant } from './data/demoSeed';
import { useCampus } from './context/CampusContext';
import { GroupOrderWorkspace } from './components/GroupOrderWorkspace';
import { AiAssistantPanel } from './components/AiAssistantPanel';
import { AdminAnalyticsDashboard } from './components/AdminAnalyticsDashboard';
import { PartnerDashboard2 } from './components/PartnerDashboard2';

const FALLBACK_FOOD_IMG =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="400" height="240" fill="%23fff7ed"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%23ea580c">Campus Crave</text></svg>';

const ORDER_TRACKING_STEPS = [
  { key: 'created', label: 'Created' },
  { key: 'joining', label: 'Joined' },
  { key: 'locked', label: 'Locked' },
  { key: 'paid', label: 'Paid' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready_for_pickup', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

function GroupsRouteWrapper() {
  const { code } = useParams();
  return <GroupOrderWorkspace initialJoinCode={code} />;
}

export function App() {
  const {
    role,
    setRole,
    activeStudent,
    restaurants,
    groups,
    orders,
    placeSoloOrder,
    addGroupCartItem,
    activeGroupCode,
    simulateFBlockJudgeDemo,
  } = useCampus();

  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [budgetFilter, setBudgetFilter] = useState<number | 'all'>('all');
  const [selectedRest, setSelectedRest] = useState<SeedRestaurant | null>(null);
  const [soloCart, setSoloCart] = useState<Array<{ item: SeedMenuItem; qty: number }>>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [payMethod, setPayMethod] = useState<'UPI' | 'COD'>('UPI');

  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((r) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.items.some((i) => i.name.toLowerCase().includes(q));
      const matchesVeg = !vegOnly || r.items.some((i) => i.isVeg);
      const matchesBudget =
        budgetFilter === 'all' || r.items.some((i) => i.price <= budgetFilter);
      return matchesSearch && matchesVeg && matchesBudget;
    });
  }, [restaurants, search, vegOnly, budgetFilter]);

  const soloCount = soloCart.reduce((s, x) => s + x.qty, 0);
  const soloTotal = soloCart.reduce((s, x) => s + x.item.price * x.qty, 0);

  const addToSoloCart = (item: SeedMenuItem) => {
    setSoloCart((prev) => {
      const existing = prev.find((x) => x.item.id === item.id);
      if (existing) {
        return prev.map((x) => (x.item.id === item.id ? { ...x, qty: x.qty + 1 } : x));
      }
      return [...prev, { item, qty: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const handleSoloCheckout = () => {
    if (!selectedRest && soloCart.length === 0) return;
    const rest =
      restaurants.find((r) => r.id === soloCart[0]?.item.restaurantId) ?? restaurants[0];
    placeSoloOrder({
      restaurant: rest,
      items: soloCart,
      paymentMethod: payMethod,
      hostel: activeStudent.hostel,
    });
    setSoloCart([]);
    setShowCheckout(false);
    navigate('/orders');
  };

  const switchWorkspace = (nextRole: 'student' | 'partner' | 'admin') => {
    setRole(nextRole);
    if (nextRole === 'student') navigate('/');
    if (nextRole === 'partner') navigate('/partner');
    if (nextRole === 'admin') navigate('/admin');
  };

  const studentTabs = [
    { to: '/', label: 'Discover', icon: Home },
    { to: '/groups', label: 'Group Orders', icon: Users },
    { to: '/ai', label: 'AI Assistant', icon: Bot },
    { to: '/orders', label: 'My Orders', icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 md:pb-8">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              onClick={() => setRole('student')}
              className="flex items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 font-black text-white shadow-sm">
                cc
              </div>
              <div>
                <div className="text-sm font-extrabold leading-tight text-slate-900">
                  Campus Crave 2.0
                </div>
                <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <MapPin className="h-3 w-3 text-orange-600" /> {DEMO_CAMPUS.shortCode} ·{' '}
                  {activeStudent.hostel}
                </div>
              </div>
            </Link>

            <span className="hidden rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200 lg:inline-block">
              Swiggy MCP: Simulated Fallback · Demo Data
            </span>
          </div>

          {/* Desktop Student Nav */}
          {role === 'student' && (
            <nav className="hidden items-center gap-1 md:flex">
              {studentTabs.map((t) => {
                const active =
                  t.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(t.to);
                return (
                  <Link
                    key={t.to}
                    to={t.to}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-orange-50 text-orange-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <t.icon className="h-4 w-4" />
                    {t.label}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Role Switcher */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              onClick={() => switchWorkspace('student')}
              className={`rounded-lg px-2.5 py-1 transition ${
                role === 'student' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Student
            </button>
            <button
              onClick={() => switchWorkspace('partner')}
              className={`rounded-lg px-2.5 py-1 transition ${
                role === 'partner' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Partner
            </button>
            <button
              onClick={() => switchWorkspace('admin')}
              className={`rounded-lg px-2.5 py-1 transition ${
                role === 'admin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Admin
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Routes>
          <Route
            path="/"
            element={
              <div className="space-y-8">
                {/* Hero Banner */}
                <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-6 text-white shadow-md md:p-8">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div className="max-w-xl space-y-3">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                        <Sparkles className="h-3.5 w-3.5" /> Swiggy Campus Challenge · RGIPT
                        Pilot
                      </div>
                      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                        Hungry, {activeStudent.name.split(' ')[0]}? Order with your hostel
                        crew.
                      </h1>
                      <p className="text-sm text-orange-50 md:text-base">
                        Combine orders from {DEMO_HOSTELS.length} RGIPT hostels, unlock up to
                        20% squad savings, and split UPI payments effortlessly.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-1">
                        <button
                          onClick={() => {
                            simulateFBlockJudgeDemo();
                            navigate('/groups');
                          }}
                          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-orange-600 shadow-sm transition hover:bg-orange-50"
                        >
                          <Flame className="h-4 w-4" /> Launch &ldquo;F-Block Dinner&rdquo;
                          Demo
                        </button>
                        <Link
                          to="/groups"
                          className="inline-flex items-center gap-2 rounded-xl bg-orange-700/60 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-orange-700"
                        >
                          Explore {groups.length} Active Groups <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white/15 p-4 text-center backdrop-blur">
                      <div>
                        <div className="text-2xl font-black">{restaurants.length}</div>
                        <div className="text-[11px] text-orange-100">Campus Partners</div>
                      </div>
                      <div>
                        <div className="text-2xl font-black">{groups.length}</div>
                        <div className="text-[11px] text-orange-100">Open Groups</div>
                      </div>
                      <div>
                        <div className="text-2xl font-black">20%</div>
                        <div className="text-[11px] text-orange-100">Max Squad Off</div>
                      </div>
                      <div>
                        <div className="text-2xl font-black">₹0</div>
                        <div className="text-[11px] text-orange-100">4+ Crew Delivery</div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Search & Filters */}
                <section className="space-y-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search 10 fictional campus restaurants or 50 dishes..."
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-orange-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={vegOnly}
                          onChange={(e) => setVegOnly(e.target.checked)}
                        />
                        Veg Only
                      </label>
                      <select
                        value={budgetFilter}
                        onChange={(e) =>
                          setBudgetFilter(
                            e.target.value === 'all' ? 'all' : Number(e.target.value)
                          )
                        }
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      >
                        <option value="all">Any budget</option>
                        <option value="100">Meals under ₹100</option>
                        <option value="150">Meals under ₹150</option>
                        <option value="200">Meals under ₹200</option>
                      </select>
                    </div>
                  </div>

                  {/* Restaurant Grid */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredRestaurants.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedRest(r)}
                        className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="relative h-40 w-full overflow-hidden">
                          <img
                            src={r.image}
                            alt={r.name}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_FOOD_IMG;
                            }}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <span className="absolute left-3 top-3 rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                            {r.offerBanner}
                          </span>
                        </div>
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="line-clamp-1 font-bold text-slate-900">{r.name}</h3>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                              <Star className="h-3 w-3 fill-current" /> {r.rating}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{r.cuisine}</p>
                          <div className="mt-3 flex items-center justify-between text-xs font-medium text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Clock3 className="h-3.5 w-3.5" /> {r.deliveryTimeMins} mins
                            </span>
                            <span>₹{r.costForOne} for one · Demo</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  {filteredRestaurants.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                      <p className="text-sm text-slate-600">
                        No restaurants match your current filters.
                      </p>
                      <button
                        onClick={() => {
                          setSearch('');
                          setVegOnly(false);
                          setBudgetFilter('all');
                        }}
                        className="mt-3 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </section>
              </div>
            }
          />

          <Route path="/groups" element={<GroupOrderWorkspace />} />
          <Route path="/groups/:code" element={<GroupsRouteWrapper />} />
          <Route
            path="/ai"
            element={
              <AiAssistantPanel
                onSelectRestaurant={(restId) => {
                  const found = restaurants.find((r) => r.id === restId);
                  if (found) setSelectedRest(found);
                }}
              />
            }
          />
          <Route
            path="/orders"
            element={
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h1 className="text-2xl font-bold text-slate-900">
                    Order Tracking & History
                  </h1>
                  <p className="text-sm text-slate-600">
                    Live lifecycle status across your group and individual campus orders.
                  </p>
                </div>

                {orders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                    No orders placed yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((o) => {
                      const stageIdx = ORDER_TRACKING_STEPS.findIndex((s) => s.key === o.stage);
                      return (
                        <div
                          key={o.id}
                          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-slate-900">{o.orderNumber}</span>
                                <span className="text-sm font-semibold text-orange-600">
                                  {o.restaurantName}
                                </span>
                                {o.groupName && (
                                  <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                                    {o.groupName} ({o.memberCount} members)
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs text-slate-600">
                                {o.hostel} · Payment:{' '}
                                <b className="text-slate-800">
                                  {o.stage === 'rejected' || o.stage === 'cancelled'
                                    ? 'Refunded (Simulated)'
                                    : o.paymentMode === 'COD'
                                    ? 'Cash on Delivery (Pending)'
                                    : `Paid (${o.paymentMode === 'individual' ? 'Split UPI' : o.paymentMode === 'host' ? 'Host UPI' : 'UPI'})`}
                                </b>{' '}
                                · {o.itemsSummary.join(', ')}
                              </p>
                            </div>

                            <div className="flex items-center gap-4">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                                  o.stage === 'rejected' || o.stage === 'cancelled'
                                    ? 'bg-red-50 text-red-600'
                                    : 'bg-emerald-50 text-emerald-700'
                                }`}
                              >
                                {o.stage.replace(/_/g, ' ')}
                              </span>
                              <div className="text-right">
                                <div className="text-lg font-bold text-slate-900">
                                  ₹{o.grandTotal}
                                </div>
                                {o.discountAmount > 0 && (
                                  <div className="text-[11px] font-semibold text-emerald-600">
                                    Saved ₹{o.discountAmount}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {o.stage === 'rejected' || o.stage === 'cancelled' ? (
                            <div className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                              Order {o.stage}: {o.rejectionReason || 'Cancelled'}. Simulated refund initiated.
                            </div>
                          ) : (
                            <div className="overflow-x-auto pb-1">
                              <div className="flex min-w-[540px] items-center justify-between gap-1">
                                {ORDER_TRACKING_STEPS.map((st, idx) => {
                                  const done = idx <= stageIdx;
                                  return (
                                    <div key={st.key} className="flex flex-1 flex-col items-center">
                                      <div
                                        className={`h-2 w-full rounded-full ${
                                          done ? 'bg-emerald-500' : 'bg-slate-100'
                                        }`}
                                      />
                                      <span
                                        className={`mt-1 text-[10px] font-semibold ${
                                          done ? 'text-emerald-700' : 'text-slate-400'
                                        }`}
                                      >
                                        {st.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            }
          />
          <Route path="/partner" element={<PartnerDashboard2 />} />
          <Route path="/admin" element={<AdminAnalyticsDashboard />} />
        </Routes>
      </main>

      {/* Restaurant Menu Drawer */}
      {selectedRest && (
        <div
          onClick={() => setSelectedRest(null)}
          className="fixed inset-0 z-40 flex justify-end bg-slate-900/40 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                  Fictional Campus Partner
                </span>
                <h2 className="text-2xl font-bold text-slate-900">{selectedRest.name}</h2>
                <p className="text-xs text-slate-500">
                  {selectedRest.cuisine} · {selectedRest.address}
                </p>
              </div>
              <button
                onClick={() => setSelectedRest(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {selectedRest.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-sm border ${
                          item.isVeg
                            ? 'border-emerald-600 bg-emerald-500'
                            : 'border-red-600 bg-red-500'
                        }`}
                      />
                      <span className="font-semibold text-slate-900">{item.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{item.description}</p>
                    <div className="mt-1 text-sm font-bold text-slate-900">₹{item.price}</div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button
                      onClick={() => addToSoloCart(item)}
                      className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                    >
                      + Solo Cart
                    </button>
                    <button
                      onClick={() => {
                        addGroupCartItem(activeGroupCode, item);
                      }}
                      className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                    >
                      + Group ({activeGroupCode})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Solo Cart */}
      {soloCount > 0 && (
        <button
          onClick={() => setShowCheckout(true)}
          className="fixed bottom-20 right-4 z-30 flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-xl md:bottom-6"
        >
          <ShoppingCart className="h-4 w-4 text-orange-400" />
          <span>{soloCount} items</span>
          <span>₹{soloTotal}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      {/* Solo Checkout Modal */}
      {showCheckout && (
        <div
          onClick={() => setShowCheckout(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Solo Checkout (Simulated)</h3>
              <button onClick={() => setShowCheckout(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {soloCart.map((line) => (
                <div key={line.item.id} className="flex items-center justify-between text-sm">
                  <span>{line.item.name}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setSoloCart((p) =>
                          p
                            .map((x) =>
                              x.item.id === line.item.id ? { ...x, qty: x.qty - 1 } : x
                            )
                            .filter((x) => x.qty > 0)
                        )
                      }
                      className="rounded border p-0.5"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span>{line.qty}</span>
                    <button
                      onClick={() =>
                        setSoloCart((p) =>
                          p.map((x) =>
                            x.item.id === line.item.id ? { ...x, qty: x.qty + 1 } : x
                          )
                        )
                      }
                      className="rounded border p-0.5"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <b className="w-14 text-right">₹{line.item.price * line.qty}</b>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t pt-3 text-sm">
              <div className="flex justify-between">
                <span>Solo Delivery Fee</span>
                <b>₹25</b>
              </div>
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>₹{soloTotal + 25}</span>
              </div>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as 'UPI' | 'COD')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="UPI">Simulated UPI Payment</option>
                <option value="COD">Cash on Delivery (COD)</option>
              </select>
              <button
                onClick={handleSoloCheckout}
                className="w-full rounded-xl bg-orange-600 py-2.5 font-bold text-white hover:bg-orange-700"
              >
                Confirm Simulated Order · ₹{soloTotal + 25}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white py-2 md:hidden">
        {role === 'student' ? (
          studentTabs.map((t) => {
            const active =
              t.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(t.to);
            return (
              <Link
                key={t.to}
                to={t.to}
                className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                  active ? 'text-orange-600' : 'text-slate-500'
                }`}
              >
                <t.icon className="h-5 w-5" />
                {t.label}
              </Link>
            );
          })
        ) : (
          <>
            <button
              onClick={() => switchWorkspace('student')}
              className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-slate-500"
            >
              <Home className="h-5 w-5" /> Student
            </button>
            <button
              onClick={() => switchWorkspace('partner')}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                role === 'partner' ? 'text-orange-600' : 'text-slate-500'
              }`}
            >
              <Store className="h-5 w-5" /> Partner
            </button>
            <button
              onClick={() => switchWorkspace('admin')}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                role === 'admin' ? 'text-orange-600' : 'text-slate-500'
              }`}
            >
              <Activity className="h-5 w-5" /> Admin
            </button>
          </>
        )}
      </nav>
    </div>
  );
}

export default App;
