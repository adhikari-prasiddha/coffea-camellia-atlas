import type {
  BrewAndCulinaryRecipe,
  CaffeineSensitivity,
  CalculatorInput,
  CalculatorResult,
  ConditionAlert,
  DecayPoint,
  HealthConditionRule,
  SpeciesMixOption,
} from '@/types/database';

const SENSITIVITY_FACTORS: Record<CaffeineSensitivity, number> = {
  high: 2.5,
  normal: 4.5,
  low: 5.5,
};

export const SPECIES_MIX_CONFIG: Record<
  SpeciesMixOption,
  { label: string; caffeineMultiplier: number; description: string }
> = {
  '100_arabica': {
    label: '100% Arabica',
    caffeineMultiplier: 1.0,
    description: 'Baseline specialty caffeine (~1.2% dry weight), clean acidity & floral aromatics.',
  },
  '70_30_blend': {
    label: '70/30 Arabica-Robusta',
    caffeineMultiplier: 1.3,
    description: 'Traditional Italian espresso crema blend (+30% caffeine boost).',
  },
  '100_robusta': {
    label: '100% Robusta',
    caffeineMultiplier: 2.0,
    description: 'High-caffeine Canephora (~2.4% dry weight), bold bitterness & dense crema.',
  },
  decaf: {
    label: 'Swiss Water Decaf',
    caffeineMultiplier: 0.04,
    description: '99.9% caffeine-free (~2–4 mg/cup residual) retaining polyphenols.',
  },
};

export function parseBedtimeMinutes(bedtime: string): number {
  const parts = bedtime.split(':');
  const hours = Number.parseInt(parts[0] ?? '22', 10);
  const minutes = Number.parseInt(parts[1] ?? '30', 10);
  const safeHours = Number.isFinite(hours) ? Math.min(23, Math.max(0, hours)) : 22;
  const safeMinutes = Number.isFinite(minutes) ? Math.min(59, Math.max(0, minutes)) : 30;
  return safeHours * 60 + safeMinutes;
}

