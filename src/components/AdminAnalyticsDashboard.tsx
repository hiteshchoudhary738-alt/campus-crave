import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, ShoppingBag, Store, TrendingUp, Users, Wallet } from 'lucide-react';
import {
  ADMIN_ANALYTICS_SERIES,
  DEMO_STUDENTS,
  HOSTEL_PERFORMANCE,
} from '../data/demoSeed';
import { useCampus } from '../context/CampusContext';

const PIE_COLORS = ['#ea580c', '#7c3aed'];

export function AdminAnalyticsDashboard() {
  const { orders, groups, restaurants } = useCampus();

  const validOrders = orders.filter((o) => o.stage !== 'rejected' && o.stage !== 'cancelled');
  const liveGmv = validOrders.reduce((s, o) => s + o.grandTotal, 0);
  const deliveredOrders = validOrders.filter((o) => o.stage === 'delivered').length;
  const baseGmv = 212500 + liveGmv;
  const totalGroupOrders = 374 + groups.length + validOrders.filter((o) => o.orderType === 'group').length;
  const totalOrders = 612 + validOrders.length;
  const avgOrderValue = Math.round(baseGmv / Math.max(totalOrders, 1));

  // Merge live session hostel orders into Hostel Performance chart
  const dynamicHostels = HOSTEL_PERFORMANCE.map((h) => {
    const liveCount = validOrders.filter((o) => o.hostel === h.hostel).length;
    return { ...h, orders: h.orders + liveCount };
  });

  // Popular restaurants ranked by live orders + rating
  const popularRestaurants = [...restaurants]
    .map((r) => ({
      ...r,
      liveOrders: validOrders.filter((o) => o.restaurantId === r.id).length,
    }))
    .sort((a, b) => b.liveOrders - a.liveOrders || b.rating - a.rating)
    .slice(0, 4);

  const liveGroupShare =
    validOrders.length > 0
      ? Math.round((validOrders.filter((o) => o.orderType === 'group').length / validOrders.length) * 100)
      : 61;

  const mixData = [
    { name: 'Group Orders', value: liveGroupShare },
    { name: 'Individual Orders', value: Math.max(0, 100 - liveGroupShare) },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="text-xs font-semibold uppercase tracking-wider text-orange-600">
          Platform Administration · RGIPT Pilot + Live Demo State
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Campus Crave Analytics
        </h1>
        <p className="text-sm text-slate-600">
          Tracking student retention, group commerce GMV, and hostel-wise adoption.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={<Users className="h-5 w-5 text-orange-600" />}
          label="Registered Students"
          value={`${DEMO_STUDENTS.length * 18}`}
          sub="20 demo profiles seeded · 68% retention"
        />
        <KpiCard
          icon={<Wallet className="h-5 w-5 text-emerald-600" />}
          label="Total Campus GMV"
          value={`₹${baseGmv.toLocaleString('en-IN')}`}
          sub={`Live session: ₹${liveGmv} (${deliveredOrders} delivered) · AOV: ₹${avgOrderValue}`}
        />
        <KpiCard
          icon={<ShoppingBag className="h-5 w-5 text-purple-600" />}
          label="Total Group Orders"
          value={`${totalGroupOrders}`}
          sub={`${groups.length} active open groups now`}
        />
        <KpiCard
          icon={<Store className="h-5 w-5 text-amber-600" />}
          label="Partners & Campuses"
          value={`${restaurants.length} / 1`}
          sub="RGIPT Jais · 5 hostels active"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Monthly GMV Trend (₹)</h3>
              <p className="text-xs text-slate-500">Illustrative pilot growth trajectory</p>
            </div>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ADMIN_ANALYTICS_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="gmv"
                  stroke="#ea580c"
                  fill="#ffedd5"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          <h3 className="font-bold text-slate-900">Order Mix</h3>
          <p className="text-xs text-slate-500">Group commerce share</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={mixData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {mixData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs font-semibold">
            <span className="text-orange-600">● Group: {liveGroupShare}%</span>
            <span className="text-purple-600">● Individual: {100 - liveGroupShare}%</span>
          </div>
        </div>
      </div>

      {/* Hostel-wise Performance */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">Hostel-wise Order Volume (RGIPT)</h3>
            <p className="text-xs text-slate-500">F-Block & Hostel A lead group-order adoption</p>
          </div>
          <Building2 className="h-4 w-4 text-slate-500" />
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dynamicHostels}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="hostel" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#7c3aed" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Popular Restaurants */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-bold text-slate-900">Most Popular Campus Restaurants (Demo + Live)</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularRestaurants.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <div className="font-semibold text-slate-900">{r.name}</div>
              <div className="text-xs text-slate-500">{r.cuisine}</div>
              <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                <span className="text-emerald-700">★ {r.rating}</span>
                <span className="text-orange-600">{r.liveOrders} live orders</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        {icon}
      </div>
      <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
    </div>
  );
}
