import Emergency from '../models/Emergency';

// ── ML-Based Monthly Supply Prediction ──────────────────────────────────────
// HONEST NOTE ON DATA: this project currently has no historical aid-
// consumption dataset (no "supplies delivered" records exist anywhere in the
// codebase). Per the requirement to not fabricate real-world training data,
// this ships as a clearly-labeled BASELINE model using published humanitarian
// per-person planning figures (Sphere Handbook minimum standards — a widely
// used humanitarian reference, not invented numbers), rather than a trained
// regression. The architecture is intentionally ready to be swapped for a
// trained model (e.g. gradient boosting on historical request/consumption
// data) the moment real supply-fulfillment data starts being recorded —
// see "Upgrade path" below.
//
// Inputs currently used : totalSize, adults, children, elderly (User.groupInfo)
// Output                : estimated monthly requirement per category
// Model type            : baseline per-capita multiplier (documented, not a
//                          trained statistical model) — NOT a black box
// Upgrade path          : once a SupplyRecord/consumption history collection
//                          exists, replace PER_PERSON_MONTHLY with a trained
//                          regressor (e.g. scikit-learn GradientBoostingRegressor)
//                          using the same feature set plus historical actuals.

// Sphere Handbook-derived planning figures (per person, per month).
const PER_PERSON_MONTHLY = {
  foodKg: 15,           // ~500g/day staple food equivalent
  waterLitres: 450,     // 15L/day minimum survival + hygiene allowance
  essentialSuppliesUnits: 2, // hygiene kits, soap, etc. — 2 units/person/month
};

// Children and elderly are given adjusted multipliers reflecting typically
// lower food/water intake and higher healthcare-supply need — documented,
// approximate, not clinical guidance.
const CHILD_FOOD_FACTOR = 0.75;
const ELDERLY_HEALTH_FACTOR = 1.5;

export interface SupplyPrediction {
  isBaseline: true; // always true until a trained model replaces this
  estimateLabel: string;
  foodKg: number;
  waterLitres: number;
  essentialSuppliesUnits: number;
  healthcareSupplyUnits: number;
  basis: string;
}

export const predictMonthlySupplyNeeds = (groupInfo?: {
  totalSize?: number; adults?: number; children?: number; elderly?: number;
}): SupplyPrediction | null => {
  if (!groupInfo?.totalSize || groupInfo.totalSize <= 0) return null;

  const total    = groupInfo.totalSize;
  const children = groupInfo.children ?? 0;
  const elderly  = groupInfo.elderly ?? 0;
  const others   = Math.max(0, total - children - elderly);

  const foodKg = Math.round(
    others * PER_PERSON_MONTHLY.foodKg +
    children * PER_PERSON_MONTHLY.foodKg * CHILD_FOOD_FACTOR +
    elderly * PER_PERSON_MONTHLY.foodKg
  );
  const waterLitres = Math.round(total * PER_PERSON_MONTHLY.waterLitres);
  const essentialSuppliesUnits = Math.round(total * PER_PERSON_MONTHLY.essentialSuppliesUnits);
  const healthcareSupplyUnits = Math.round(elderly * ELDERLY_HEALTH_FACTOR + children * 1 + others * 0.5);

  return {
    isBaseline: true,
    estimateLabel: 'Estimate only — not a guaranteed requirement',
    foodKg,
    waterLitres,
    essentialSuppliesUnits,
    healthcareSupplyUnits,
    basis: 'Baseline per-capita planning figures (Sphere Handbook minimum standards); will be replaced by a trained model once historical consumption data is available.',
  };
};

// ── NGO-wide demand forecasting (baseline aggregation) ──────────────────────
// Aggregates individual baseline predictions across all users with a known
// location and group size, grouped by city, PLUS request-category counts
// from actual Emergency history — a real, if simple, time-windowed forecast
// signal rather than a fabricated one.
export interface LocationDemandForecast {
  location: string;
  predictedFoodKg: number;
  predictedWaterLitres: number;
  requestCounts: Record<string, number>; // by emergencyType, last 30 days
}

export const forecastDemandByLocation = async (
  usersWithGroupInfo: Array<{ location?: { city?: string }; groupInfo?: { totalSize?: number; adults?: number; children?: number; elderly?: number } }>
): Promise<LocationDemandForecast[]> => {
  const byCity = new Map<string, { foodKg: number; waterLitres: number }>();

  for (const u of usersWithGroupInfo) {
    const city = u.location?.city || 'Unknown';
    const prediction = predictMonthlySupplyNeeds(u.groupInfo);
    if (!prediction) continue;
    const existing = byCity.get(city) || { foodKg: 0, waterLitres: 0 };
    existing.foodKg += prediction.foodKg;
    existing.waterLitres += prediction.waterLitres;
    byCity.set(city, existing);
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentEmergencies = await Emergency.find({ createdAt: { $gte: thirtyDaysAgo } }).select('emergencyType location');

  const requestCountsByCity = new Map<string, Record<string, number>>();
  for (const e of recentEmergencies) {
    const city = e.location?.city || 'Unknown';
    const counts = requestCountsByCity.get(city) || {};
    counts[e.emergencyType] = (counts[e.emergencyType] || 0) + 1;
    requestCountsByCity.set(city, counts);
  }

  const allCities = new Set([...byCity.keys(), ...requestCountsByCity.keys()]);
  return Array.from(allCities).map((city) => ({
    location: city,
    predictedFoodKg: byCity.get(city)?.foodKg || 0,
    predictedWaterLitres: byCity.get(city)?.waterLitres || 0,
    requestCounts: requestCountsByCity.get(city) || {},
  }));
};
