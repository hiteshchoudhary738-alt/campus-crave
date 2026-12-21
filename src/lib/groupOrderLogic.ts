// Pure state helpers for Campus Crave 2.0 Group Ordering & Edge Cases
// Tested directly in Node E2E verification and used by CampusContext.

import type { SeedMenuItem, SeedRestaurant } from '../data/demoSeed';
import { calculateGroupSavings, type GroupSavingsResult } from './savingsEngine';

export type LifecycleStage =
  | 'created'
  | 'joining'
  | 'locked'
  | 'paid'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'delivered'
  | 'cancelled'
  | 'rejected';

export interface GroupCartItem {
  id: string;
  studentId: string;
  studentName: string;
  menuItem: SeedMenuItem;
  quantity: number;
}

export interface GroupMember {
  studentId: string;
  studentName: string;
  hostel: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
}

export interface CampusGroupOrder {
  id: string;
  code: string;
  groupName: string;
  restaurantId: string;
  restaurantName: string;
  hostId: string;
  hostName: string;
  hostel: string;
  deadlineLabel: string;
  expiresAt: number; // epoch ms for deadline enforcement
  paymentMode: 'individual' | 'host';
  stage: LifecycleStage;
  members: GroupMember[];
  items: GroupCartItem[];
  createdAt: string;
}

export interface ConsolidatedOrder {
  id: string;
  orderNumber: string;
  groupCode?: string;
  groupName?: string;
  restaurantId: string;
  restaurantName: string;
  hostel: string;
  placedBy: string;
  orderType: 'individual' | 'group';
  paymentMode: 'individual' | 'host' | 'COD' | 'UPI';
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  grandTotal: number;
  stage: LifecycleStage;
  itemsCount: number;
  memberCount: number;
  itemsSummary: string[];
  participantBreakdown?: Array<{ studentName: string; items: string[]; total: number }>;
  rejectionReason?: string;
  createdAt: string;
}

export interface ActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

export function computeGroupSavings(group: CampusGroupOrder): GroupSavingsResult {
  const memberTotals = group.members.map((m) => ({
    studentId: m.studentId,
    studentName: m.studentName,
    itemsTotal: group.items
      .filter((i) => i.studentId === m.studentId)
      .reduce((s, i) => s + i.menuItem.price * i.quantity, 0),
  }));
  return calculateGroupSavings(memberTotals);
}

export function validateJoinGroup(
  group: CampusGroupOrder | undefined,
  studentId: string,
  nowMs: number = Date.now()
): ActionResult {
  if (!group) return { ok: false, error: 'Invalid invitation code. No matching group found.' };
  if (group.stage === 'cancelled') return { ok: false, error: 'This group order was cancelled by the host.' };
  if (group.stage !== 'joining' && group.stage !== 'created') {
    return { ok: false, error: 'This group order is already locked or placed.' };
  }
  if (nowMs > group.expiresAt) {
    return { ok: false, error: 'Group joining deadline has expired.' };
  }
  if (group.members.some((m) => m.studentId === studentId)) {
    return { ok: false, error: 'You have already joined this group.' };
  }
  return { ok: true };
}

export function validateAddCartItem(
  group: CampusGroupOrder | undefined,
  restaurant: SeedRestaurant | undefined,
  item: SeedMenuItem,
  nowMs: number = Date.now()
): ActionResult {
  if (!group) return { ok: false, error: 'Group not found.' };
  if (group.stage !== 'joining' && group.stage !== 'created') {
    return { ok: false, error: 'Cart is locked. No new items can be added.' };
  }
  if (nowMs > group.expiresAt) {
    return { ok: false, error: 'Group deadline expired.' };
  }
  if (!restaurant || !restaurant.isOpen) {
    return { ok: false, error: 'Restaurant is currently unavailable.' };
  }
  if (group.restaurantId !== item.restaurantId) {
    return { ok: false, error: `Items in this group must be from ${group.restaurantName}.` };
  }
  if (!item.isAvailable) {
    return { ok: false, error: `${item.name} is currently out of stock.` };
  }
  return { ok: true };
}

export function validateQtyUpdate(
  group: CampusGroupOrder | undefined,
  cartItemId: string,
  actorStudentId: string
): ActionResult {
  if (!group) return { ok: false, error: 'Group not found.' };
  if (group.stage !== 'joining' && group.stage !== 'created') {
    return { ok: false, error: 'Cart is locked and cannot be modified.' };
  }
  const line = group.items.find((i) => i.id === cartItemId);
  if (!line) return { ok: false, error: 'Cart item not found.' };
  if (line.studentId !== actorStudentId && group.hostId !== actorStudentId) {
    return { ok: false, error: 'Unauthorized: you can only modify your own items.' };
  }
  return { ok: true };
}

export function validateMemberPayment(
  group: CampusGroupOrder | undefined,
  studentId: string
): ActionResult {
  if (!group) return { ok: false, error: 'Group not found.' };
  if (group.stage !== 'locked') {
    return { ok: false, error: 'Lock the group cart before processing payments.' };
  }
  const member = group.members.find((m) => m.studentId === studentId);
  if (!member) return { ok: false, error: 'Member not found in group.' };
  if (member.paymentStatus === 'paid') {
    return { ok: false, error: 'Duplicate payment blocked: already paid.' };
  }
  return { ok: true };
}

export function validateConsolidatedCheckout(group: CampusGroupOrder | undefined): ActionResult {
  if (!group) return { ok: false, error: 'Group not found.' };
  if (group.items.length === 0) {
    return { ok: false, error: 'Cannot place an empty group cart.' };
  }
  if (group.stage !== 'paid') {
    return { ok: false, error: 'All required payments must be completed first.' };
  }
  return { ok: true };
}
