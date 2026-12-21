import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Gift,
  Lock,
  LogOut,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_HOSTELS, DEMO_STUDENTS } from '../data/demoSeed';
import { useCampus, type LifecycleStage } from '../context/CampusContext';

const LIFECYCLE_STEPS: Array<{ key: LifecycleStage; label: string }> = [
  { key: 'created', label: 'Created' },
  { key: 'joining', label: 'Joining' },
  { key: 'locked', label: 'Locked' },
  { key: 'paid', label: 'Paid' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready_for_pickup', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export function GroupOrderWorkspace({
  initialJoinCode,
}: {
  initialJoinCode?: string;
}) {
  const {
    activeStudent,
    setActiveStudentById,
    restaurants,
    groups,
    activeGroupCode,
    setActiveGroupCode,
    createGroupOrder,
    joinGroupByCode,
    leaveGroup,
    cancelGroup,
    addGroupCartItem,
    updateGroupItemQty,
    lockGroupOrder,
    simulateMemberPayment,
    simulateHostPayment,
    placeConsolidatedGroupOrder,
    getGroupSavings,
    simulateFBlockJudgeDemo,
    setRole,
  } = useCampus();

  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [joinCode, setJoinCode] = useState(initialJoinCode ?? '');
  const [groupName, setGroupName] = useState('F-Block Dinner');
  const [selectedRestId, setSelectedRestId] = useState(restaurants[0].id);
  const [hostel, setHostel] = useState('F-Block');
  const [deadline, setDeadline] = useState('45');
  const [paymentMode, setPaymentMode] = useState<'individual' | 'host'>('individual');
  const [placedOrderNumber, setPlacedOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    if (initialJoinCode) {
      const code = initialJoinCode.toUpperCase();
      setJoinCode(code);
      const found = groups.find((g) => g.code.toUpperCase() === code);
      if (found) setActiveGroupCode(found.code);
    }
  }, [initialJoinCode]);

  const activeGroup =
    groups.find((g) => g.code === activeGroupCode) ?? groups[0] ?? null;
  const activeRestaurant = activeGroup
    ? restaurants.find((r) => r.id === activeGroup.restaurantId) ?? restaurants[0]
    : restaurants[0];

  const savings = activeGroup ? getGroupSavings(activeGroup) : null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(deadline) || 45;
    createGroupOrder({
      groupName,
      restaurantId: selectedRestId,
      hostel,
      deadlineLabel: `In ${mins} mins`,
      deadlineMinutes: mins,
      paymentMode,
    });
    setShowCreate(false);
  };

  const copyInviteLink = (code: string) => {
    const link = `${window.location.origin}/groups/${code}`;
    navigator.clipboard?.writeText(link);
    toast.success(`Invite link copied: ${link}`);
  };

  const currentStageIndex = activeGroup
    ? LIFECYCLE_STEPS.findIndex((s) => s.key === activeGroup.stage)
    : 0;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
            <Users className="h-3.5 w-3.5" /> Core USP · Group Commerce
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Campus Group Ordering
          </h1>
          <p className="text-sm text-slate-600">
            Combine hostel-mate orders, unlock squad discounts, and split payments automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => simulateFBlockJudgeDemo()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
          >
            <Sparkles className="h-4 w-4" /> Judge Demo: F-Block Dinner
          </button>
          <button
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" /> Create Group
          </button>
        </div>
      </div>

      {/* Create Group Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-3"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Group Name
            </label>
            <input
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. F-Block Dinner"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Restaurant
            </label>
            <select
              value={selectedRestId}
              onChange={(e) => setSelectedRestId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.cuisine})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Hostel / Block
            </label>
            <select
              value={hostel}
              onChange={(e) => setHostel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            >
              {DEMO_HOSTELS.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name} ({h.dropPoint})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Joining Deadline
            </label>
            <input
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Payment Model
            </label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as 'individual' | 'host')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
            >
              <option value="individual">Individual Split Payment</option>
              <option value="host">Host Pays Full Bill</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Launch Group Order
            </button>
          </div>
        </form>
      )}

      {/* Join & Active Group Selector */}
      <div className="grid gap-4 md:grid-cols-12">
        {/* Left: Open Groups List & Join Code */}
        <div className="space-y-3 md:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800">Join via Invite Code</h3>
            <div className="mt-2 flex gap-2">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g. CRV482"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase focus:border-orange-500 focus:outline-none"
              />
              <button
                onClick={() => joinGroupByCode(joinCode)}
                className="rounded-xl bg-orange-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Join
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-2 text-sm font-semibold text-slate-800">
              Active Campus Groups ({groups.length})
            </h3>
            <div className="space-y-2">
              {groups.map((g) => {
                const isSelected = g.code === activeGroup?.code;
                return (
                  <button
                    key={g.id}
                    onClick={() => setActiveGroupCode(g.code)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/70'
                        : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{g.groupName}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {g.code}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      {g.restaurantName} · {g.hostel} · {g.members.length} members
                    </div>
                    <div className="mt-1 text-[11px] font-medium uppercase tracking-wide text-orange-600">
                      Stage: {g.stage.replace(/_/g, ' ')}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Active Group Workspace */}
        {activeGroup && savings && (
          <div className="space-y-4 md:col-span-8">
            {/* Group Header + Invite Link + Student Switcher */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">
                      {activeGroup.groupName}
                    </h2>
                    <span className="rounded-lg bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-700">
                      {activeGroup.code}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {activeGroup.restaurantName} · {activeGroup.hostel} · Deadline:{' '}
                    {activeGroup.deadlineLabel} ·{' '}
                    <span className="font-medium text-slate-800">
                      {activeGroup.paymentMode === 'individual'
                        ? 'Individual Split Pay'
                        : 'Host Pays Full Bill'}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => copyInviteLink(activeGroup.code)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Invite Link
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(activeGroup.code);
                      toast.success(`Code ${activeGroup.code} copied!`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share Code
                  </button>
                  {activeGroup.hostId === activeStudent.id &&
                    activeGroup.stage !== 'cancelled' &&
                    activeGroup.stage !== 'delivered' && (
                      <button
                        onClick={() => {
                          if (window.confirm(`Cancel group "${activeGroup.groupName}"?`)) {
                            cancelGroup(activeGroup.code);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Cancel Group
                      </button>
                    )}
                  {activeGroup.hostId !== activeStudent.id &&
                    activeGroup.members.some((m) => m.studentId === activeStudent.id) &&
                    (activeGroup.stage === 'joining' || activeGroup.stage === 'created') && (
                      <button
                        onClick={() => leaveGroup(activeGroup.code)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Leave
                      </button>
                    )}
                </div>
              </div>

              {/* 8-Stage Lifecycle Progress */}
              <div className="mt-4 overflow-x-auto pb-1">
                <div className="flex min-w-[600px] items-center justify-between gap-1">
                  {LIFECYCLE_STEPS.map((step, idx) => {
                    const done = idx <= currentStageIndex;
                    return (
                      <div key={step.key} className="flex flex-1 flex-col items-center">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                            done
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span
                          className={`mt-1 text-center text-[10px] font-medium ${
                            done ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Student Simulator Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
                <div className="text-xs text-slate-600">
                  Acting as student:{' '}
                  <b className="text-slate-900">{activeStudent.name}</b> ({activeStudent.hostel})
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={activeStudent.id}
                    onChange={(e) => setActiveStudentById(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {DEMO_STUDENTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.hostel})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => joinGroupByCode(activeGroup.code)}
                    className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Join as {activeStudent.name.split(' ')[0]}
                  </button>
                </div>
              </div>
            </div>

            {/* Add Food to Shared Cart (while joining) */}
            {(activeGroup.stage === 'joining' || activeGroup.stage === 'created') && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-900">
                  Add dishes from {activeRestaurant.name} as {activeStudent.name.split(' ')[0]}
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {activeRestaurant.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 p-2.5"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`h-2.5 w-2.5 rounded-sm border ${
                              item.isVeg
                                ? 'border-emerald-600 bg-emerald-500'
                                : 'border-red-600 bg-red-500'
                            }`}
                          />
                          <span className="truncate text-sm font-medium text-slate-900">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-600">
                          ₹{item.price}
                        </div>
                      </div>
                      <button
                        disabled={!item.isAvailable}
                        onClick={() => addGroupCartItem(activeGroup.code, item)}
                        className="rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 disabled:opacity-40"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shared Cart Grouped by Student + Savings Breakdown */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <ShoppingBag className="h-4 w-4 text-orange-600" /> Shared Cart by Student
                </h3>
                {activeGroup.items.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    No items yet. Add dishes above to start building the group cart.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {activeGroup.members.map((member) => {
                      const memberItems = activeGroup.items.filter(
                        (i) => i.studentId === member.studentId
                      );
                      if (memberItems.length === 0) return null;
                      return (
                        <div
                          key={member.studentId}
                          className="rounded-xl border border-slate-100 bg-slate-50/60 p-3"
                        >
                          <div className="mb-1.5 text-xs font-bold text-slate-800">
                            {member.studentName}
                          </div>
                          <div className="space-y-1.5">
                            {memberItems.map((line) => (
                              <div
                                key={line.id}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="text-slate-700">{line.menuItem.name}</span>
                                <div className="flex items-center gap-2">
                                  {(activeGroup.stage === 'joining' ||
                                    activeGroup.stage === 'created') && (
                                    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1">
                                      <button
                                        onClick={() =>
                                          updateGroupItemQty(activeGroup.code, line.id, -1)
                                        }
                                        className="p-0.5 text-slate-600"
                                      >
                                        <Minus className="h-3 w-3" />
                                      </button>
                                      <span className="px-1 font-semibold">{line.quantity}</span>
                                      <button
                                        onClick={() =>
                                          updateGroupItemQty(activeGroup.code, line.id, 1)
                                        }
                                        className="p-0.5 text-slate-600"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </button>
                                    </div>
                                  )}
                                  <span className="w-12 text-right font-semibold text-slate-900">
                                    ₹{line.menuItem.price * line.quantity}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Group Savings Engine & Split Payment Panel */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Gift className="h-4 w-4 text-emerald-600" /> Group Savings & Split Engine
                </h3>

                <div className="mt-3 space-y-2 rounded-xl bg-emerald-50/70 p-3.5 text-xs">
                  <div className="flex justify-between text-slate-700">
                    <span>Food Subtotal</span>
                    <b>₹{savings.subtotal}</b>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>
                      {savings.appliedTierLabel || 'Add more items/members to unlock 10–20% off'}
                    </span>
                    <b>-₹{savings.discountAmount}</b>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Group Delivery ({activeGroup.members.length} members)</span>
                    <b>{savings.deliveryFee === 0 ? 'FREE' : `₹${savings.deliveryFee}`}</b>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 pt-2 text-sm font-bold text-slate-900">
                    <span>Consolidated Total</span>
                    <span>₹{savings.grandTotal}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold text-emerald-800">
                    <span>Total Saved vs Ordering Separately</span>
                    <span>₹{savings.totalSaved} saved!</span>
                  </div>
                </div>

                {/* Split Breakdown + Simulated Payments */}
                <div className="mt-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Individual Contributions ({activeGroup.paymentMode === 'individual' ? 'Split Pay' : 'Host Pays'})
                  </div>
                  {savings.splits.map((sp) => {
                    const memberObj = activeGroup.members.find(
                      (m) => m.studentId === sp.studentId
                    );
                    const payStatus = memberObj?.paymentStatus ?? 'pending';
                    return (
                      <div
                        key={sp.studentId}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{sp.studentName}</div>
                          <div className="text-[11px] text-slate-500">
                            Share: ₹{sp.payableAmount} · Saved ₹{sp.savedAmount}
                          </div>
                        </div>

                        {activeGroup.stage === 'locked' &&
                          activeGroup.paymentMode === 'individual' &&
                          sp.itemsTotal > 0 && (
                            <div className="flex items-center gap-1.5">
                              {payStatus === 'paid' ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3" /> Paid
                                </span>
                              ) : (
                                <>
                                  {payStatus === 'failed' && (
                                    <span className="inline-flex items-center gap-1 text-red-600">
                                      <XCircle className="h-3 w-3" /> Failed
                                    </span>
                                  )}
                                  <button
                                    onClick={() =>
                                      simulateMemberPayment(activeGroup.code, sp.studentId, true)
                                    }
                                    className="rounded-lg bg-emerald-600 px-2 py-1 font-semibold text-white hover:bg-emerald-700"
                                  >
                                    Simulate Pay
                                  </button>
                                  <button
                                    onClick={() =>
                                      simulateMemberPayment(activeGroup.code, sp.studentId, false)
                                    }
                                    className="rounded-lg border border-red-200 px-2 py-1 font-semibold text-red-600 hover:bg-red-50"
                                  >
                                    Fail
                                  </button>
                                </>
                              )}
                            </div>
                          )}

                        {activeGroup.stage !== 'locked' && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              payStatus === 'paid'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {payStatus}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action Buttons: Lock -> Pay -> Send to Restaurant */}
                <div className="mt-4 space-y-2">
                  {(activeGroup.stage === 'joining' || activeGroup.stage === 'created') && (
                    <button
                      disabled={activeGroup.items.length === 0}
                      onClick={() => lockGroupOrder(activeGroup.code)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                    >
                      <Lock className="h-4 w-4" /> Lock Group Cart & Proceed to Payment
                    </button>
                  )}

                  {activeGroup.stage === 'locked' && activeGroup.paymentMode === 'host' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => simulateHostPayment(activeGroup.code, true)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                      >
                        <CreditCard className="h-4 w-4" /> Host Pay ₹{savings.grandTotal} (Sim UPI)
                      </button>
                      <button
                        onClick={() => simulateHostPayment(activeGroup.code, false)}
                        className="rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Sim Fail
                      </button>
                    </div>
                  )}

                  {activeGroup.stage === 'paid' && (
                    <div className="space-y-2">
                      <button
                        onClick={() => {
                          const ord = placeConsolidatedGroupOrder(activeGroup.code);
                          if (ord) setPlacedOrderNumber(ord.orderNumber);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Generate Consolidated Restaurant Order
                      </button>
                      {placedOrderNumber && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                          <b>Order {placedOrderNumber} Confirmed!</b> Consolidated order sent to{' '}
                          {activeGroup.restaurantName}.
                          <div className="mt-2 flex gap-2">
                            <button
                              onClick={() => navigate('/orders')}
                              className="rounded-lg bg-emerald-700 px-3 py-1 font-semibold text-white"
                            >
                              Track Order →
                            </button>
                            <button
                              onClick={() => {
                                setRole('partner');
                                navigate('/partner');
                              }}
                              className="rounded-lg border border-emerald-300 bg-white px-3 py-1 font-semibold text-emerald-800"
                            >
                              Open Partner View →
                            </button>
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setRole('partner');
                          navigate('/partner');
                        }}
                        className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Switch to Partner Dashboard to Accept & Fulfill →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