export function formatMinutesAsClock(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function calculateCaffeineSafety(
  input: CalculatorInput,
  allRules: HealthConditionRule[],
  selectedRecipe: BrewAndCulinaryRecipe,
): CalculatorResult {
  const safeWeight = Math.max(25, Math.min(220, Number.isFinite(input.weightKg) ? input.weightKg : 68));
  const safeAge = Math.max(8, Math.min(110, Number.isFinite(input.ageYears) ? input.ageYears : 30));

  const isUnder18 = safeAge < 18;
  const effectiveSlugs = new Set(input.selectedConditionSlugs);
  if (isUnder18) {
    effectiveSlugs.add('adolescent_under_18');
  }
  if (effectiveSlugs.size === 0) {
    effectiveSlugs.add('healthy_adult');
  }

  const activeRules = allRules.filter((rule) =>
    effectiveSlugs.has(rule.condition_slug),
  );
  const fallbackRules =
    activeRules.length > 0
      ? activeRules
      : allRules.filter((rule) => rule.condition_slug === 'healthy_adult');

  // 1. Weight-based ceiling
  const sensitivityFactor = SENSITIVITY_FACTORS[input.sensitivity];
  const rawWeightCeiling = isUnder18
    ? Math.min(safeWeight * 3.0, 100)
    : Math.min(safeWeight * sensitivityFactor, 400);
  const weightCeilingMg = Math.round(rawWeightCeiling);

  // 2. Strictest clinical bounds across all active conditions
  const conditionDailyCapMg = Math.min(
    ...fallbackRules.map((rule) => rule.max_daily_caffeine_mg),
  );
  const finalMaxSingleDoseMg = Math.min(
    ...fallbackRules.map((rule) => rule.max_single_dose_mg),
  );
  const strictestCutoffHours = Math.max(
    ...fallbackRules.map((rule) => rule.cutoff_hours_before_bed),
  );

  const finalMaxDailyMg = Math.min(weightCeilingMg, conditionDailyCapMg);

  const limitingFactors: string[] = [];
  if (weightCeilingMg <= conditionDailyCapMg) {
    limitingFactors.push(
      isUnder18
        ? `Adolescent 3 mg/kg weight cap (${weightCeilingMg} mg)`
        : `Body-weight & ${input.sensitivity} sensitivity ceiling (${weightCeilingMg} mg)`,
    );
  }
  for (const rule of fallbackRules) {
    if (rule.max_daily_caffeine_mg === conditionDailyCapMg) {
      limitingFactors.push(`${rule.condition_name} daily cap (${rule.max_daily_caffeine_mg} mg)`);
    }
  }

  // 3. Pregnancy extends CYP1A2 half-life from ~5h to ~12h
  const isPregnant = effectiveSlugs.has('pregnancy_breastfeeding');
  const halfLifeHours = isPregnant ? 12 : 5;

  // 4. Bedtime and last safe intake calculation
  const bedtimeMinutes = parseBedtimeMinutes(input.bedtime);
  const lastSafeMinutes = bedtimeMinutes - strictestCutoffHours * 60;
  const lastSafeIntakeTime = formatMinutesAsClock(lastSafeMinutes);

  // 5. Serving & Gram Ratio Scaling for their safe single-dose cap
  const caffeinePerServingMg = Math.max(1, selectedRecipe.est_caffeine_mg);
  const safeMaxServingsPerDay = Number(
    Math.max(0, finalMaxDailyMg / caffeinePerServingMg).toFixed(1),
  );

  const singleDoseScale = Math.min(1, finalMaxSingleDoseMg / caffeinePerServingMg);
  const recommendedServingCoffeeG = Number(
    (selectedRecipe.base_coffee_g * singleDoseScale).toFixed(1),
  );
  const recommendedServingWaterMl = Math.round(
    selectedRecipe.base_water_ml * singleDoseScale,
  );
  const recommendedServingMilkMl = Math.round(
    selectedRecipe.base_milk_ml * singleDoseScale,
  );

  // 6. Cross-check brew method & condition-specific alerts
  const alerts: ConditionAlert[] = [];

  for (const rule of fallbackRules) {
    const isAvoided = rule.avoid_brew_methods.some(
      (method) => method.toLowerCase() === selectedRecipe.title.toLowerCase(),
    );

    if (isAvoided) {
      let detail = `${selectedRecipe.title} is flagged for ${rule.condition_name}. Recommended alternatives: ${rule.recommended_brew_methods.join(', ')}.`;

      if (rule.condition_slug === 'heart_hypertension') {
        detail = `Unfiltered or concentrated brews like ${selectedRecipe.title} retain diterpenes (cafestol & kahweol) or deliver rapid caffeine surges that raise LDL cholesterol and blood pressure. Switch to paper-filtered V60 Pour-Over or Swiss Water Decaf.`;
      } else if (rule.condition_slug === 'kidney_ckd_stones') {
        detail = `${selectedRecipe.title} raises potassium, phosphorus (from dairy milk), or urinary oxalate/calcium stone load. Opt for light/medium black paper-filtered coffee paired with plain water.`;
      } else if (rule.condition_slug === 'gerd_acid_reflux') {
        detail = `${selectedRecipe.title} carries higher titratable acidity or volume that can relax the lower esophageal sphincter. Choose low-acid Cold Brew Concentrate diluted with milk or water after a meal.`;
      } else if (rule.condition_slug === 'type_2_diabetes') {
        detail = `${selectedRecipe.title} adds dairy lactose or refined sugar that can spike post-prandial glucose. Choose unsweetened black V60 Pour-Over or Americano.`;
      }

      alerts.push({
        conditionSlug: rule.condition_slug,
        conditionName: rule.condition_name,
        severity: 'danger',
        title: `Brew Method Alert: Avoid ${selectedRecipe.title}`,
        message: detail,
      });
    }

    if (rule.condition_slug === 'iron_deficiency_anemia') {
      alerts.push({
        conditionSlug: rule.condition_slug,
        conditionName: rule.condition_name,
        severity: 'warning',
        title: '60–90 Minute Meal & Iron Spacing Rule',
        message:
          'Chlorogenic acids and polyphenols reduce non-heme iron absorption by 35%–80%. Wait 60–90 minutes before or after iron-rich meals or ferrous supplements before drinking coffee or tea.',
      });
    }

    if (rule.condition_slug === 'pregnancy_breastfeeding') {
      alerts.push({
        conditionSlug: rule.condition_slug,
        conditionName: rule.condition_name,
        severity: 'info',
        title: 'Extended 12-Hour Pregnancy Half-Life Active',
        message:
          'Maternal CYP1A2 clearance slows sharply during pregnancy; the pharmacokinetic curve below uses a 12-hour half-life rather than the 5-hour baseline.',
      });
    }
  }

  if (caffeinePerServingMg > finalMaxSingleDoseMg) {
    alerts.push({
      conditionSlug: 'single_dose_cap',
      conditionName: 'Single-Dose Guardrail',
      severity: 'warning',
      title: `Standard Serving Exceeds ${finalMaxSingleDoseMg} mg Single-Dose Limit`,
      message: `One full ${selectedRecipe.title} (${caffeinePerServingMg} mg) exceeds your ${finalMaxSingleDoseMg} mg single-dose cap. Scale down to ${recommendedServingCoffeeG}g coffee (${Math.round(caffeinePerServingMg * singleDoseScale)} mg) or switch to Decaf.`,
    });
  }

  // 7. 24-Hour Bloodstream Clearance Curve
  // Model a morning dose taken at 08:00 AM (480 min) of min(caffeinePerServingMg, finalMaxSingleDoseMg)
  // or the exact selected serving so user sees real clearance to bedtime.
  const doseTimeMinutes = 8 * 60; // 08:00 AM standardized morning baseline
  const modeledDoseMg = Math.min(caffeinePerServingMg, finalMaxDailyMg);

  const minutesUntilBedtime =
    ((bedtimeMinutes - doseTimeMinutes) % 1440 + 1440) % 1440;
  const bedtimeHourOffset = Math.round(minutesUntilBedtime / 60);

  const safeSleepThresholdMg = isUnder18 || effectiveSlugs.has('anxiety_insomnia') ? 15 : 25;

  const decayCurve: DecayPoint[] = [];
  for (let hour = 0; hour <= 24; hour += 1) {
    const remaining = modeledDoseMg * Math.pow(0.5, hour / halfLifeHours);
    decayCurve.push({
      hourOffset: hour,
      clockLabel: formatMinutesAsClock(doseTimeMinutes + hour * 60),
      caffeineMg: Number(remaining.toFixed(1)),
      isBedtime: hour === bedtimeHourOffset,
      safeSleepThresholdMg,
    });
  }

  const exactBedtimeHours = minutesUntilBedtime / 60;
  const caffeineAtBedtimeMg = Number(
    (modeledDoseMg * Math.pow(0.5, exactBedtimeHours / halfLifeHours)).toFixed(1),
  );
  const bedtimeSafe = caffeineAtBedtimeMg <= safeSleepThresholdMg;

  return {
    weightCeilingMg,
    conditionDailyCapMg,
    finalMaxDailyMg,
    finalMaxSingleDoseMg,
    strictestCutoffHours,
    halfLifeHours,
    lastSafeIntakeTime,
    caffeinePerServingMg,
    safeMaxServingsPerDay,
    recommendedServingCoffeeG,
    recommendedServingWaterMl,
    recommendedServingMilkMl,
    caffeineAtBedtimeMg,
    bedtimeSafe,
    alerts,
    decayCurve,
    limitingFactors,
  };
}
