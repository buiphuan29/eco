export interface CharacterStats {
  health: number; // 0 - 100
  hunger: number; // 0 - 100
  hydration: number; // 0 - 100
  energy: number; // 0 - 100
  sanity: number; // 0 - 100
  temperature: number; // Celsius, normal 36.5 - 37.5. Below 35.0 causes hypothermia, above 40.0 causes hyperthermia
  level: number;
  exp: number;
  maxExp: number;
  skillPoints: number;
  skills: {
    gathering: number; // increases resource yields
    crafting: number; // reduces crafting times & material costs
    construction: number; // increases building armor / durability
    survival: number; // decreases stat depletion rates
  };
}

export type ItemId =
  | 'wood'
  | 'stone'
  | 'iron_ore'
  | 'scrap_metal'
  | 'berry'
  | 'medicinal_herb'
  | 'dirty_water'
  | 'clean_water'
  | 'copper_wire'
  | 'electronic_circuit'
  | 'titanium_alloy'
  | 'canned_food'
  | 'cooked_meal'
  | 'cloth'
  | 'axe'
  | 'pickaxe'
  | 'cooking_pot'
  | 'filter_element'
  | 'generator_part'
  | 'solar_cell'
  | 'bandage'
  | 'survival_guide'
  | 'fishing_bait'
  | 'raw_fish'
  | 'cooked_fish'
  | 'golden_salmon';

export interface GameItem {
  id: ItemId;
  name: string;
  vietnameseName: string;
  description: string;
  category: 'resource' | 'food' | 'tool' | 'electronics' | 'medical';
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  useEffect?: {
    health?: number;
    hunger?: number;
    hydration?: number;
    energy?: number;
    sanity?: number;
    temperature?: number;
  };
}

export type BuildingId =
  | 'tent'
  | 'wooden_cabin'
  | 'campfire'
  | 'water_collector'
  | 'hydroponic_farm'
  | 'solar_generator'
  | 'spike_trap'
  | 'radio_tower'
  | 'crafting_bench';

export interface BaseBuilding {
  id: BuildingId;
  name: string;
  vietnameseName: string;
  description: string;
  icon: string;
  cost: { itemId: ItemId; quantity: number }[];
  maxHealth: number;
  health: number;
  production?: {
    intervalHours: number;
    yields: { itemId: ItemId; quantity: number }[];
    statusText: string;
  };
}

export interface GridCell {
  x: number;
  y: number;
  building: {
    id: BuildingId;
    health: number;
    maxHealth: number;
    createdAtDay: number;
    lastProducedAtHour?: number;
    farmPlantedItemId?: string; // for hydroponic farms
    farmGrowthProgress?: number; // 0 to 100
  } | null;
}

export type WeatherType = 'sunny' | 'heavy_rain' | 'toxic_blizzard' | 'radioactive_storm' | 'heatwave';

export interface WeatherEffect {
  type: WeatherType;
  name: string;
  vietnameseName: string;
  description: string;
  icon: string;
  colorClass: string;
  statsImpact: {
    health: number;      // per half hour
    hunger: number;      // per half hour multiplier
    hydration: number;   // per half hour multiplier
    sanity: number;      // per half hour
    temperature: number; // base adjustment value
  };
}

export interface CraftingRecipe {
  resultItemId: ItemId;
  resultQuantity: number;
  cost: { itemId: ItemId; quantity: number }[];
  craftTimeSeconds: number; // Visual crafting delay
  requiredSkill?: { name: 'gathering' | 'crafting' | 'construction' | 'survival'; level: number };
}

export interface SurvivalMission {
  id: string;
  title: string;
  description: string;
  category: 'work' | 'study' | 'health' | 'survival_quest';
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
  expReward: number;
  itemRewards: { itemId: ItemId; quantity: number }[];
}

export interface StoryChoice {
  text: string;
  vietnameseText: string;
  requires?: { itemId: ItemId; quantity: number }; // Choice requirement
  result: {
    text: string;
    vietnameseText: string;
    statsChange?: Partial<CharacterStats>; // stat effects
    itemsAwarded?: { itemId: ItemId; quantity: number }[];
    itemsLost?: { itemId: ItemId; quantity: number }[];
    healthDamage?: number;
  };
}

export interface StoryEvent {
  id: string;
  title: string;
  vietnameseTitle: string;
  description: string;
  vietnameseDescription: string;
  choices: StoryChoice[];
}

export interface PeerPlayer {
  id: string;
  name: string;
  avatarColor: string;
  status: string;
  stats: { daysSurvived: number; baseScore: number };
  wantsItem: ItemId;
  offersItem: ItemId;
  wantsQty: number;
  offersQty: number;
}
