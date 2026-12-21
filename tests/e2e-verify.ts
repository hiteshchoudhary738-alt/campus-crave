import assert from 'node:assert/strict';
import { DEMO_RESTAURANTS, DEMO_STUDENTS } from '../src/data/demoSeed.js';
import { calculateGroupSavings } from '../src/lib/savingsEngine.js';
import { recommendBudgetMeals, recommendGroupRestaurants } from '../src/lib/aiRecommender.js';
import {
  computeGroupSavings,
  validateAddCartItem,
  validateConsolidatedCheckout,
  validateJoinGroup,
  validateMemberPayment,
  validateQtyUpdate,
  type CampusGroupOrder,
} from '../src/lib/groupOrderLogic.js';
import { swiggyMcpService } from '../server/src/services/swiggyMcp.js';

async function runTests() {
  let passed = 0;
  const check = (name: string, fn: () => void) => {
    fn();
    passed++;
    console.log(`✓ ${name}`);
  };

  const biryaniRest = DEMO_RESTAURANTS[0];
  const [sA, sB, sC, sD, sE] = DEMO_STUDENTS.slice(0, 5);

  const sampleGroup: CampusGroupOrder = {
    id: 'g-test',
    code: 'FBLK99',
    groupName: 'F-Block Dinner',
    restaurantId: biryaniRest.id,
    restaurantName: biryaniRest.name,
    hostId: sA.id,
    hostName: sA.name,
    hostel: 'F-Block',
    deadlineLabel: 'In 45 mins',
    expiresAt: Date.now() + 45 * 60_000,
    paymentMode: 'individual',
    stage: 'joining',
    createdAt: 'Now',
    members: [
      { studentId: sA.id, studentName: sA.name, hostel: 'F-Block', paymentStatus: 'pending' },
      { studentId: sB.id, studentName: sB.name, hostel: 'F-Block', paymentStatus: 'pending' },
    ],
    items: [
      { id: 'i1', studentId: sA.id, studentName: sA.name, menuItem: biryaniRest.items[0], quantity: 2 },
      { id: 'i2', studentId: sB.id, studentName: sB.name, menuItem: biryaniRest.items[1], quantity: 2 },
    ],
  };

  // Edge cases
  check('Invalid invite code rejected', () => {
    const res = validateJoinGroup(undefined, sC.id);
    assert.equal(res.ok, false);
  });

  check('Duplicate join rejected', () => {
    const res = validateJoinGroup(sampleGroup, sA.id);
    assert.equal(res.ok, false);
  });

  check('Expired deadline rejected', () => {
    const res = validateJoinGroup(sampleGroup, sC.id, sampleGroup.expiresAt + 1000);
    assert.equal(res.ok, false);
  });

  check('Valid Student C join accepted', () => {
    const res = validateJoinGroup(sampleGroup, sC.id);
    assert.equal(res.ok, true);
  });

  check('Unauthorized qty update by another student rejected', () => {
    const res = validateQtyUpdate(sampleGroup, 'i1', sB.id);
    assert.equal(res.ok, false);
  });

  check('Owner qty update allowed', () => {
    const res = validateQtyUpdate(sampleGroup, 'i1', sA.id);
    assert.equal(res.ok, true);
  });

  check('Closed restaurant blocks adding items', () => {
    const closedRest = { ...biryaniRest, isOpen: false };
    const res = validateAddCartItem(sampleGroup, closedRest, biryaniRest.items[0]);
    assert.equal(res.ok, false);
  });

  check('Empty cart checkout blocked', () => {
    const emptyGroup = { ...sampleGroup, items: [], stage: 'paid' as const };
    const res = validateConsolidatedCheckout(emptyGroup);
    assert.equal(res.ok, false);
  });

  check('Duplicate payment blocked', () => {
    const lockedPaid: CampusGroupOrder = {
      ...sampleGroup,
      stage: 'locked',
      members: [
        { studentId: sA.id, studentName: sA.name, hostel: 'F-Block', paymentStatus: 'paid' },
        { studentId: sB.id, studentName: sB.name, hostel: 'F-Block', paymentStatus: 'pending' },
      ],
    };
    assert.equal(validateMemberPayment(lockedPaid, sA.id).ok, false);
    assert.equal(validateMemberPayment(lockedPaid, sB.id).ok, true);
  });

  check('Host cancellation blocks new joins', () => {
    const cancelled = { ...sampleGroup, stage: 'cancelled' as const };
    assert.equal(validateJoinGroup(cancelled, sD.id).ok, false);
  });

  // Savings Engine
  check('5-student Squad Feast unlocks 20% + free delivery', () => {
    const savings = calculateGroupSavings([
      { studentId: sA.id, studentName: sA.name, itemsTotal: 350 },
      { studentId: sB.id, studentName: sB.name, itemsTotal: 320 },
      { studentId: sC.id, studentName: sC.name, itemsTotal: 300 },
      { studentId: sD.id, studentName: sD.name, itemsTotal: 280 },
      { studentId: sE.id, studentName: sE.name, itemsTotal: 350 },
    ]);
    assert.equal(savings.subtotal, 1600);
    assert.equal(savings.discountPercent, 20);
    assert.equal(savings.discountAmount, 320);
    assert.equal(savings.deliveryFee, 0);
    assert.equal(savings.grandTotal, 1280);
    assert.ok(savings.totalSaved > 320);
  });

  check('computeGroupSavings matches sampleGroup', () => {
    const res = computeGroupSavings(sampleGroup);
    assert.equal(res.subtotal, 716);
    assert.equal(res.discountPercent, 10);
  });

  // AI Recommender
  check('Budget Meal Assistant returns items <= ₹100', () => {
    const meals = recommendBudgetMeals(DEMO_RESTAURANTS, 100, true);
    assert.ok(meals.length > 0);
    for (const m of meals) {
      assert.ok(m.item.price <= 100);
      assert.equal(m.item.isVeg, true);
    }
  });

  check('Group Food Recommendation returns top matches for 5 students', () => {
    const recs = recommendGroupRestaurants(DEMO_RESTAURANTS, 5, 140, false);
    assert.ok(recs.length > 0);
    assert.equal(recs[0].estimatedGroupDiscountPct, 10);
  });

  // Swiggy MCP fallback
  const status = swiggyMcpService.getStatus();
  assert.equal(status.connected, false);
  assert.equal(status.source, 'simulated_fallback');
  const disc = await swiggyMcpService.discoverRestaurants('RGIPT');
  assert.equal(disc.source, 'simulated_fallback');
  assert.ok(disc.items.length > 0);
  passed++;
  console.log('✓ Swiggy MCP service reports simulated_fallback cleanly');

  console.log(`\nAll ${passed} E2E & edge-case checks passed!`);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
