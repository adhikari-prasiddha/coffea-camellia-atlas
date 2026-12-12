-- ============================================================================
-- Botanical Roastery & Apothecary Atlas — Supabase PostgreSQL Schema & Seed
-- Idempotent migration: safe to re-run without duplicating records.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Botanical Species -------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.botanical_species (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('coffee', 'tea')),
  family text NOT NULL,
  genus text NOT NULL,
  species_name text NOT NULL UNIQUE,
  varieties text[] NOT NULL DEFAULT '{}',
  caffeine_mg_per_100g_dry numeric(7, 2) NOT NULL,
  caffeine_mg_per_cup_avg numeric(6, 2) NOT NULL,
  optimal_altitude_min_m int NOT NULL,
  optimal_altitude_max_m int NOT NULL,
  optimal_temp_min_c numeric(4, 1) NOT NULL,
  optimal_temp_max_c numeric(4, 1) NOT NULL,
  flavor_profile text NOT NULL,
  key_compounds text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Origins & Terroir -------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.origins_terroir (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country text NOT NULL,
  region text NOT NULL,
  latitude float8 NOT NULL,
  longitude float8 NOT NULL,
  altitude_min_m int NOT NULL,
  altitude_max_m int NOT NULL,
  avg_temp_c numeric(4, 1) NOT NULL,
  rainfall_mm int NOT NULL,
  climate_zone text NOT NULL,
  dominant_species text[] NOT NULL DEFAULT '{}',
  tasting_notes text[] NOT NULL DEFAULT '{}',
  sensory_scores jsonb NOT NULL,
  local_consumption_methods text[] NOT NULL DEFAULT '{}',
  climate_altitude_health_benefits jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country, region)
);

-- 3. Cultivation Lifecycle ---------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cultivation_lifecycle (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_order int NOT NULL UNIQUE,
  stage_slug text NOT NULL UNIQUE,
  stage_title text NOT NULL,
  summary text NOT NULL,
  optimal_environment jsonb NOT NULL,
  step_by_step_process text[] NOT NULL DEFAULT '{}',
  processing_variants jsonb,
  transport_and_storage_specs jsonb,
  critical_mistakes_to_avoid text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Brew & Culinary Recipes -------------------------------------------------
CREATE TABLE IF NOT EXISTS public.brew_and_culinary_recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL UNIQUE,
  category text NOT NULL CHECK (
    category IN ('shot', 'milk_drink', 'filter', 'cold_brew', 'raw_extract', 'chocolate', 'dessert')
  ),
  consumption_form text NOT NULL,
  coffee_to_water_ratio numeric(6, 2) NOT NULL,
  base_coffee_g numeric(7, 2) NOT NULL,
  base_water_ml numeric(7, 2) NOT NULL,
  base_milk_ml numeric(7, 2) NOT NULL DEFAULT 0,
  grind_size text NOT NULL,
  water_temp_c int NOT NULL,
  brew_time_seconds int NOT NULL,
  est_caffeine_mg numeric(6, 2) NOT NULL,
  extra_ingredients jsonb NOT NULL DEFAULT '[]'::jsonb,
  instructions text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Health Condition Rules --------------------------------------------------
CREATE TABLE IF NOT EXISTS public.health_condition_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  condition_slug text NOT NULL UNIQUE,
  condition_name text NOT NULL,
  max_daily_caffeine_mg int NOT NULL,
  max_single_dose_mg int NOT NULL,
  cutoff_hours_before_bed int NOT NULL,
  recommended_brew_methods text[] NOT NULL DEFAULT '{}',
  avoid_brew_methods text[] NOT NULL DEFAULT '{}',
  recommended_species text NOT NULL,
  timing_guidance text NOT NULL,
  physiological_mechanism text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- Row Level Security (RLS) & Data API Grants
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.botanical_species TO anon, authenticated;
GRANT SELECT ON public.origins_terroir TO anon, authenticated;
GRANT SELECT ON public.cultivation_lifecycle TO anon, authenticated;
GRANT SELECT ON public.brew_and_culinary_recipes TO anon, authenticated;
GRANT SELECT ON public.health_condition_rules TO anon, authenticated;

ALTER TABLE public.botanical_species ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.origins_terroir ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cultivation_lifecycle ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brew_and_culinary_recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_condition_rules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read access for botanical_species" ON public.botanical_species;
CREATE POLICY "Public read access for botanical_species"
  ON public.botanical_species FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read access for origins_terroir" ON public.origins_terroir;
CREATE POLICY "Public read access for origins_terroir"
  ON public.origins_terroir FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read access for cultivation_lifecycle" ON public.cultivation_lifecycle;
CREATE POLICY "Public read access for cultivation_lifecycle"
  ON public.cultivation_lifecycle FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read access for brew_and_culinary_recipes" ON public.brew_and_culinary_recipes;
CREATE POLICY "Public read access for brew_and_culinary_recipes"
  ON public.brew_and_culinary_recipes FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read access for health_condition_rules" ON public.health_condition_rules;
CREATE POLICY "Public read access for health_condition_rules"
  ON public.health_condition_rules FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- Seed Data: botanical_species
-- ============================================================================
INSERT INTO public.botanical_species (
  id, category, family, genus, species_name, varieties,
  caffeine_mg_per_100g_dry, caffeine_mg_per_cup_avg,
  optimal_altitude_min_m, optimal_altitude_max_m,
  optimal_temp_min_c, optimal_temp_max_c,
  flavor_profile, key_compounds
) VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    'coffee', 'Rubiaceae', 'Coffea', 'Coffea arabica',
    ARRAY['Typica', 'Bourbon', 'Geisha', 'SL28', 'Caturra', 'Pacamara'],
    1200.00, 95.00, 1100, 2200, 15.0, 24.0,
    'Bright malic and citric acidity, floral jasmine aromatics, stone fruit, caramel sweetness, and silky tea-like to medium body.',
    ARRAY['Chlorogenic Acids (5-CQA)', 'Trigonelline', 'Cafestol & Kahweol', 'Sucrose (6–9%)', 'Lipids (15–17%)']
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'coffee', 'Rubiaceae', 'Coffea', 'Coffea canephora (Robusta)',
    ARRAY['Conilon', 'Kouillou', 'Nganda', 'CXR (Congensis x Robusta)'],
    2400.00, 190.00, 100, 800, 22.0, 30.0,
    'Dense crema, earthy woody undertone, dark roasted cacao bitterness, nutty mouthfeel, and low perceived acidity.',
    ARRAY['Caffeine (2.2–2.7%)', 'Pyrazines', 'Chlorogenic Acids (7–10%)', 'Guaiacol', 'Low Sucrose (3–5%)']
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    'coffee', 'Rubiaceae', 'Coffea', 'Coffea liberica',
    ARRAY['Kapeng Barako', 'Liberica Giant', 'Abeokutae'],
    1450.00, 115.00, 50, 600, 23.0, 31.0,
    'Unmistakably bold smoky jackfruit aroma, dark floral spice, ripe tropical berry ferment, and heavy lingering syrupy body.',
    ARRAY['Caffeine (1.3–1.6%)', '4-Ethylguaiacol', 'Chlorogenic Acid Lactones', 'Diterpene Esters', 'Volatile Esters']
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    'coffee', 'Rubiaceae', 'Coffea', 'Coffea excelsa',
    ARRAY['Coffea liberica var. dewevrei', 'Chari Excelsa', 'Dak Lak Excelsa'],
    1050.00, 82.00, 400, 1100, 20.0, 28.0,
    'Tart dried cherry and tamarind brightness paired with dark woody roast depth, giving dual-spectrum light and dark complexity.',
    ARRAY['Caffeine (0.9–1.2%)', 'Malic & Citric Acids', 'Trigonelline', 'Polyphenolic Tannins', 'Phenolic Volatile Oils']
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    'tea', 'Theaceae', 'Camellia', 'Camellia sinensis',
    ARRAY['Green Tea', 'Black Tea', 'Oolong', 'White Tea', 'Ceremonial Matcha'],
    3100.00, 48.00, 300, 2100, 13.0, 26.0,
    'Spectrum spanning fresh steamed grass and umami (Green/Matcha), orchid honey nectar (Oolong), delicate melon (White), to brisk malty stone fruit (Black).',
    ARRAY['EGCG (Epigallocatechin Gallate)', 'L-Theanine', 'Theaflavins & Thearubigins', 'Caffeine (2.5–3.8% dry)', 'Quercetin']
  ),
  (
    '10000000-0000-0000-0000-000000000006',
    'tea', 'Theaceae', 'Camellia', 'Camellia sinensis var. assamica',
    ARRAY['Assam Orthodox Black', 'Yunnan Pu-erh', 'Ceylon Dimbula', 'Nilgiri Frost Tea'],
    3500.00, 62.00, 100, 1500, 18.0, 29.0,
    'Full-bodied, brisk astringency with rich malt, dark molasses, dried fig, and spiced cedar warmth suited for milk or plain infusion.',
    ARRAY['Theaflavins', 'Thearubigins', 'Gallic Acid', 'Caffeine (3.0–4.0% dry)', 'Catechins']
  ),
  (
    '10000000-0000-0000-0000-000000000007',
    'tea', 'Theaceae', 'Camellia', 'Camellia sinensis (Tencha / Matcha Cultivar)',
    ARRAY['Ceremonial Matcha', 'Gyokuro', 'Kabusecha', 'Samidori', 'Okumidori'],
    3800.00, 70.00, 150, 800, 12.0, 23.0,
    'Concentrated savory umami, sweet marine kelp, creamy pistachio finish, and velvety vegetal sweetness from 21-day shade cultivation.',
    ARRAY['L-Theanine (High Shade Ratio)', 'EGCG', 'Chlorophyll a & b', 'Whole-Leaf Caffeine (35mg/g)', 'Rutin']
  )
