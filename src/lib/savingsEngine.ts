// Configurable Group Savings & Split-Payment Engine

export interface SavingsRuleConfig {
  soloDeliveryFeePerPerson: number;
  groupBaseDeliveryFee: number;
  freeDeliveryMinMembers: number;
  tiers: Array<{
    minMembers: number;
    minTotal: number;
    discountPercent: number;
    label: string;
  }>;
}

export const DEFAULT_SAVINGS_CONFIG: SavingsRuleConfig = {
  soloDeliveryFeePerPerson: 25,
  groupBaseDeliveryFee: 20,
  freeDeliveryMinMembers: 4,
  tiers: [
    { minMembers: 5, minTotal: 1500, discountPercent: 20, label: 'Squad Feast (20% OFF · Demo)' },
    { minMembers: 4, minTotal: 900, discountPercent: 15, label: 'Hostel Crew (15% OFF · Demo)' },
    { minMembers: 2, minTotal: 450, discountPercent: 10, label: 'Duo Saver (10% OFF · Demo)' },
  ],
};

export interface MemberContributionInput {
  studentId: string;
  studentName: string;
  itemsTotal: number;
}

export interface MemberSplitBreakdown {
  studentId: string;
  studentName: string;
  itemsTotal: number;
  discountShare: number;
  deliveryShare: number;
  payableAmount: number;
  soloEquivalent: number;
  savedAmount: number;
}

export interface GroupSavingsResult {
  subtotal: number;
  memberCount: number;
  appliedTierLabel: string | null;
  discountPercent: number;
  discountAmount: number;
  deliveryFee: number;
  grandTotal: number;
  totalSoloEquivalent: number;
  totalSaved: number;
  splits: MemberSplitBreakdown[];
}

export function calculateGroupSavings(
  members: MemberContributionInput[],
  config: SavingsRuleConfig = DEFAULT_SAVINGS_CONFIG
): GroupSavingsResult {
  const activeMembers = members.filter((m) => m.itemsTotal > 0);
  const memberCount = Math.max(activeMembers.length, members.length, 1);
  const subtotal = Number(members.reduce((sum, m) => sum + m.itemsTotal, 0).toFixed(2));

  // Find highest eligible tier
  const matchedTier =
    config.tiers.find((t) => memberCount >= t.minMembers && subtotal >= t.minTotal) ?? null;

  const discountPercent = matchedTier ? matchedTier.discountPercent : 0;
  const discountAmount = Number(((subtotal * discountPercent) / 100).toFixed(2));

  const deliveryFee =
    subtotal === 0
      ? 0
      : memberCount >= config.freeDeliveryMinMembers
      ? 0
      : config.groupBaseDeliveryFee;

  const grandTotal = Number(Math.max(0, subtotal - discountAmount + deliveryFee).toFixed(2));

  const activeCount = Math.max(activeMembers.length, 1);
  const deliveryPerActive = Number((deliveryFee / activeCount).toFixed(2));

  const splits: MemberSplitBreakdown[] = members.map((m) => {
    const ratio = subtotal > 0 ? m.itemsTotal / subtotal : 0;
    const discountShare = Number((discountAmount * ratio).toFixed(2));
    const deliveryShare = m.itemsTotal > 0 ? deliveryPerActive : 0;
    const payableAmount = Number(
      Math.max(0, m.itemsTotal - discountShare + deliveryShare).toFixed(2)
    );
    const soloEquivalent =
      m.itemsTotal > 0 ? m.itemsTotal + config.soloDeliveryFeePerPerson : 0;
    const savedAmount = Number(Math.max(0, soloEquivalent - payableAmount).toFixed(2));

    return {
      studentId: m.studentId,
      studentName: m.studentName,
      itemsTotal: Number(m.itemsTotal.toFixed(2)),
      discountShare,
      deliveryShare,
      payableAmount,
      soloEquivalent: Number(soloEquivalent.toFixed(2)),
      savedAmount,
    };
  });

  const totalSoloEquivalent = Number(
    splits.reduce((s, x) => s + x.soloEquivalent, 0).toFixed(2)
  );
  const totalSaved = Number(Math.max(0, totalSoloEquivalent - grandTotal).toFixed(2));

  return {
    subtotal,
    memberCount,
    appliedTierLabel: matchedTier?.label ?? null,
    discountPercent,
    discountAmount,
    deliveryFee,
    grandTotal,
    totalSoloEquivalent,
    totalSaved,
    splits,
  };
}
