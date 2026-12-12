import type {
  BotanicalSpecies,
  BrewAndCulinaryRecipe,
  CultivationStage,
  HealthConditionRule,
  OriginTerroir,
} from '@/types/database';
import {
  FALLBACK_CULTIVATION_STAGES,
  FALLBACK_HEALTH_RULES,
  FALLBACK_ORIGINS,
  FALLBACK_RECIPES,
  FALLBACK_SPECIES,
} from './fallback-data';
import { getSupabaseClient } from './supabase';

export type DataSourceMode = 'supabase' | 'fallback';

export interface DataFetchResult<T> {
  data: T[];
  source: DataSourceMode;
}

async function fetchWithFallback<T>(
  table: string,
  fallback: T[],
  orderColumn?: string,
): Promise<DataFetchResult<T>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: fallback, source: 'fallback' };
  }

  try {
    let query = client.from(table).select('*');
    if (orderColumn) {
      query = query.order(orderColumn, { ascending: true });
    }
    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      return { data: fallback, source: 'fallback' };
    }

    return { data: data as T[], source: 'supabase' };
  } catch {
    return { data: fallback, source: 'fallback' };
  }
}

export async function getBotanicalSpecies(): Promise<
  DataFetchResult<BotanicalSpecies>
> {
  return fetchWithFallback<BotanicalSpecies>(
    'botanical_species',
    FALLBACK_SPECIES,
    'category',
  );
}

export async function getOriginsTerroir(): Promise<
  DataFetchResult<OriginTerroir>
> {
  return fetchWithFallback<OriginTerroir>(
    'origins_terroir',
    FALLBACK_ORIGINS,
    'country',
  );
}

export async function getCultivationStages(): Promise<
  DataFetchResult<CultivationStage>
> {
  return fetchWithFallback<CultivationStage>(
    'cultivation_lifecycle',
    FALLBACK_CULTIVATION_STAGES,
    'stage_order',
  );
}

export async function getBrewAndCulinaryRecipes(): Promise<
  DataFetchResult<BrewAndCulinaryRecipe>
> {
  return fetchWithFallback<BrewAndCulinaryRecipe>(
    'brew_and_culinary_recipes',
    FALLBACK_RECIPES,
    'category',
  );
}

export async function getHealthConditionRules(): Promise<
  DataFetchResult<HealthConditionRule>
> {
  return fetchWithFallback<HealthConditionRule>(
    'health_condition_rules',
    FALLBACK_HEALTH_RULES,
    'condition_name',
  );
}