ON CONFLICT (species_name) DO UPDATE SET
  category = EXCLUDED.category,
  family = EXCLUDED.family,
  genus = EXCLUDED.genus,
  varieties = EXCLUDED.varieties,
  caffeine_mg_per_100g_dry = EXCLUDED.caffeine_mg_per_100g_dry,
  caffeine_mg_per_cup_avg = EXCLUDED.caffeine_mg_per_cup_avg,
  optimal_altitude_min_m = EXCLUDED.optimal_altitude_min_m,
  optimal_altitude_max_m = EXCLUDED.optimal_altitude_max_m,
  optimal_temp_min_c = EXCLUDED.optimal_temp_min_c,
  optimal_temp_max_c = EXCLUDED.optimal_temp_max_c,
  flavor_profile = EXCLUDED.flavor_profile,
  key_compounds = EXCLUDED.key_compounds;

-- ============================================================================
-- Seed Data: origins_terroir (12 Global Coffee & Tea Belt Origins)
-- ============================================================================
INSERT INTO public.origins_terroir (
  id, country, region, latitude, longitude,
  altitude_min_m, altitude_max_m, avg_temp_c, rainfall_mm, climate_zone,
  dominant_species, tasting_notes, sensory_scores, local_consumption_methods,
  climate_altitude_health_benefits
) VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    'Ethiopia', 'Yirgacheffe', 6.1620, 38.2058,
    1750, 2200, 18.5, 1650, 'Tropical Highland',
    ARRAY['Coffea arabica (Heirloom Landraces)'],
    ARRAY['Bergamot', 'White Jasmine', 'Lemon Zest', 'White Peach'],
    '{"acidity":9.5,"body":6.0,"sweetness":8.5,"aroma":9.5,"bitterness":2.5}'::jsonb,
    ARRAY['Jebena Buna Ceremony', 'Washed Pour-Over', 'Natural Espresso'],
    '{"altitude_benefit":"High UV radiation and cool 1,800m+ nights slow cherry maturation, concentrating chlorogenic acids (5-CQA) and trigonelline linked to improved vascular endothelial function.","temperature_thermoregulation":"Mild highland days paired with crisp nights favor hot spiced Jebena infusions that gently elevate core warmth without excess dehydrating diuresis.","antioxidant_profile":"Exceptionally rich in polyphenolic flavonoids and caffeoylquinic acids preserved by light-to-medium roasting."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    'Colombia', 'Huila', 2.5359, -75.5277,
    1450, 2000, 19.2, 1800, 'Andean Equatorial Cloud Forest',
    ARRAY['Coffea arabica (Caturra, Pink Bourbon, Castillo)'],
    ARRAY['Blood Orange', 'Panela Caramel', 'Red Currant', 'Milk Chocolate'],
    '{"acidity":8.5,"body":7.5,"sweetness":9.0,"aroma":8.5,"bitterness":3.0}'::jsonb,
    ARRAY['Tinto (Sweetened Filter)', 'V60 Pour-Over', 'Single-Origin Espresso'],
    '{"altitude_benefit":"Steep volcanic Andean slopes reduce pest pressure, eliminating synthetic fungicide reliance and increasing bean density and natural sucrose reserves.","temperature_thermoregulation":"Year-round temperate mountain humidity supports steady hydration alongside moderate morning filter consumption.","antioxidant_profile":"Balanced citric-malic organic acids paired with high bioavailable melanoidins and potassium."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    'Brazil', 'Minas Gerais (Cerrado & Sul)', -21.2500, -45.0000,
    850, 1300, 21.5, 1450, 'Subtropical Savanna Plateau',
    ARRAY['Coffea arabica (Bourbon, Mundo Novo, Catuaí)'],
    ARRAY['Roasted Hazelnut', 'Dark Chocolate', 'Toasted Almond', 'Demerara'],
    '{"acidity":4.5,"body":8.5,"sweetness":8.5,"aroma":7.5,"bitterness":4.5}'::jsonb,
    ARRAY['Cafezinho (Cloth-Filtered)', 'Pulped Natural Espresso', 'Moka Pot'],
    '{"altitude_benefit":"Moderate plateau elevations yield lower free organic acidity, making Sul de Minas coffees gentler on sensitive gastric mucosa.","temperature_thermoregulation":"Warm dry harvest winters pair well with small-dose Cafezinho shots that provide alert focus without excessive fluid loss.","antioxidant_profile":"Natural-processed drying retains elevated trigonelline and lipid-soluble tocopherols (Vitamin E precursors)."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    'Vietnam', 'Central Highlands (Đắk Lắk)', 12.6667, 108.0500,
    500, 900, 24.5, 1900, 'Tropical Monsoon Basalt Plateau',
    ARRAY['Coffea canephora (Robusta)', 'Coffea arabica (Catimor)'],
    ARRAY['Bittersweet Cacao', 'Toasted Walnut', 'Molasses', 'Warm Spice'],
    '{"acidity":2.5,"body":9.5,"sweetness":5.5,"aroma":7.0,"bitterness":8.5}'::jsonb,
    ARRAY['Cà Phê Sữa Đá (Phin Drip)', 'Egg Coffee (Cà Phê Trứng)', 'Bạc Xỉu'],
    '{"altitude_benefit":"Lower basalt plateau heat drives high caffeine synthesis (2.2–2.7%) as a natural botanical defense against tropical insects.","temperature_thermoregulation":"Served over crushed ice as Cà Phê Sữa Đá to aid evaporative cooling and electrolyte replenishment in humid 30°C+ weather.","antioxidant_profile":"Highest chlorogenic acid density among Coffea species (up to 10% dry weight), offering potent radical-scavenging capacity when brewed slowly via Phin."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000005',
    'Kenya', 'Nyeri', -0.4167, 36.9500,
    1700, 2100, 17.8, 1350, 'Equatorial Volcanic Highland',
    ARRAY['Coffea arabica (SL28, SL34, Ruiru 11)'],
    ARRAY['Blackcurrant', 'Grapefruit', 'Hibiscus', 'Rhubarb'],
    '{"acidity":9.8,"body":7.5,"sweetness":8.0,"aroma":9.2,"bitterness":2.8}'::jsonb,
    ARRAY['Double-Washed Filter', 'Chemex', 'Aeropress'],
    '{"altitude_benefit":"Iron-rich red Kikuyu volcanic soils on Mount Kenya slopes infuse cherries with phosphoric and citric acids and trace minerals.","temperature_thermoregulation":"Cool bimodal rainy seasons make hot clean-filtered infusions ideal for morning metabolic activation.","antioxidant_profile":"Double-fermentation washed processing preserves pure water-soluble polyphenols while stripping bitter chaff compounds."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000006',
    'Indonesia', 'Sumatra Mandheling', 0.8500, 99.5500,
    1100, 1600, 22.0, 2600, 'Equatorial Rainforest Volcanic',
    ARRAY['Coffea arabica (Ateng, Timtim, Typica)', 'Coffea liberica'],
    ARRAY['Cedarwood', 'Dark Cocoa', 'Sweet Tobacco', 'Cardamom'],
    '{"acidity":3.5,"body":9.8,"sweetness":6.5,"aroma":8.0,"bitterness":6.5}'::jsonb,
    ARRAY['Kopi Tubruk', 'Wet-Hulled French Press', 'Kopi Susu'],
    '{"altitude_benefit":"Giling Basah (wet-hulling) under high equatorial humidity lowers perceived sharp acidity while amplifying earthy sesquiterpenes.","temperature_thermoregulation":"Warming spiced preparations (often paired with ginger or cardamom) support peripheral circulation during monsoon downpours.","antioxidant_profile":"Rich in roasted melanoidins and N-methylpyridinium (NMP) formed in deeper roast profiles, gentle on acid-sensitive stomachs."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000007',
    'Nepal', 'Gulmi (Himalayan Specialty)', 28.0833, 83.2500,
    1100, 1850, 17.5, 1950, 'Subtropical Himalayan Foothills',
    ARRAY['Coffea arabica (Bourbon, Typica)', 'Camellia sinensis (Orthodox Highland Tea)'],
    ARRAY['Wildflower Honey', 'Mandarin', 'Roasted Almond', 'Mountain Herb'],
    '{"acidity":7.2,"body":7.2,"sweetness":8.5,"aroma":8.4,"bitterness":3.2}'::jsonb,
    ARRAY['Organic Washed Pour-Over', 'Himalayan Black/Green Tea', 'French Press'],
    '{"altitude_benefit":"Cold Himalayan air currents above 1,200m extend cherry ripening by 4–6 weeks, building dense cell walls and clean natural sugars with zero frost-zone pesticide use.","temperature_thermoregulation":"High-altitude mountain chill makes warm polyphenol-rich coffee and orthodox tea staples for thermogenesis and altitude-induced oxidative stress recovery.","antioxidant_profile":"High mountain UV exposure stimulates elevated flavonoid and catechin synthesis in both shade-grown Arabica and Himalayan tea leaves."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000008',
    'Jamaica', 'Blue Mountain', 18.0465, -76.5789,
    1000, 1700, 18.0, 2500, 'Maritime Mist Mountain',
    ARRAY['Coffea arabica (Blue Mountain Typica)'],
    ARRAY['Milk Chocolate', 'Sweet Cream', 'Floral Macadamia', 'Mild Citrus'],
    '{"acidity":6.5,"body":7.8,"sweetness":9.0,"aroma":8.6,"bitterness":2.0}'::jsonb,
    ARRAY['Siphon Vacuum Brew', 'Classic Pour-Over', 'Espresso'],
    '{"altitude_benefit":"Persistent Atlantic mist shields trees from harsh midday sun, creating one of the slowest maturation cycles in the Caribbean.","temperature_thermoregulation":"Balanced maritime mountain air yields an exceptionally low-bitterness cup suited for gentle morning stimulation without jittery catecholamine spikes.","antioxidant_profile":"Mild chlorogenic profile paired with smooth trigonelline conversion during medium roast."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000009',
    'India', 'Darjeeling & Coorg', 27.0410, 88.2663,
    900, 2100, 16.5, 2900, 'Monsoon Mountain & Shade Agroforest',
    ARRAY['Camellia sinensis (Darjeeling First/Second Flush)', 'Coffea arabica & canephora (Coorg Shade)'],
    ARRAY['Muscatel Grape', 'Spring Blossom', 'Sandalwood', 'Toasted Spice'],
    '{"acidity":7.8,"body":6.8,"sweetness":8.2,"aroma":9.4,"bitterness":3.5}'::jsonb,
    ARRAY['Loose-Leaf Gaiwan / Teapot', 'South Indian Filter Kaapi', 'Monsooned Espresso'],
    '{"altitude_benefit":"Steep misty Himalayan terraces in Darjeeling and biodiversity-rich pepper/cardamom shade canopies in Coorg protect soil microbiota and natural leaf polyphenols.","temperature_thermoregulation":"First Flush teas offer light cooling floral hydration in spring, while spiced Coorg filter coffee warms during cool monsoon rains.","antioxidant_profile":"High concentrations of theaflavins, catechins, and L-theanine promote calm alertness and cardiovascular nitric-oxide support."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000010',
    'Japan', 'Uji, Kyoto', 34.8843, 135.7998,
    100, 450, 15.2, 1550, 'Temperate River Mist Basin',
    ARRAY['Camellia sinensis (Tencha, Gyokuro, Sencha)'],
    ARRAY['Savory Umami', 'Sweet Nori', 'Steamed Edamame', 'Pistachio Cream'],
    '{"acidity":3.0,"body":8.2,"sweetness":9.2,"aroma":9.0,"bitterness":2.8}'::jsonb,
    ARRAY['Ceremonial Matcha Chawan', 'Gyokuro Low-Temp Infusion (55°C)', 'Cold-Brewed Mizudashi'],
    '{"altitude_benefit":"Alluvial river mists along the Uji River combined with traditional reed-screen shading prevent L-theanine from converting into bitter catechins.","temperature_thermoregulation":"Cold Mizudashi extraction maximizes vitamin C and L-theanine while minimizing caffeine extraction for hot humid summers; whisked warm Matcha sustains winter focus.","antioxidant_profile":"Whole-leaf stone-milled Matcha delivers up to 10x the bioavailable EGCG and chlorophyll of steeped leaf tea, buffered by L-theanine alpha-wave relaxation."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000011',
    'Guatemala', 'Antigua', 14.5586, -90.7295,
    1500, 1750, 18.8, 1200, 'Volcanic Pumice Valley',
    ARRAY['Coffea arabica (Bourbon, Caturra, Catuai)'],
    ARRAY['Velvet Cocoa', 'Honeycrisp Apple', 'Cinnamon', 'Brown Sugar'],
    '{"acidity":8.0,"body":8.2,"sweetness":8.8,"aroma":8.7,"bitterness":3.2}'::jsonb,
    ARRAY['Washed Filter', 'Espresso', 'AeroPress'],
    '{"altitude_benefit":"Mineral-dense pumice soil from Volcán de Fuego retains balanced moisture during dry harvests, producing high-density beans rich in magnesium and potassium.","temperature_thermoregulation":"Cool mountain evenings and bright sunny days mirror ideal daytime consumption rhythms for sustained cognitive output.","antioxidant_profile":"Clean washed fermentation highlights balanced chlorogenic and quinic acids with strong cocoa-like polyphenol synergy."}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000012',
    'Costa Rica', 'Tarrazú', 9.6567, -84.0222,
    1300, 1950, 19.0, 2100, 'Pacific Mountain Cloud Forest',
    ARRAY['Coffea arabica (Catuai, Villa Sarchí, Geisha)'],
    ARRAY['Tangerine', 'Apricot Jam', 'Toffee', 'Honeyed Almond'],
    '{"acidity":8.6,"body":7.4,"sweetness":9.1,"aroma":8.8,"bitterness":2.6}'::jsonb,
    ARRAY['Chorreador Cloth Filter', 'Honey-Process Pour-Over', 'Espresso'],
    '{"altitude_benefit":"High Pacific elevation with distinct wet/dry seasons enables precision Honey processing that preserves natural mucilage sugars.","temperature_thermoregulation":"Traditional Chorreador cloth filtration traps excess diterpene oils (cafestol) while preserving sweet aromatic clarity.","antioxidant_profile":"Rich in soluble phenolic acids and natural fruit-derived organic acids with minimal lipid-raising cafestol when cloth- or paper-filtered."}'::jsonb
  )
