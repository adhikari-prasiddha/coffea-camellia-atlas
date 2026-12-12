export type SpeciesCategory = 'coffee' | 'tea';

export interface BotanicalSpecies {
  id: string;
  category: SpeciesCategory;
  family: string;
  genus: string;
  species_name: string;
  varieties: string[];
  caffeine_mg_per_100g_dry: number;
  caffeine_mg_per_cup_avg: number;
  optimal_altitude_min_m: number;
  optimal_altitude_max_m: number;
  optimal_temp_min_c: number;
  optimal_temp_max_c: number;
  flavor_profile: string;
  key_compounds: string[];
}

export interface SensoryScores {
  acidity: number;
  body: number;
  sweetness: number;
  aroma: number;
  bitterness: number;
}

export interface ClimateAltitudeHealthBenefits {
  altitude_benefit: string;
  temperature_thermoregulation: string;
  antioxidant_profile: string;
}

export interface OriginTerroir {
  id: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  altitude_min_m: number;
  altitude_max_m: number;
  avg_temp_c: number;
  rainfall_mm: number;
  climate_zone: string;
  dominant_species: string[];
  tasting_notes: string[];
  sensory_scores: SensoryScores;
  local_consumption_methods: string[];
  climate_altitude_health_benefits: ClimateAltitudeHealthBenefits;
}

export interface OptimalEnvironment {
  soil_ph: string;
  temp_range_c: string;
  humidity_pct: string;
  rainfall_mm: string;
  shade_pct: string;
}

export interface ProcessingVariantDetail {
  name: string;
  water_usage: string;
  fermentation_hours: string;
  drying_days: string;
  flavor_impact: string;
  key_risk: string;
}

export interface TransportAndStorageSpecs {
  green_bean_moisture_pct: string;
  water_activity_aw: string;
  storage_temp_c: string;
  packaging_type: string;
  shelf_life_note: string;
}

export interface CultivationStage {
  id: string;
  stage_order: number;
  stage_slug: string;
  stage_title: string;
  summary: string;
  optimal_environment: OptimalEnvironment;
  step_by_step_process: string[];
  processing_variants: ProcessingVariantDetail[] | null;
  transport_and_storage_specs: TransportAndStorageSpecs | null;
  critical_mistakes_to_avoid: string[];
}

export type BrewCategory =
  | 'shot'
  | 'milk_drink'
  | 'filter'
  | 'cold_brew'
  | 'raw_extract'
  | 'chocolate'
  | 'dessert';

export interface ExtraIngredient {
  name: string;
  amount: number;
  unit: string;
}

export interface BrewAndCulinaryRecipe {
  id: string;
  title: string;
  category: BrewCategory;
  consumption_form: string;
  coffee_to_water_ratio: number;
  base_coffee_g: number;
  base_water_ml: number;
  base_milk_ml: number;
  grind_size: string;
  water_temp_c: number;
  brew_time_seconds: number;
  est_caffeine_mg: number;
  extra_ingredients: ExtraIngredient[];
  instructions: string[];
}

export interface HealthConditionRule {
  id: string;
  condition_slug: string;
  condition_name: string;
  max_daily_caffeine_mg: number;
  max_single_dose_mg: number;
  cutoff_hours_before_bed: number;
  recommended_brew_methods: string[];
  avoid_brew_methods: string[];
  recommended_species: string;
  timing_guidance: string;
  physiological_mechanism: string;
}

export type CaffeineSensitivity = 'low' | 'normal' | 'high';

export type SpeciesMixOption =
  | '100_arabica'
  | '70_30_blend'
  | '100_robusta'
  | 'decaf';

export interface CalculatorInput {
  ageYears: number;
  weightKg: number;
  sensitivity: CaffeineSensitivity;
  bedtime: string; // HH:MM 24h format
  selectedConditionSlugs: string[];
  selectedRecipeId: string;
}

export interface DecayPoint {
  hourOffset: number;
  clockLabel: string;
  caffeineMg: number;
  isBedtime: boolean;
  safeSleepThresholdMg: number;
}

export interface ConditionAlert {
  conditionSlug: string;
  conditionName: string;
  severity: 'danger' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface CalculatorResult {
  weightCeilingMg: number;
  conditionDailyCapMg: number;
  finalMaxDailyMg: number;
  finalMaxSingleDoseMg: number;
  strictestCutoffHours: number;
  halfLifeHours: number;
  lastSafeIntakeTime: string;
  caffeinePerServingMg: number;
  safeMaxServingsPerDay: number;
  recommendedServingCoffeeG: number;
  recommendedServingWaterMl: number;
  recommendedServingMilkMl: number;
  caffeineAtBedtimeMg: number;
  bedtimeSafe: boolean;
  alerts: ConditionAlert[];
  decayCurve: DecayPoint[];
  limitingFactors: string[];
}
