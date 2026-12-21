import type { SeedMenuItem, SeedRestaurant } from '../data/demoSeed';

export interface BudgetRecommendation {
  item: SeedMenuItem;
  restaurantName: string;
  restaurantId: string;
  reason: string;
}

export interface GroupFoodRecommendation {
  restaurant: SeedRestaurant;
  estimatedPerPerson: number;
  estimatedGroupDiscountPct: number;
  matchReason: string;
}

// Deterministic Budget Meal Assistant (labeled as deterministic demo when no LLM API is connected)
export function recommendBudgetMeals(
  restaurants: SeedRestaurant[],
  budget: number,
  vegOnly: boolean,
  cuisineHint?: string | null
): BudgetRecommendation[] {
  const candidates: BudgetRecommendation[] = [];
  const hint = cuisineHint?.toLowerCase().trim() || '';

  for (const r of restaurants) {
    if (!r.isOpen) continue;
    for (const item of r.items) {
      if (!item.isAvailable) continue;
      if (vegOnly && !item.isVeg) continue;
      if (item.price <= budget) {
        const leftover = budget - item.price;
        const matchesHint =
          hint.length > 0 &&
          (item.name.toLowerCase().includes(hint) ||
            item.category.toLowerCase().includes(hint) ||
            r.cuisine.toLowerCase().includes(hint));
        candidates.push({
          item,
          restaurantName: r.name,
          restaurantId: r.id,
          reason: matchesHint
            ? `Matches "${cuisineHint}" preference · ₹${item.price} (${r.deliveryTimeMins} min)`
            : leftover >= 35
            ? `Fits ₹${budget} budget with ₹${leftover} left for a drink/side`
            : `Great value pick under ₹${budget} (${r.deliveryTimeMins} min)`,
        });
      }
    }
  }

  return candidates
    .sort((a, b) => {
      const aHint =
        hint &&
        (a.item.name.toLowerCase().includes(hint) ||
          a.item.category.toLowerCase().includes(hint))
          ? 1
          : 0;
      const bHint =
        hint &&
        (b.item.name.toLowerCase().includes(hint) ||
          b.item.category.toLowerCase().includes(hint))
          ? 1
          : 0;
      return (
        bHint - aHint ||
        b.item.price - a.item.price ||
        (b.item.popular ? 1 : 0) - (a.item.popular ? 1 : 0)
      );
    })
    .slice(0, 6);
}

// Deterministic Group Food Recommendation Engine
export function recommendGroupRestaurants(
  restaurants: SeedRestaurant[],
  groupSize: number,
  perPersonBudget: number,
  vegOnly: boolean
): GroupFoodRecommendation[] {
  const totalBudget = groupSize * perPersonBudget;
  const estDiscountPct =
    groupSize >= 5 && totalBudget >= 1500
      ? 20
      : groupSize >= 4 && totalBudget >= 900
      ? 15
      : groupSize >= 2 && totalBudget >= 450
      ? 10
      : 0;

  return restaurants
    .filter((r) => r.isOpen)
    .map((r) => {
      const eligibleItems = r.items.filter((i) => i.isAvailable && (!vegOnly || i.isVeg));
      const avgPrice =
        eligibleItems.length > 0
          ? eligibleItems.reduce((s, i) => s + i.price, 0) / eligibleItems.length
          : r.costForOne;
      const discountedPerPerson = Math.round(avgPrice * (1 - estDiscountPct / 100));

      return {
        restaurant: r,
        estimatedPerPerson: discountedPerPerson,
        estimatedGroupDiscountPct: estDiscountPct,
        matchReason:
          discountedPerPerson <= perPersonBudget
            ? `Matches ${groupSize}-person crew (~₹${discountedPerPerson}/person after ${estDiscountPct}% group savings)`
            : `Popular for ${r.cuisine} (${r.rating}★ · ${r.deliveryTimeMins} min)`,
      };
    })
    .filter((rec) => rec.restaurant.items.some((i) => !vegOnly || i.isVeg))
    .sort((a, b) => {
      const aFits = a.estimatedPerPerson <= perPersonBudget ? 1 : 0;
      const bFits = b.estimatedPerPerson <= perPersonBudget ? 1 : 0;
      return bFits - aFits || b.restaurant.rating - a.restaurant.rating;
    })
    .slice(0, 4);
}