ON CONFLICT (country, region) DO UPDATE SET
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  altitude_min_m = EXCLUDED.altitude_min_m,
  altitude_max_m = EXCLUDED.altitude_max_m,
  avg_temp_c = EXCLUDED.avg_temp_c,
  rainfall_mm = EXCLUDED.rainfall_mm,
  climate_zone = EXCLUDED.climate_zone,
  dominant_species = EXCLUDED.dominant_species,
  tasting_notes = EXCLUDED.tasting_notes,
  sensory_scores = EXCLUDED.sensory_scores,
  local_consumption_methods = EXCLUDED.local_consumption_methods,
  climate_altitude_health_benefits = EXCLUDED.climate_altitude_health_benefits;

-- ============================================================================
-- Seed Data: cultivation_lifecycle (All 6 Stages)
-- ============================================================================
INSERT INTO public.cultivation_lifecycle (
  id, stage_order, stage_slug, stage_title, summary,
  optimal_environment, step_by_step_process, processing_variants,
  transport_and_storage_specs, critical_mistakes_to_avoid
) VALUES
  (
    '30000000-0000-0000-0000-000000000001',
    1, 'soil-microclimate', 'Soil & Microclimate Requirements',
    'Terroir begins underground: porous volcanic or loamy soils, balanced acidity, and diurnal temperature swings govern root oxygenation and secondary metabolite accumulation.',
    '{"soil_ph":"5.2 – 6.2 (Arabica) | 4.5 – 5.5 (Tea)","temp_range_c":"15°C – 24°C (Arabica) | 22°C – 30°C (Robusta)","humidity_pct":"60% – 85% RH","rainfall_mm":"1,400 – 2,200 mm/yr","shade_pct":"30% – 50% dappled canopy"}'::jsonb,
    ARRAY[
      'Conduct multi-depth soil pH and cation-exchange capacity (CEC) testing prior to clearing.',
      'Incorporate organic compost and dolomitic lime if pH falls below 5.0 to prevent aluminum toxicity.',
      'Establish contour terracing on slopes steeper than 15° to stop topsoil and phosphorus runoff.',
      'Plant nitrogen-fixing shade trees (Inga, Albizia, Erythrina) to buffer frost and midday leaf scorch.'
    ],
    NULL,
    NULL,
    ARRAY[
      'Planting Arabica below 800m in hot humid lowlands, inviting Coffee Leaf Rust (Hemileia vastatrix).',
      'Waterlogged clay soils causing Phytophthora root rot within a single monsoon season.',
      'Exposing young leaves to temperatures below 2°C (frost kills cambium tissue) or prolonged >32°C heat.'
    ]
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    2, 'nursery-plantation', 'Nursery & Plantation Methods',
    'Healthy perennial orchards require disease-free germination beds, resilient rootstock grafting, intentional spacing, and multi-year pruning cycles.',
    '{"soil_ph":"5.5 – 6.0 sterile loamy sand mix","temp_range_c":"18°C – 25°C under 70% nursery shade","humidity_pct":"70% – 80% RH","rainfall_mm":"Controlled misting 2x daily","shade_pct":"70% nursery -> 40% field"}'::jsonb,
    ARRAY[
      'Select ripe, defect-free mother-tree seeds or clonal cuttings; soak and germinate in raised sand beds for 45–60 days.',
      'Transplant butterfly-stage seedlings into deep poly-bags enriched with mycorrhizal fungi; graft Arabica scions onto nematode-resistant Robusta rootstock where needed.',
      'Harden off saplings over 6–8 months by gradually reducing shade mesh from 70% to 35% before monsoon field planting.',
      'Plant at 2.0m x 1.5m spacing (2,500–3,300 trees/hectare) and initiate stumping/agobiado pruning cycles after year 4.'
    ],
    NULL,
    NULL,
    ARRAY[
      'J-rooting (bending taproots in shallow planting holes), which stunts trees permanently.',
      'Skipping hardening-off before transplanting, causing immediate solar bleaching.',
      'Overcrowding rows without airflow, trapping fungal spores and berry borer beetles.'
    ]
  ),
  (
    '30000000-0000-0000-0000-000000000003',
    3, 'harvesting-methods', 'Selective vs. Strip Harvesting',
    'Because coffee cherries and tea flushes ripen unevenly along a single branch, harvest methodology directly dictates cup sweetness, clarity, and defect rate.',
    '{"soil_ph":"N/A (Dry harvest window)","temp_range_c":"16°C – 25°C","humidity_pct":"50% – 70% RH","rainfall_mm":"Dry window preferred for uniform Brix","shade_pct":"30% – 45%"}'::jsonb,
    ARRAY[
      'Measure cherry mucilage sugar concentration using a handheld optical refractometer (target 18–24° Brix for ripe red/yellow cherries).',
      'Execute multiple selective hand-picking passes every 10–14 days, harvesting only fully ripe cherries (or two-leaves-and-a-bud in specialty tea).',
      'Compare with Strip or Mechanical Harvesting (used on flat Brazilian plateaus): all cherries are stripped in one pass and sorted via density water channels and optical sorters.',
      'Deliver harvested cherries to the wet mill within 6 hours to prevent uncontrolled wild anaerobic spoilage inside warm sacks.'
    ],
    NULL,
    NULL,
    ARRAY[
      'Leaving cherries piled in airtight plastic sacks overnight, triggering sour acetic/butyric off-flavors.',
      'Mixing green under-ripe cherries (astringent, grassy) or over-ripe black raisins into specialty lots.',
      'Damaging delicate flowering nodes during aggressive stripping, reducing next year''s yield.'
    ]
  ),
  (
    '30000000-0000-0000-0000-000000000004',
    4, 'post-harvest-processing', 'Post-Harvest Processing Protocols',
    'How fruit mucilage and moisture are removed from the seed determines whether a coffee tastes sparkling and floral (Washed), jammy and winey (Natural), syrupy (Honey), or earthy and heavy (Wet-Hulled).',
    '{"soil_ph":"Fermentation pH drop: 5.8 -> 3.9","temp_range_c":"18°C – 28°C drying patio/bed","humidity_pct":"40% – 65% RH during drying","rainfall_mm":"Covered parabolic solar dryers","shade_pct":"40% – 60% slow drying shade"}'::jsonb,
    ARRAY[
      'Float cherries in clean water tanks to skim off low-density insect-damaged or defective floaters.',
      'Route sorted cherries into Washed, Natural, Honey, or Wet-Hulled processing streams based on local humidity and buyer profile.',
      'Monitor parchment pH and temperature during fermentation until mucilage breaks down cleanly without over-fermentation.',
      'Dry slowly on raised African beds, turning every 2 hours until target 10.5%–11.5% internal moisture is reached.'
    ],
    '[
      {"name":"Washed (Wet Process)","water_usage":"High (15–40 L/kg parchment; recirculated in eco-mills)","fermentation_hours":"12–36 hours submerged or dry-ferment","drying_days":"10–16 days on raised beds","flavor_impact":"Sparkling citric/malic acidity, transparent terroir clarity, floral aromatics.","key_risk":"Over-fermentation causing onion/phenol defects or river pollution from untreated wastewater."},
      {"name":"Natural (Dry Process)","water_usage":"Minimal (0–2 L/kg for initial float sorting)","fermentation_hours":"Whole cherry dries intact (no tank ferment)","drying_days":"18–28 days turning frequently","flavor_impact":"Intense wild berry, tropical fruit jam, winey aromatics, heavy syrupy body.","key_risk":"Case-hardening or internal mold (ochratoxin A) if cherries are piled too thick during rain."},
      {"name":"Honey (Pulped Natural)","water_usage":"Low (3–6 L/kg for depulping only)","fermentation_hours":"Mucilage left on parchment (Yellow/Red/Black Honey)","drying_days":"12–22 days under controlled shade","flavor_impact":"Caramelized stone fruit, honeyed sweetness, rounded balanced acidity.","key_risk":"Sticky parchment clumping together, causing uneven moisture pockets and mold growth."},
      {"name":"Wet-Hulled (Giling Basah)","water_usage":"Moderate (depulp + wash prior to high-moisture hulling)","fermentation_hours":"12–24 hours","drying_days":"2 days to 30% -> hull -> 3–5 days to 12%","flavor_impact":"Deep forest floor, cedar, dark chocolate, syrupy viscosity, muted acidity.","key_risk":"Physical huller bruising of soft 30%-moisture beans and rapid re-wetting if skies turn rainy."}
    ]'::jsonb,
    NULL,
    ARRAY[
      'Rapid mechanical drying above 45°C, which cracks parchment and causes premature woody fading.',
      'Bagging green coffee above 12.0% moisture, inviting fungal toxins and baggy grassy taints.',
      'Allowing stagnant puddles under raised drying beds.'
    ]
  ),
  (
    '30000000-0000-0000-0000-000000000005',
    5, 'global-transportation', 'Global Maritime/Air Transportation & Moisture Control',
    'Green coffee and cured tea travel across oceans through extreme equatorial and temperate swings; hermetic barrier packaging prevents container rain and lipid oxidation.',
    '{"soil_ph":"Neutral clean dry cargo hold","temp_range_c":"15°C – 22°C stable hold","humidity_pct":"50% – 60% ambient RH","rainfall_mm":"Zero condensation tolerance","shade_pct":"100% UV-shielded container"}'::jsonb,
    ARRAY[
      'Rest dried parchment for 30–60 days in stable silos (reposo) before dry-milling and optical/gravity grading.',
      'Verify green bean moisture (10.5%–11.8%) and water activity (<0.60 aw) immediately prior to bagging.',
      'Seal specialty lots inside multi-layer EVOH hermetic liners (GrainPro or Ecotact) inside traditional 60kg/69kg jute sacks, or vacuum-seal 15kg/30kg bricks.',
      'Line steel maritime shipping containers with kraft paper, desiccant poles (calcium chloride), and thermal blankets when crossing cold-to-tropical sea lanes; use air freight only for ultra-perishable micro-lots or fresh shincha tea.'
    ],
    NULL,
    '{"green_bean_moisture_pct":"10.5% – 11.8% (strictly <12.0%)","water_activity_aw":"0.52 – 0.59 aw (blocks mold & enzymatic fade)","storage_temp_c":"15°C – 20°C steady (avoid >30°C deck containers)","packaging_type":"Hermetic EVOH barrier liner (GrainPro/Ecotact) + Jute or Vacuum Brick","shelf_life_note":"Hermetic transit preserves peak crop vibrancy for 10–14 months vs. 4–5 months in bare jute."}'::jsonb,
    ARRAY[
      'Loading warm containers directly onto cold ocean routes without desiccants, causing "container rain" drip damage.',
      'Shipping green coffee alongside fragrant cargo (spices, tires, chemicals) in non-hermetic jute sacks.',
      'Leaving containers parked on hot port tarmacs above 40°C for weeks during customs delays.'
    ]
  ),
  (
    '30000000-0000-0000-0000-000000000006',
    6, 'storage-protocols', 'Green Bean & Roasted Coffee/Tea Storage Protocols',
    'Four enemies degrade aromatic volatiles: Oxygen, Moisture, Heat, and Light. Green beans, roasted beans, and delicate tea leaves each demand distinct barrier protocols.',
    '{"soil_ph":"Odor-free climate-controlled vault","temp_range_c":"15°C – 20°C (Green) | 18°C – 22°C (Roasted)","humidity_pct":"50% – 58% RH (Green) | <5% RH internal (Roasted)","rainfall_mm":"Dry dark pantry","shade_pct":"100% opaque UV barrier"}'::jsonb,
    ARRAY[
      'Store green specialty coffee in temperature-controlled warehouses (15°C–20°C, 50–58% RH) off the concrete floor on wooden pallets inside resealed hermetic bags.',
      'Allow freshly roasted beans to degas CO2 for 4–14 days (longer for espresso/light roasts) in foil bags fitted with one-way degassing valves.',
      'After opening roasted coffee, transfer to opaque airtight canisters (or nitrogen-flushed single-dose tubes) and grind immediately before brewing.',
      'Store delicate green/white tea and ceremonial matcha in oxygen-barrier tins inside refrigerated dark zones (0°C–5°C) and let sealed tins warm to room temp before opening to avoid condensation.'
    ],
    NULL,
    '{"green_bean_moisture_pct":"Green: 10.5%–11.5% | Roasted: 1.5%–2.5% | Tea: <4.5%","water_activity_aw":"Green: <0.58 aw | Roasted: <0.30 aw","storage_temp_c":"Green: 15°C–20°C | Roasted: 18°C–22°C (or -18°C vacuum-sealed) | Matcha: 2°C–5°C","packaging_type":"One-way CO2 valve foil pouch (Roasted) | Nitrogen-flushed opaque tin (Tea/Matcha)","shelf_life_note":"Green: 12 mo | Whole Roasted: 3–6 weeks peak | Ground: 15–30 minutes peak | Matcha: 30–60 days once opened."}'::jsonb,
    ARRAY[
      'Storing daily roasted coffee in the fridge door where repeated condensation moisture accelerates staling.',
      'Using clear glass jars on sunlit countertops, allowing UV light to oxidize aromatic oils and chlorophyll.',
      'Pre-grinding weeks in advance—ground coffee loses up to 60% of volatile esters within 15 minutes.'
    ]
  )
