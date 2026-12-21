import { useState } from 'react';
import { Bot, Send, Sparkles, Users, Utensils } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { recommendBudgetMeals, recommendGroupRestaurants } from '../lib/aiRecommender';

function parseStudentQuery(query: string): {
  budget: number | null;
  groupSize: number | null;
  vegOnly: boolean | null;
  cuisineHint: string | null;
} {
  const q = query.toLowerCase();
  const numMatches = q.match(/\d+/g)?.map(Number) ?? [];

  let groupSize: number | null = null;
  const wordNumbers: Record<string, number> = {
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
  };
  for (const [word, val] of Object.entries(wordNumbers)) {
    if (q.includes(word)) groupSize = val;
  }
  const peopleMatch = q.match(/(\d+)\s*(students|friends|people|members|guys)/);
  if (peopleMatch) groupSize = Number(peopleMatch[1]);

  const budgetMatch = q.match(/(?:₹|rs\.?|budget(?:\s*of)?|have|under)\s*(\d+)/);
  const budget = budgetMatch
    ? Number(budgetMatch[1])
    : numMatches.find((n) => n >= 40 && n !== groupSize) ?? null;

  const vegOnly = q.includes('non-veg') || q.includes('chicken')
    ? false
    : q.includes('veg')
    ? true
    : null;

  const cuisines = ['biryani', 'pizza', 'burger', 'dosa', 'chinese', 'noodles', 'momos', 'thali', 'roll'];
  const cuisineHint = cuisines.find((c) => q.includes(c)) ?? null;

  return { budget, groupSize, vegOnly, cuisineHint };
}

export function AiAssistantPanel({
  onSelectRestaurant,
}: {
  onSelectRestaurant: (restaurantId: string) => void;
}) {
  const { restaurants, orders } = useCampus();
  const [query, setQuery] = useState('');
  const [budget, setBudget] = useState(100);
  const [vegOnly, setVegOnly] = useState(false);
  const [cuisineHint, setCuisineHint] = useState<string | null>(null);
  const [groupSize, setGroupSize] = useState(5);
  const [perPersonBudget, setPerPersonBudget] = useState(160);
  const [parsedSummary, setParsedSummary] = useState<string | null>(null);

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const parsed = parseStudentQuery(query);
    if (parsed.vegOnly !== null) setVegOnly(parsed.vegOnly);
    setCuisineHint(parsed.cuisineHint);

    if (parsed.groupSize && parsed.budget) {
      setGroupSize(parsed.groupSize);
      setPerPersonBudget(Math.max(60, Math.round(parsed.budget / parsed.groupSize)));
      setParsedSummary(
        `Group query detected: ${parsed.groupSize} students · ₹${parsed.budget} total (~₹${Math.round(
          parsed.budget / parsed.groupSize
        )}/person)${parsed.vegOnly ? ' · Veg only' : ''}`
      );
    } else if (parsed.budget) {
      setBudget(parsed.budget);
      setParsedSummary(
        `Solo budget query detected: Under ₹${parsed.budget}${parsed.vegOnly ? ' · Veg only' : ''}${
          parsed.cuisineHint ? ` · Preference: ${parsed.cuisineHint}` : ''
        }`
      );
    } else {
      setParsedSummary('Showing best matches across campus menus.');
    }
  };

  const budgetMeals = recommendBudgetMeals(restaurants, budget, vegOnly, cuisineHint);
  const groupRecs = recommendGroupRestaurants(
    restaurants,
    groupSize,
    perPersonBudget,
    vegOnly
  );

  const lastOrderedRestaurant = orders[0]?.restaurantName;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
              <Bot className="h-3.5 w-3.5" /> Deterministic AI Demo · Menu-Backed Engine
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-slate-900">
              Smart Budget &amp; Group Meal Assistant
            </h2>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
            />
            Veg Only
          </label>
        </div>

        {/* Natural Language Query Bar */}
        <form onSubmit={handleQuerySubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Try: "I have ₹100. Suggest dinner." or "We are five students with a budget of ₹700."'
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-purple-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
          >
            <Send className="h-4 w-4" /> Ask Assistant
          </button>
        </form>

        <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => {
              setQuery('I have ₹100. Suggest dinner.');
              setBudget(100);
              setParsedSummary('Solo budget query detected: Under ₹100');
            }}
            className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200"
          >
            &ldquo;I have ₹100. Suggest dinner.&rdquo;
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery('We are five students with a budget of ₹700.');
              setGroupSize(5);
              setPerPersonBudget(140);
              setParsedSummary('Group query detected: 5 students · ₹700 total (~₹140/person)');
            }}
            className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-200"
          >
            &ldquo;We are five students with ₹700.&rdquo;
          </button>
        </div>

        {parsedSummary && (
          <div className="mt-3 rounded-xl bg-purple-50 px-3.5 py-2 text-xs font-medium text-purple-800">
            {parsedSummary}
            {lastOrderedRestaurant && ` · Recent favourite: ${lastOrderedRestaurant}`}
          </div>
        )}

        {/* Budget Meal Assistant */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Utensils className="h-4 w-4 text-orange-600" /> Budget Meal Finder
            </h3>
            <div className="flex gap-1.5">
              {[80, 100, 150, 200].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setBudget(amt)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    budget === amt
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Under ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {budgetMeals.map((rec) => (
              <button
                key={rec.item.id}
                onClick={() => onSelectRestaurant(rec.restaurantId)}
                className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left transition hover:border-orange-300 hover:bg-orange-50/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-orange-600">
                      {rec.restaurantName}
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-900 shadow-sm">
                      ₹{rec.item.price}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-slate-900">{rec.item.name}</div>
                </div>
                <p className="mt-2 text-[11px] text-slate-600">{rec.reason}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Group Food Recommendation */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Users className="h-4 w-4 text-purple-600" /> Group Food Recommendation
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5">
                Crew Size:
                <select
                  value={groupSize}
                  onChange={(e) => setGroupSize(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 px-2 py-1 font-semibold"
                >
                  {[2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} students
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5">
                Per Person:
                <select
                  value={perPersonBudget}
                  onChange={(e) => setPerPersonBudget(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 px-2 py-1 font-semibold"
                >
                  {[100, 130, 140, 160, 200, 250].map((b) => (
                    <option key={b} value={b}>
                      ₹{b}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {groupRecs.map((rec) => (
              <button
                key={rec.restaurant.id}
                onClick={() => onSelectRestaurant(rec.restaurant.id)}
                className="flex items-start justify-between rounded-xl border border-slate-200 p-3.5 text-left transition hover:border-purple-400"
              >
                <div>
                  <div className="font-bold text-slate-900">{rec.restaurant.name}</div>
                  <div className="text-xs text-slate-500">{rec.restaurant.cuisine}</div>
                  <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-purple-700">
                    <Sparkles className="h-3.5 w-3.5" /> {rec.matchReason}
                  </div>
                </div>
                <span className="rounded-lg bg-purple-50 px-2 py-1 text-xs font-bold text-purple-700">
                  ~₹{rec.estimatedPerPerson}/head
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