ON CONFLICT (stage_slug) DO UPDATE SET
  stage_order = EXCLUDED.stage_order,
  stage_title = EXCLUDED.stage_title,
  summary = EXCLUDED.summary,
  optimal_environment = EXCLUDED.optimal_environment,
  step_by_step_process = EXCLUDED.step_by_step_process,
  processing_variants = EXCLUDED.processing_variants,
  transport_and_storage_specs = EXCLUDED.transport_and_storage_specs,
  critical_mistakes_to_avoid = EXCLUDED.critical_mistakes_to_avoid;

-- ============================================================================
-- Seed Data: brew_and_culinary_recipes (16 Recipes Across All 7 Categories)
-- ============================================================================
INSERT INTO public.brew_and_culinary_recipes (
  id, title, category, consumption_form,
  coffee_to_water_ratio, base_coffee_g, base_water_ml, base_milk_ml,
  grind_size, water_temp_c, brew_time_seconds, est_caffeine_mg,
  extra_ingredients, instructions
) VALUES
  (
    '40000000-0000-0000-0000-000000000001',
    'Ristretto', 'shot', 'Concentrated Short Espresso (1:1.25)',
    1.25, 18.0, 22.5, 0,
    'Extra-Fine Espresso (200 µm)', 93, 24, 58.0,
    '[]'::jsonb,
    ARRAY[
      'Dose 18g of finely ground coffee into a dry preheated portafilter and level evenly.',
      'Tamp flat with firm 15kg pressure and lock into a 9-bar espresso group head.',
      'Stop extraction early at 22–23g (approx. 22–25 seconds) to capture syrupy sugars before late bitter compounds extract.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000002',
    'Espresso', 'shot', 'Classic Double Shot (1:2)',
    2.00, 18.0, 36.0, 0,
    'Fine Espresso (250 µm)', 93, 28, 75.0,
    '[]'::jsonb,
    ARRAY[
      'Purge the espresso group head for 2 seconds and dry the 18g precision basket thoroughly.',
      'Distribute grounds with WDT needles to eliminate clumps, then tamp level.',
      'Extract 36g liquid espresso in 26–30 seconds at 9 bar pressure; stir crema gently before sipping.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000003',
    'Lungo', 'shot', 'Long-Pulled Espresso (1:3.5)',
    3.50, 18.0, 63.0, 0,
    'Medium-Fine Espresso (320 µm)', 92, 34, 92.0,
    '[]'::jsonb,
    ARRAY[
      'Coarsen grind slightly compared to standard espresso so flow stays balanced across a longer pull.',
      'Dose 18g and pull 63g yield over 32–36 seconds.',
      'Note: longer hot pressurized contact extracts slightly more caffeine and smoky bitterness than a standard double.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000004',
    'Americano', 'shot', 'Diluted Double Espresso (1:2 + Bypass Water)',
    10.00, 18.0, 180.0, 0,
    'Fine Espresso (250 µm)', 93, 30, 75.0,
    '[]'::jsonb,
    ARRAY[
      'Pour 144ml of 88°C–90°C hot filtered water into a preheated ceramic mug first (or add after for Long Black style).',
      'Pull an 18g-in / 36g-out double espresso shot directly over the hot water to preserve aromatic crema.',
      'Rest 30 seconds to let volatile aromatics settle before drinking.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000005',
    'Cortado', 'milk_drink', 'Equal-Parts Espresso & Steamed Milk (1:1)',
    2.00, 18.0, 36.0, 40.0,
    'Fine Espresso (250 µm)', 93, 28, 75.0,
    '[]'::jsonb,
    ARRAY[
      'Pull a balanced 36g double espresso into a 120ml Gibraltar glass.',
      'Texture 40ml cold whole milk (or barista oat milk) to 58°C with minimal thin microfoam.',
      'Pour gently into the espresso to cut acidity while preserving bold roast clarity.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000006',
    'Flat White', 'milk_drink', 'Velvety Microfoam Espresso Drink',
    2.00, 18.0, 36.0, 120.0,
    'Fine Espresso (250 µm)', 93, 28, 75.0,
    '[]'::jsonb,
    ARRAY[
      'Extract 36g double espresso (or twin ristretto) into a 160ml tulip cup.',
      'Steam 120ml milk to 60°C with 3–4mm glossy microfoam, swirling pitcher until paint-like.',
      'Pour steadily from a low height to integrate milk sweetness uniformly through the crema.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000007',
    'Cappuccino', 'milk_drink', 'Classic Thirds Espresso, Milk & Foam',
    2.00, 18.0, 36.0, 110.0,
    'Fine Espresso (250 µm)', 93, 28, 75.0,
    '[]'::jsonb,
    ARRAY[
      'Extract 36g double espresso into a 160ml–180ml porcelain cappuccino cup.',
      'Aerate 110ml milk for 4–5 seconds to build 1.2cm rich, structured microfoam at 60°C–62°C.',
      'Pour in a steady concentric circle to form a creamy white dome framed by a golden crema ring.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000008',
    'Cafe Latte', 'milk_drink', 'Tall Silky Milk & Espresso',
    2.00, 18.0, 36.0, 210.0,
    'Fine Espresso (250 µm)', 93, 28, 75.0,
    '[]'::jsonb,
    ARRAY[
      'Extract 36g double espresso into a tall 260ml mug or glass.',
      'Steam 210ml milk to 62°C with thin, silky 5mm microfoam.',
      'Pour smoothly through the center, finishing with optional rosetta or heart latte art.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000009',
    'V60 Pour-Over', 'filter', 'Paper-Filtered Clarity Brew (1:16)',
    16.00, 15.0, 240.0, 0,
    'Medium-Fine Drip (550 µm)', 94, 165, 115.0,
    '[]'::jsonb,
    ARRAY[
      'Rinse a white paper V60 filter thoroughly with hot water to remove papery taste and preheat the server.',
      'Add 15g freshly ground coffee, create a small center well, and bloom with 45ml of 94°C water for 40 seconds.',
      'Pour remaining water in two slow spiral pulses to reach 240ml by 1:45, letting drawdown finish cleanly around 2:45.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000010',
    'French Press', 'filter', 'Full-Immersion Metal-Mesh Brew (1:15)',
    15.00, 20.0, 300.0, 0,
    'Coarse Sea Salt (900 µm)', 94, 240, 145.0,
    '[]'::jsonb,
    ARRAY[
      'Add 20g coarsely ground coffee to a warmed French Press carafe and pour 300ml of 94°C water evenly.',
      'Steep uncovered for 4 minutes, then gently break the top crust with a spoon and skim floating foam.',
      'Place plunger just below the surface (do not crush grounds) and decant immediately; retains natural coffee oils (cafestol).'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000011',
    'Cold Brew Concentrate', 'cold_brew', 'Low-Acid Cold Immersion Concentrate (1:6)',
    6.00, 60.0, 360.0, 0,
    'Extra-Coarse (1,100 µm)', 20, 57600, 210.0,
    '[]'::jsonb,
    ARRAY[
      'Combine 60g extra-coarse coffee with 360ml room-temp or chilled filtered water in a glass jar.',
      'Stir gently to saturate all grounds, seal, and steep at 4°C–20°C for 14–16 hours.',
      'Double-filter through a mesh sieve and paper filter; dilute 1:1 with cold water or milk before serving (produces ~65% less titratable acid).'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000012',
    'Green Coffee Bean Extract (Raw)', 'raw_extract', 'Unroasted Chlorogenic Botanical Infusion (1:15)',
    15.00, 15.0, 225.0, 0,
    'Cracked Coarse (Unroasted Green)', 85, 600, 98.0,
    '[{"name":"Fresh Ginger Slice (optional)","amount":3,"unit":"g"}]'::jsonb,
    ARRAY[
      'Soak 15g whole unroasted specialty green Arabica beans overnight or pulse-crack in a sturdy spice mill (never use a burr espresso grinder on hard green beans).',
      'Simmer gently in 225ml water at 85°C for 10 minutes—do not boil aggressively to preserve heat-sensitive chlorogenic acids.',
      'Strain through a fine paper filter to yield a mild, herbal-tea-like infusion rich in 5-CQA polyphenols.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000013',
    'Dark Chocolate Espresso Truffles', 'chocolate', '70% Cacao & Fine-Ground Espresso Ganache',
    2.50, 12.0, 30.0, 60.0,
    'Micro-Fine Turkish / Espresso (150 µm)', 93, 25, 62.0,
    '[{"name":"70% Dark Chocolate (chopped)","amount":140,"unit":"g"},{"name":"Unsalted Butter or Coconut Oil","amount":15,"unit":"g"},{"name":"Dutch-Process Cocoa Powder (dusting)","amount":12,"unit":"g"}]'::jsonb,
    ARRAY[
      'Pull 30ml concentrated espresso from 12g fine coffee (or infuse directly into 60ml warm heavy cream).',
      'Pour hot espresso-cream mixture over chopped 70% dark chocolate and butter; let sit 2 minutes, then emulsify smoothly.',
      'Chill ganache 2 hours until firm, scoop into 10 truffles, and roll in cocoa powder (note: 70% dark chocolate contributes ~12mg caffeine per 20g).'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000014',
    'Classic Italian Tiramisu', 'dessert', 'Espresso-Soaked Savoiardi & Mascarpone (2-Serving Tray)',
    2.20, 24.0, 53.0, 0,
    'Fine Espresso or Moka (260 µm)', 93, 28, 88.0,
    '[{"name":"Mascarpone Cheese","amount":150,"unit":"g"},{"name":"Pasteurized Egg Yolks","amount":40,"unit":"g"},{"name":"Granulated Cane Sugar","amount":35,"unit":"g"},{"name":"Ladyfingers (Savoiardi)","amount":8,"unit":"pcs"},{"name":"Unsweetened Cocoa Powder","amount":6,"unit":"g"}]'::jsonb,
    ARRAY[
      'Brew 53ml strong espresso (from 24g coffee) and cool completely in a shallow dipping dish.',
      'Whisk egg yolks and sugar over a gentle double boiler until pale ribbon stage, cool, then fold gently into chilled mascarpone.',
      'Dip Savoiardi swiftly (1 second per side) in cooled espresso, layer with mascarpone cream, dust with cocoa, and chill 6 hours before serving.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000015',
    'Affogato al Caffè', 'dessert', 'Hot Espresso Over Gelato',
    2.00, 18.0, 36.0, 0,
    'Fine Espresso (250 µm)', 93, 28, 75.0,
    '[{"name":"Fior di Latte or Vanilla Bean Gelato","amount":90,"unit":"g"},{"name":"Toasted Hazelnuts (crushed)","amount":8,"unit":"g"}]'::jsonb,
    ARRAY[
      'Chill a heavy glass coupe in the freezer for 10 minutes and scoop 90g dense artisanal gelato inside.',
      'Pull an 18g-in / 36g-out fresh hot espresso directly into a small spouted demitasse.',
      'Pour hot espresso straight over the cold gelato tableside and finish with crushed toasted hazelnuts.'
    ]
  ),
  (
    '40000000-0000-0000-0000-000000000016',
    'Instant Soluble Coffee', 'filter', 'Freeze-Dried Spray-Agglomerated Granules',
    70.00, 2.5, 175.0, 0,
    'Soluble Freeze-Dried Crystal', 88, 10, 68.0,
    '[]'::jsonb,
    ARRAY[
      'Place 2.5g freeze-dried instant coffee granules into a warmed 200ml mug.',
      'Add 15ml room-temp water first to dissolve granules into a smooth paste (prevents scorching bitter notes).',
      'Top with 160ml hot water at 85°C–90°C and stir gently; note higher dissolved potassium content compared to standard drip.'
    ]
  )
ON CONFLICT (title) DO UPDATE SET
  category = EXCLUDED.category,
  consumption_form = EXCLUDED.consumption_form,
  coffee_to_water_ratio = EXCLUDED.coffee_to_water_ratio,
  base_coffee_g = EXCLUDED.base_coffee_g,
  base_water_ml = EXCLUDED.base_water_ml,
  base_milk_ml = EXCLUDED.base_milk_ml,
  grind_size = EXCLUDED.grind_size,
  water_temp_c = EXCLUDED.water_temp_c,
  brew_time_seconds = EXCLUDED.brew_time_seconds,
  est_caffeine_mg = EXCLUDED.est_caffeine_mg,
  extra_ingredients = EXCLUDED.extra_ingredients,
  instructions = EXCLUDED.instructions;

-- ============================================================================
-- Seed Data: health_condition_rules (All 9 Clinical Profiles)
-- ============================================================================
INSERT INTO public.health_condition_rules (
  id, condition_slug, condition_name,
  max_daily_caffeine_mg, max_single_dose_mg, cutoff_hours_before_bed,
  recommended_brew_methods, avoid_brew_methods, recommended_species,
  timing_guidance, physiological_mechanism
) VALUES
  (
    '50000000-0000-0000-0000-000000000001',
    'healthy_adult', 'Healthy Adult (EFSA / FDA Baseline)',
    400, 200, 10,
    ARRAY['V60 Pour-Over', 'Espresso', 'Flat White', 'Americano', 'Cold Brew Concentrate'],
    ARRAY[]::text[],
    '100% Coffea arabica or Camellia sinensis (Green/Black Tea)',
    'Consume 60–90 minutes after waking once morning cortisol peaks subside, and stop at least 10 hours before bedtime.',
    'Competitive antagonism of A1 and A2A adenosine receptors sustains alertness; healthy hepatic CYP1A2 clears caffeine with an ~5h half-life without adverse cardiovascular strain below 400mg/day.'
  ),
  (
    '50000000-0000-0000-0000-000000000002',
    'heart_hypertension', 'Heart Health & Hypertension',
    100, 50, 12,
    ARRAY['V60 Pour-Over', 'Americano'],
    ARRAY['French Press', 'Cold Brew Concentrate', 'Lungo', 'Instant Soluble Coffee'],
    'Paper-filtered 100% Coffea arabica or Swiss Water Decaf (avoid high-caffeine Robusta)',
    'Split into small ≤50mg micro-doses in the morning only; pair with calm hydration and avoid pre-exercise spikes if blood pressure is uncontrolled.',
    'Unfiltered brews (French Press, boiled coffee) retain lipophilic diterpenes (cafestol & kahweol) that downregulate bile acid synthesis and raise serum LDL cholesterol, while Robusta caffeine surges cause acute sympathetic vasoconstriction.'
  ),
  (
    '50000000-0000-0000-0000-000000000003',
    'kidney_ckd_stones', 'Kidney Health (CKD & Calcium-Oxalate Stones)',
    150, 75, 12,
    ARRAY['V60 Pour-Over', 'Americano', 'Ristretto'],
    ARRAY['Instant Soluble Coffee', 'Cafe Latte', 'Cappuccino', 'Flat White', 'Dark Chocolate Espresso Truffles'],
    'Light/medium black paper-filtered Coffea arabica (avoid high-potassium instant & heavy dairy)',
    'Pair every coffee serving with an equal glass of plain water to dilute urinary calcium and oxalate supersaturation.',
    'Instant soluble coffee concentrates soluble potassium (~70–100mg/cup) and dairy milk drinks add phosphorus load for CKD stages 3–5; additionally, high caffeine doses transiently increase urinary calcium excretion while cacao/tea add dietary oxalates.'
  ),
  (
    '50000000-0000-0000-0000-000000000004',
    'gerd_acid_reflux', 'GERD & Acid Reflux',
    150, 75, 12,
    ARRAY['Cold Brew Concentrate', 'Flat White', 'Cortado'],
    ARRAY['V60 Pour-Over', 'Lungo', 'Ristretto', 'Green Coffee Bean Extract (Raw)'],
    'Low-acid Cold Brew or Dark Roast Arabica rich in N-methylpyridinium (NMP)',
    'NEVER consume on an empty stomach; drink alongside or immediately after a non-greasy breakfast and remain upright for 45 minutes.',
    'Caffeine and chlorogenic acids relax the lower esophageal sphincter (LES) and stimulate gastrin-mediated gastric HCl secretion; Cold Brew extracts ~65% less titratable acid and darker roasts generate N-methylpyridinium (NMP), which suppresses parietal cell acid output.'
  ),
  (
    '50000000-0000-0000-0000-000000000005',
    'anxiety_insomnia', 'Anxiety & Insomnia Sensitivity',
    50, 50, 14,
    ARRAY['V60 Pour-Over', 'Ristretto'],
    ARRAY['Cold Brew Concentrate', 'French Press', 'Lungo', 'Espresso'],
    'Swiss Water Decaf Arabica or L-theanine-rich Green Tea / Ceremonial Matcha',
    'Strict early-morning window only (at least 14 hours before intended sleep onset); avoid entirely during acute panic or sleep debt.',
    'Blockade of A2A adenosine receptors disinhibits locus coeruleus norepinephrine release and elevates hypothalamic-pituitary-adrenal cortisol, triggering palpitations and reducing slow-wave delta sleep depth even 12 hours later.'
  ),
  (
    '50000000-0000-0000-0000-000000000006',
    'pregnancy_breastfeeding', 'Pregnancy & Breastfeeding',
    200, 100, 12,
    ARRAY['V60 Pour-Over', 'Cortado', 'Flat White'],
    ARRAY['Cold Brew Concentrate', 'French Press', 'Lungo', 'Green Coffee Bean Extract (Raw)'],
    '100% Coffea arabica (measured mild brew) or Swiss Water Decaf',
    'Limit to 1 measured morning cup; avoid concentrated cold brew or multi-shot café drinks with unpredictable caffeine variance.',
    'Rising estrogen and progesterone inhibit maternal hepatic CYP1A2, extending caffeine half-life from 5 hours to 10–15 hours in late pregnancy; caffeine freely crosses the placenta while the fetus lacks CYP1A2 clearance enzymes.'
  ),
  (
    '50000000-0000-0000-0000-000000000007',
    'adolescent_under_18', 'Adolescent (Under 18 Years)',
    100, 50, 12,
    ARRAY['Cortado', 'Cafe Latte'],
    ARRAY['Cold Brew Concentrate', 'French Press', 'Espresso', 'Lungo'],
    'Lightly brewed Herbal/Green Tea, Decaf, or diluted milk-coffee well below 3 mg/kg/day',
    'Avoid afternoon or evening intake completely to protect developing circadian melatonin release and school-night REM sleep.',
    'Adolescent neurodevelopment depends on deep non-REM synaptic pruning; caffeine doses above 3 mg/kg/day fragment sleep architecture, raise resting blood pressure, and increase anxiety reactivity.'
  ),
  (
    '50000000-0000-0000-0000-000000000008',
    'iron_deficiency_anemia', 'Iron-Deficiency Anemia',
    200, 100, 10,
    ARRAY['V60 Pour-Over', 'Americano', 'Espresso'],
    ARRAY['Green Coffee Bean Extract (Raw)'],
    '100% Coffea arabica consumed strictly between meals',
    'Enforce a strict 60–90 minute separation before and after iron-rich meals or ferrous sulfate supplements.',
    'Coffee chlorogenic acids and tea catechins/tannins chelate non-heme dietary iron (Fe2+/Fe3+) in the duodenal lumen into insoluble complexes, reducing plant and supplement iron absorption by 35%–80% when co-ingested.'
  ),
  (
    '50000000-0000-0000-0000-000000000009',
    'type_2_diabetes', 'Type 2 Diabetes & Glycemic Management',
    250, 125, 10,
    ARRAY['V60 Pour-Over', 'Americano', 'Espresso', 'Cold Brew Concentrate'],
    ARRAY['Cafe Latte', 'Classic Italian Tiramisu', 'Affogato al Caffè', 'Dark Chocolate Espresso Truffles'],
    'Unsweetened black Coffea arabica (paper-filtered) or unsweetened Green Tea',
    'Drink black alongside balanced high-fiber meals rather than sugary pastries; monitor post-prandial CGM response if pairing with high-glycemic carbohydrates.',
    'Acutely, caffeine-induced epinephrine transiently reduces skeletal muscle insulin sensitivity for 1–3 hours post-dose; chronically, unsweetened coffee chlorogenic acids and trigonelline improve hepatic glucose metabolism and lower T2D progression risk.'
  )
ON CONFLICT (condition_slug) DO UPDATE SET
  condition_name = EXCLUDED.condition_name,
  max_daily_caffeine_mg = EXCLUDED.max_daily_caffeine_mg,
  max_single_dose_mg = EXCLUDED.max_single_dose_mg,
  cutoff_hours_before_bed = EXCLUDED.cutoff_hours_before_bed,
  recommended_brew_methods = EXCLUDED.recommended_brew_methods,
  avoid_brew_methods = EXCLUDED.avoid_brew_methods,
  recommended_species = EXCLUDED.recommended_species,
  timing_guidance = EXCLUDED.timing_guidance,
  physiological_mechanism = EXCLUDED.physiological_mechanism;
