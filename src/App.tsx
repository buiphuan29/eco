import { useState, useEffect } from 'react';
import { 
  CharacterStats, 
  ItemId, 
  GridCell, 
  BuildingId, 
  WeatherType, 
  WeatherEffect, 
  CraftingRecipe, 
  SurvivalMission, 
  StoryEvent 
} from './types/survival';
import { GAME_ITEMS, BUILDING_BLUEPRINTS, CRAFTING_REGISTRY } from './data/recipes';
import { OPEN_WORLD_MAP, MapNode } from './data/biomes';
import { STORY_POOL } from './data/story';
import { sfx } from './utils/audio';

import { SurvivalStats } from './components/SurvivalStats';
import { MapSandbox } from './components/MapSandbox';
import { BaseBuilder } from './components/BaseBuilder';
import { CraftingStation } from './components/CraftingStation';
import { SurvivalMissions } from './components/SurvivalMissions';
import { MultiplayerRadio } from './components/MultiplayerRadio';
import { TutorialGuide } from './components/TutorialGuide';
import { AccountAuth } from './components/AccountAuth';
import { FishingMinigame } from './components/FishingMinigame';
import { ZombieNightCombat } from './components/ZombieNightCombat';

import { 
  Heart, 
  Flame, 
  Compass, 
  Building2, 
  Radio, 
  Hammer, 
  FileText, 
  Settings, 
  Volume2, 
  VolumeX, 
  Sun, 
  Moon, 
  Cloud, 
  AlertTriangle, 
  RefreshCw,
  Copy,
  Upload,
  Calendar,
  Sparkles,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Configure weather profiles
const WEATHER_PROFILES: Record<WeatherType, WeatherEffect> = {
  sunny: {
    type: 'sunny',
    name: 'Glaring Sunshine',
    vietnameseName: 'Ắnh Nắng Chan Hòa',
    description: 'Bầu trời dịu êm, nhiệt độ dễ chịu thuận lợi chiêu dắt lều gỗ. Tốc độ mất nước bình thường.',
    icon: '☀️',
    colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    statsImpact: { health: 0, hunger: 1, hydration: 1, sanity: 2, temperature: 37 }
  },
  heavy_rain: {
    type: 'heavy_rain',
    name: 'Acid Monsoon Rain',
    vietnameseName: 'Mưa Rào Acid Nhẹ',
    description: 'Những đốm mưa lạnh rêu mòn kết cấu gỗ. Thêm nước cho bể lọc ngưng tụ dạt dào sương (x2). Thấm mát thân nhiệt.',
    icon: '🌧️',
    colorClass: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    statsImpact: { health: -1, hunger: 1.1, hydration: 0.8, sanity: -1, temperature: 35.5 }
  },
  toxic_blizzard: {
    type: 'toxic_blizzard',
    name: 'Radioactive Frost Blizzard',
    vietnameseName: 'Bão Tuyết Độc Lạnh Giá',
    description: 'Hạt tuyết sương nhiễm sulfur rát cóng phổi. Giảm mạnh nhiệt độ lán ngủ. Ăn mau đói mòn sỏi.',
    icon: '❄️',
    colorClass: 'text-blue-400 bg-blue-500/10 border-blue-500/20 animate-pulse',
    statsImpact: { health: -3, hunger: 1.5, hydration: 1.2, sanity: -3, temperature: 31 }
  },
  radioactive_storm: {
    type: 'radioactive_storm',
    name: 'Solar Radioactive Pulse',
    vietnameseName: 'Bão Bụi Phóng Xạ Cực Độc',
    description: 'Lốc cát màu lục lấp lánh sỏi bốc từ sườn núi phóng xạ. Gây stress tâm thần sụt thê thảm nếu không trốn lều.',
    icon: '☢️',
    colorClass: 'text-purple-400 bg-purple-500/10 border-purple-500/20 animate-pulse',
    statsImpact: { health: -5, hunger: 1.2, hydration: 1.4, sanity: -8, temperature: 38 }
  },
  heatwave: {
    type: 'heatwave',
    name: 'Lethal Thermal Heatwave',
    vietnameseName: 'Sóng Nhiệt Sa Mạc Chói Chang',
    description: 'Khói nhiệt rát da sa mạc cát rộp mặt. Tiêu giảm cực kỳ nhanh chóng cột nước cơ vóc thung lũng (x2).',
    icon: '🔥',
    colorClass: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    statsImpact: { health: -2, hunger: 1.1, hydration: 2.2, sanity: -2, temperature: 41 }
  }
};

// Initial states builder
const getNewBaseGrid = (): GridCell[] => {
  const cells: GridCell[] = [];
  for (let y = 1; y <= 6; y++) {
    for (let x = 1; x <= 6; x++) {
      cells.push({ x, y, building: null });
    }
  }
  return cells;
};

const DEFAULT_CHARACTER: CharacterStats = {
  health: 100,
  hunger: 100,
  hydration: 100,
  energy: 100,
  sanity: 100,
  temperature: 37,
  level: 1,
  exp: 0,
  maxExp: 100,
  skillPoints: 0,
  skills: { gathering: 1, crafting: 1, construction: 1, survival: 1 }
};

const DEFAULT_INVENTORY: { itemId: ItemId; quantity: number }[] = [
  { itemId: 'wood', quantity: 12 },
  { itemId: 'stone', quantity: 15 },
  { itemId: 'dirty_water', quantity: 2 },
  { itemId: 'berry', quantity: 6 },
  { itemId: 'cloth', quantity: 4 }
];

const INT_MISSIONS: SurvivalMission[] = [
  {
    id: 'm1',
    title: 'Gia cố trại đất thung lũng',
    description: 'Xây dựng 1 Túp lều vải lâm thời (Tent) ở tab Xây dựng căn cứ để làm điểm nghỉ phục hồi thể trạng.',
    category: 'survival_quest',
    priority: 'high',
    status: 'todo',
    createdAt: new Date().toLocaleDateString('vi-VN'),
    expReward: 60,
    itemRewards: [
      { itemId: 'scrap_metal', quantity: 4 },
      { itemId: 'copper_wire', quantity: 2 }
    ]
  },
  {
    id: 'm2',
    title: 'Hàn đúc công cụ thực địa',
    description: 'Ủng mầm đúc thành công 1 chiếc Rìu Đốn Củi (Axe) ở tab Bàn chế tạo để x3 hiệu năng bốc dâu lấy quặng sỏi.',
    category: 'survival_quest',
    priority: 'medium',
    status: 'todo',
    createdAt: new Date().toLocaleDateString('vi-VN'),
    expReward: 40,
    itemRewards: [{ itemId: 'stone', quantity: 8 }]
  }
];

export default function App() {
  const [character, setCharacter] = useState<CharacterStats>(DEFAULT_CHARACTER);
  const [inventory, setInventory] = useState<{ itemId: ItemId; quantity: number }[]>(DEFAULT_INVENTORY);
  const [baseGrid, setBaseGrid] = useState<GridCell[]>(getNewBaseGrid());
  const [weatherType, setWeatherType] = useState<WeatherType>('sunny');
  const [daysSurvived, setDaysSurvived] = useState<number>(1);
  const [hourOfDay, setHourOfDay] = useState<number>(8); // starts at 8 AM
  const [missions, setMissions] = useState<SurvivalMission[]>(INT_MISSIONS);
  const [activeTab, setActiveTab] = useState<'overview' | 'map' | 'base' | 'crafting' | 'missions' | 'radio' | 'fishing' | 'zombie'>('overview');
  
  // Custom states
  const [themeColor, setThemeColor] = useState<'classic_slate' | 'canopy_emerald' | 'cyber_punk' | 'desert_dust' | 'deep_ocean'>('classic_slate');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [autoNight, setAutoNight] = useState<boolean>(true);
  const [completedTutorial, setCompletedTutorial] = useState<boolean>(false);
  const [activeStory, setActiveStory] = useState<StoryEvent | null>(null);
  const [storyResultLog, setStoryResultLog] = useState<{ text: string; vn: string } | null>(null);
  const [backupString, setBackupString] = useState<string>('');
  const [importString, setImportString] = useState<string>('');
  const [rgbEnabled, setRgbEnabled] = useState<boolean>(false);

  // Immersive Sleep Cycle states
  const [selectedSleepHours, setSelectedSleepHours] = useState<number>(6);
  const [isSleeping, setIsSleeping] = useState<boolean>(false);
  const [sleepProgressHours, setSleepProgressHours] = useState<number>(0);
  const [totalSleepHours, setTotalSleepHours] = useState<number>(0);
  const [showSleepSummary, setShowSleepSummary] = useState<boolean>(false);
  const [sleepInitialStats, setSleepInitialStats] = useState<CharacterStats | null>(null);

  // 1. Load Local State on Bootup
  useEffect(() => {
    const backup = localStorage.getItem('ecosurvival_character');
    if (backup) {
      try {
        setCharacter(JSON.parse(backup));
        setInventory(JSON.parse(localStorage.getItem('ecosurvival_inventory') || '[]'));
        setBaseGrid(JSON.parse(localStorage.getItem('ecosurvival_grid') || '[]'));
        setMissions(JSON.parse(localStorage.getItem('ecosurvival_missions') || '[]'));
        setWeatherType(localStorage.getItem('ecosurvival_weather') as WeatherType || 'sunny');
        setDaysSurvived(parseInt(localStorage.getItem('ecosurvival_days') || '1'));
        setHourOfDay(parseInt(localStorage.getItem('ecosurvival_hour') || '8'));
        setThemeColor(localStorage.getItem('ecosurvival_theme') as any || 'classic_slate');
        setCompletedTutorial(localStorage.getItem('ecosurvival_tutorial') === 'true');
      } catch (e) {
        console.warn('Stale storage payload', e);
      }
    }
  }, []);

  // 2. Real-time Auto-save Engine
  useEffect(() => {
    localStorage.setItem('ecosurvival_character', JSON.stringify(character));
    localStorage.setItem('ecosurvival_inventory', JSON.stringify(inventory));
    localStorage.setItem('ecosurvival_grid', JSON.stringify(baseGrid));
    localStorage.setItem('ecosurvival_missions', JSON.stringify(missions));
    localStorage.setItem('ecosurvival_weather', weatherType);
    localStorage.setItem('ecosurvival_days', daysSurvived.toString());
    localStorage.setItem('ecosurvival_hour', hourOfDay.toString());
    localStorage.setItem('ecosurvival_theme', themeColor);
    localStorage.setItem('ecosurvival_tutorial', completedTutorial ? 'true' : 'false');
    sfx.enabled = soundOn;
  }, [character, inventory, baseGrid, missions, weatherType, daysSurvived, hourOfDay, themeColor, soundOn, completedTutorial]);

  // Sync sounds state with config toggle
  useEffect(() => {
    sfx.enabled = soundOn;
  }, [soundOn]);

  const handleLoadGameStateByCloud = (cloudState: any) => {
    if (!cloudState) return;
    if (cloudState.character) setCharacter(cloudState.character);
    if (cloudState.inventory) setInventory(cloudState.inventory);
    if (cloudState.baseGrid) setBaseGrid(cloudState.baseGrid);
    if (cloudState.missions) setMissions(cloudState.missions);
    if (cloudState.weatherType) setWeatherType(cloudState.weatherType);
    if (cloudState.daysSurvived) setDaysSurvived(cloudState.daysSurvived);
    if (cloudState.hourOfDay) setHourOfDay(cloudState.hourOfDay);
    if (cloudState.themeColor) setThemeColor(cloudState.themeColor);
    if (cloudState.completedTutorial !== undefined) setCompletedTutorial(cloudState.completedTutorial);
  };

  // Hourly gameloop logic
  const advanceHours = (hours: number) => {
    let currentHour = hourOfDay + hours;
    let daysPassed = 0;

    if (currentHour >= 24) {
      daysPassed = Math.floor(currentHour / 24);
      currentHour = currentHour % 24;
    }

    const nextDays = daysSurvived + daysPassed;
    setHourOfDay(currentHour);
    
    if (daysPassed > 0) {
      setDaysSurvived(nextDays);
      // Trigger daily branching story at sunrise
      triggerMorningStoryEvent();
      // Roll random weather change
      const weathersList: WeatherType[] = ['sunny', 'heavy_rain', 'toxic_blizzard', 'radioactive_storm', 'heatwave'];
      const picked = weathersList[Math.floor(Math.random() * weathersList.length)];
      setWeatherType(picked);
    }

    // Passive updates
    setBaseGrid(prevGrid => 
      prevGrid.map(cell => {
        if (!cell.building) return cell;
        
        let newHealth = cell.building.health;
        // Weather mows down buildings
        if (weatherType === 'heavy_rain') newHealth = Math.max(10, newHealth - (1 * hours));
        if (weatherType === 'toxic_blizzard') newHealth = Math.max(10, newHealth - (2 * hours));
        if (weatherType === 'radioactive_storm') newHealth = Math.max(5, newHealth - (3 * hours));

        // Sub-operational farming growth updates
        let nextGrowth = cell.building.farmGrowthProgress;
        if (cell.building.farmPlantedItemId !== undefined && nextGrowth !== undefined) {
          nextGrowth = Math.min(100, nextGrowth + (15 * hours));
        }

        return {
          ...cell,
          building: {
            ...cell.building,
            health: newHealth,
            farmGrowthProgress: nextGrowth
          }
        };
      })
    );

    // Apply stat decays
    setCharacter(prevChar => {
      // Coeff check based on weather profiles
      const profile = WEATHER_PROFILES[weatherType];
      const survivalSkillFactor = 1 - (prevChar.skills.survival * 0.08);

      let hungerDecay = 3 * hours * profile.statsImpact.hunger * survivalSkillFactor;
      let hydrationDecay = 4 * hours * profile.statsImpact.hydration * survivalSkillFactor;
      let energyDecay = 1.2 * hours * survivalSkillFactor;

      const nextHunger = Math.max(0, prevChar.hunger - hungerDecay);
      const nextHydration = Math.max(0, prevChar.hydration - hydrationDecay);
      const nextEnergy = Math.max(0, prevChar.energy - energyDecay);

      let healthDamage = 0;
      let sanityDamage = 0;

      // Depletions yield heavy consequences on HP
      if (nextHunger <= 0) healthDamage += 4 * hours;
      if (nextHydration <= 0) healthDamage += 6 * hours;
      
      // Radioactive storm damages mental sanity
      if (weatherType === 'radioactive_storm') {
        const shelterExists = baseGrid.some(v => v.building && (v.building.id === 'tent' || v.building.id === 'wooden_cabin'));
        sanityDamage += shelterExists ? 2 * hours : 10 * hours;
        if (!shelterExists) healthDamage += 5 * hours;
      }

      // Heatwave effects
      if (weatherType === 'heatwave' && nextHydration <= 0) {
        healthDamage += 8 * hours;
      }

      // Freezing damage during blizzards
      if (weatherType === 'toxic_blizzard') {
        const fireExists = baseGrid.some(v => v.building && v.building.id === 'campfire');
        const cozyShelter = baseGrid.some(v => v.building && v.building.id === 'wooden_cabin');
        if (!fireExists && !cozyShelter) {
          healthDamage += 6 * hours;
          sanityDamage += 4 * hours;
        }
      }

      // Regenerative effects if stats are pristine
      let nextHP = Math.max(0, prevChar.health - healthDamage);
      if (nextHunger > 50 && nextHydration > 50 && nextEnergy > 50 && nextHP > 0) {
        nextHP = Math.min(100, nextHP + (2 * hours));
      }

      const rawTempAdjust = profile.statsImpact.temperature;
      // Campfires warm body up
      const campfireExists = baseGrid.some(v => v.building && v.building.id === 'campfire');
      const finalTempFactor = campfireExists ? rawTempAdjust + 1.5 : rawTempAdjust;

      // Adjust temperature towards target factor smoothly
      const currentTemp = prevChar.temperature;
      let nextTemp = currentTemp + (finalTempFactor - currentTemp) * 0.25 * hours;
      if (nextTemp < 35.0) nextHP = Math.max(0, nextHP - (4 * hours)); // freezing
      if (nextTemp > 40.0) nextHP = Math.max(0, nextHP - (4 * hours)); // scorching

      let nextSanity = Math.max(0, prevChar.sanity - sanityDamage);
      if (nextSanity <= 0) nextHP = Math.max(0, nextHP - (3 * hours)); // despair

      return {
        ...prevChar,
        hunger: nextHunger,
        hydration: nextHydration,
        energy: nextEnergy,
        health: nextHP,
        sanity: nextSanity,
        temperature: nextTemp
      };
    });
  };

  const triggerMorningStoryEvent = () => {
    const rolled = STORY_POOL[Math.floor(Math.random() * STORY_POOL.length)];
    // Delay story card slightly for visual smooth transitions
    setTimeout(() => {
      sfx.playAlert();
      setActiveStory(rolled);
      setStoryResultLog(null);
    }, 600);
  };

  // Upgrades a character skill by consuming skill point
  const handleUpgradeSkill = (skillKey: 'gathering' | 'crafting' | 'construction' | 'survival') => {
    if (character.skillPoints <= 0) return;
    setCharacter(prev => ({
      ...prev,
      skillPoints: prev.skillPoints - 1,
      skills: {
        ...prev.skills,
        [skillKey]: prev.skills[skillKey] + 1
      }
    }));
    sfx.playLevelUp();
  };

  // Handle Exploration completion awards
  const handleExploreComplete = (
    node: MapNode, 
    gathered: { itemId: ItemId; quantity: number }[], 
    exp: number, 
    depletions: { hunger: number; hydration: number; energy: number }
  ) => {
    // 1. Add gathered items to bag
    setInventory(prevBag => {
      const copy = [...prevBag];
      gathered.forEach(g => {
        const idx = copy.findIndex(i => i.itemId === g.itemId);
        if (idx !== -1) {
          copy[idx].quantity += g.quantity;
        } else {
          copy.push({ itemId: g.itemId, quantity: g.quantity });
        }
      });
      return copy;
    });

    // 2. Deplete stats and handle level-up mechanics
    setCharacter(prevChar => {
      const nextHunger = Math.max(0, prevChar.hunger - depletions.hunger);
      const nextHydration = Math.max(0, prevChar.hydration - depletions.hydration);
      const nextEnergy = Math.max(0, prevChar.energy - depletions.energy);

      let nextExp = prevChar.exp + exp;
      let nextLevel = prevChar.level;
      let maxExp = prevChar.maxExp;
      let skillPoints = prevChar.skillPoints;

      if (nextExp >= maxExp) {
        nextExp -= maxExp;
        nextLevel += 1;
        maxExp = Math.floor(maxExp * 1.4);
        skillPoints += 1;
        // Delay sound effect slightly so it plays correctly after gather
        setTimeout(() => sfx.playLevelUp(), 400);
      }

      return {
        ...prevChar,
        hunger: nextHunger,
        hydration: nextHydration,
        energy: nextEnergy,
        exp: nextExp,
        level: nextLevel,
        maxExp,
        skillPoints
      };
    });

    // 3. Advance clock time by 2 hours
    advanceHours(2);
  };

  // Base construction operations
  const handleConstruct = (x: number, y: number, bId: BuildingId) => {
    const blueprint = BUILDING_BLUEPRINTS.find(bp => bp.id === bId);
    if (!blueprint) return;

    // Deduct cost
    setInventory(prev => {
      const copy = [...prev];
      blueprint.cost.forEach(req => {
        // Skill reduces material cost
        const constructionReduction = Math.max(0.7, 1 - (character.skills.construction * 0.05));
        const finalCost = Math.max(1, Math.round(req.quantity * constructionReduction));
        
        const idx = copy.findIndex(i => i.itemId === req.itemId);
        if (idx !== -1) copy[idx].quantity = Math.max(0, copy[idx].quantity - finalCost);
      });
      return copy;
    });

    // Assemble structure inside grid space
    setBaseGrid(prev => 
      prev.map(cell => {
        if (cell.x === x && cell.y === y) {
          return {
            ...cell,
            building: {
              id: bId,
              health: blueprint.maxHealth,
              maxHealth: blueprint.maxHealth,
              createdAtDay: daysSurvived,
              farmGrowthProgress: bId === 'hydroponic_farm' ? 0 : undefined
            }
          };
        }
        return cell;
      })
    );

    // Grant small builder EXP
    setCharacter(prev => {
      let nextExp = prev.exp + 15;
      let nextLvl = prev.level;
      let maxE = prev.maxExp;
      let pts = prev.skillPoints;

      if (nextExp >= maxE) {
        nextExp -= maxE;
        nextLvl += 1;
        maxE = Math.floor(maxE * 1.4);
        pts += 1;
      }
      return { ...prev, exp: nextExp, level: nextLvl, maxExp: maxE, skillPoints: pts };
    });

    advanceHours(1);
  };

  const handleDemolish = (x: number, y: number) => {
    setBaseGrid(prev => 
      prev.map(cell => {
        if (cell.x === x && cell.y === y) return { ...cell, building: null };
        return cell;
      })
    );
  };

  // Resting or Sleeping inside Camp lều
  const handleCampRest = (hours: number) => {
    // Recharges stats fully
    setCharacter(prev => {
      // Sleep restores raw Warmth, Energy, and Sanity
      const cozyWarmth = baseGrid.some(v => v.building && v.building.id === 'wooden_cabin') ? 37.2 : 36.5;
      return {
        ...prev,
        energy: Math.min(100, prev.energy + (hours * 15)),
        sanity: Math.min(100, prev.sanity + (hours * 10)),
        temperature: cozyWarmth
      };
    });

    advanceHours(hours);
  };

  // Immersive Sleep cinematic runner
  const triggerImmersiveSleep = (hours: number) => {
    sfx.playSleep();
    setSleepInitialStats({ ...character });
    setTotalSleepHours(hours);
    setSleepProgressHours(0);
    setIsSleeping(true);
    setShowSleepSummary(false);
  };

  useEffect(() => {
    if (!isSleeping || showSleepSummary) return;

    if (sleepProgressHours < totalSleepHours) {
      const timer = setTimeout(() => {
        // Advance 1 hour in the actual game loop
        handleCampRest(1);
        setSleepProgressHours(prev => prev + 1);
      }, 400); // 400ms per hour
      return () => clearTimeout(timer);
    } else {
      setShowSleepSummary(true);
    }
  }, [isSleeping, sleepProgressHours, totalSleepHours, showSleepSummary]);

  // Farming Hydroponics Operations
  const handleFarmAction = (x: number, y: number, choice: 'plant_berry' | 'plant_herb' | 'harvest') => {
    setBaseGrid(prevGrid => 
      prevGrid.map(cell => {
        if (cell.x !== x || cell.y !== y || !cell.building) return cell;

        if (choice === 'plant_berry') {
          // Remove seed resource from bag
          setInventory(prevBag => 
            prevBag.map(item => item.itemId === 'berry' ? { ...item, quantity: item.quantity - 1 } : item)
          );
          return {
            ...cell,
            building: {
              ...cell.building,
              farmPlantedItemId: 'berry',
              farmGrowthProgress: 0
            }
          };
        }

        if (choice === 'plant_herb') {
          setInventory(prevBag => 
            prevBag.map(item => item.itemId === 'medicinal_herb' ? { ...item, quantity: item.quantity - 1 } : item)
          );
          return {
            ...cell,
            building: {
              ...cell.building,
              farmPlantedItemId: 'medicinal_herb',
              farmGrowthProgress: 0
            }
          };
        }

        if (choice === 'harvest') {
          const crop = cell.building.farmPlantedItemId;
          const yieldsQty = crop === 'berry' ? 6 : 4; // hydroponics boosts crop yields
          
          setInventory(prevBag => {
            const copy = [...prevBag];
            const idx = copy.findIndex(i => i.itemId === crop);
            if (idx !== -1) {
              copy[idx].quantity += yieldsQty;
            } else {
              copy.push({ itemId: crop as ItemId, quantity: yieldsQty });
            }
            return copy;
          });

          return {
            ...cell,
            building: {
              ...cell.building,
              farmPlantedItemId: undefined,
              farmGrowthProgress: undefined
            }
          };
        }

        return cell;
      })
    );
  };

  // Crafting bench item assembly
  const handleCraftItem = (recipe: CraftingRecipe) => {
    // 1. Deduct cost from inventory
    setInventory(prev => {
      const copy = [...prev];
      recipe.cost.forEach(req => {
        const craftingSkillCoeff = Math.max(0.7, 1 - (character.skills.crafting * 0.05));
        const modifiedCost = Math.max(1, Math.round(req.quantity * craftingSkillCoeff));
        
        const idx = copy.findIndex(i => i.itemId === req.itemId);
        if (idx !== -1) copy[idx].quantity = Math.max(0, copy[idx].quantity - modifiedCost);
      });

      // 2. Append result item
      const resIdx = copy.findIndex(i => i.itemId === recipe.resultItemId);
      if (resIdx !== -1) {
        copy[resIdx].quantity += recipe.resultQuantity;
      } else {
        copy.push({ itemId: recipe.resultItemId, quantity: recipe.resultQuantity });
      }
      return copy;
    });

    // 3. Award small Craft EXP
    setCharacter(prev => {
      let nextExp = prev.exp + (recipe.craftTimeSeconds * 5);
      let nextLvl = prev.level;
      let maxE = prev.maxExp;
      let pts = prev.skillPoints;

      if (nextExp >= maxE) {
        nextExp -= maxE;
        nextLvl += 1;
        maxE = Math.floor(maxE * 1.4);
        pts += 1;
      }
      return { ...prev, exp: nextExp, level: nextLvl, maxExp: maxE, skillPoints: pts };
    });
  };

  const handleUseConsumable = (id: ItemId) => {
    const meta = GAME_ITEMS.find(i => i.id === id);
    if (!meta || !meta.useEffect) return;

    // Deduct consumable item
    setInventory(prev => 
      prev.map(i => i.itemId === id ? { ...i, quantity: i.quantity - 1 } : i)
    );

    // Apply stat yields
    setCharacter(prev => ({
      ...prev,
      health: Math.min(100, prev.health + (meta.useEffect?.health || 0)),
      hunger: Math.min(100, prev.hunger + (meta.useEffect?.hunger || 0)),
      hydration: Math.min(100, prev.hydration + (meta.useEffect?.hydration || 0)),
      energy: Math.min(105, prev.energy + (meta.useEffect?.energy || 0)),
      sanity: Math.min(100, prev.sanity + (meta.useEffect?.sanity || 0)),
    }));
  };

  // Missions triggers
  const handleAddMission = (
    title: string, 
    desc: string, 
    category: 'work' | 'study' | 'health' | 'survival_quest', 
    priority: 'low' | 'medium' | 'high'
  ) => {
    const rewards: { itemId: ItemId; quantity: number }[] = [];
    let expReward = 20;

    // Scale rewards based on priority lists
    if (priority === 'high') {
      rewards.push({ itemId: 'electronic_circuit', quantity: 1 });
      rewards.push({ itemId: 'scrap_metal', quantity: 3 });
      expReward = 100;
    } else if (priority === 'medium') {
      rewards.push({ itemId: 'copper_wire', quantity: 2 });
      rewards.push({ itemId: 'stone', quantity: 10 });
      expReward = 50;
    } else {
      rewards.push({ itemId: 'wood', quantity: 8 });
      expReward = 25;
    }

    const nextMission: SurvivalMission = {
      id: 'm_' + Math.random().toString(36).substr(2, 5),
      title,
      description: desc,
      category,
      priority,
      status: 'todo',
      createdAt: new Date().toLocaleDateString('vi-VN'),
      expReward,
      itemRewards: rewards
    };

    setMissions(prev => [nextMission, ...prev]);
  };

  const handleCompleteMission = (id: string) => {
    const target = missions.find(m => m.id === id);
    if (!target || target.status === 'completed') return;

    // Trigger level EXP and reward allocations
    setInventory(prevBag => {
      const copy = [...prevBag];
      target.itemRewards.forEach(req => {
        const idx = copy.findIndex(i => i.itemId === req.itemId);
        if (idx !== -1) {
          copy[idx].quantity += req.quantity;
        } else {
          copy.push({ itemId: req.itemId, quantity: req.quantity });
        }
      });
      return copy;
    });

    // Exp upgrade calculations
    setCharacter(prevChar => {
      let nextExp = prevChar.exp + target.expReward;
      let nextLvl = prevChar.level;
      let maxE = prevChar.maxExp;
      let pts = prevChar.skillPoints;

      if (nextExp >= maxE) {
        nextExp -= maxE;
        nextLvl += 1;
        maxE = Math.floor(maxE * 1.4);
        pts += 1;
        setTimeout(() => sfx.playLevelUp(), 400);
      }

      return {
        ...prevChar,
        exp: nextExp,
        level: nextLvl,
        maxExp: maxE,
        skillPoints: pts
      };
    });

    setMissions(prev => 
      prev.map(m => m.id === id ? { ...m, status: 'completed' as const, completedAt: new Date().toLocaleDateString('vi-VN') } : m)
    );
  };

  const handleDeleteMission = (id: string) => {
    setMissions(prev => prev.filter(m => m.id !== id));
  };

  const handleUpdateMissionStatus = (id: string, status: 'todo' | 'in_progress') => {
    setMissions(prev => prev.map(m => m.id === id ? { ...m, status } : m));
  };

  // Peer Trade communications action
  const handleTradeAction = (give: ItemId, qtyGive: number, receive: ItemId, qtyReceive: number) => {
    setInventory(prev => {
      const copy = [...prev];
      // deduct sells
      const giveIdx = copy.findIndex(i => i.itemId === give);
      if (giveIdx !== -1) copy[giveIdx].quantity = Math.max(0, copy[giveIdx].quantity - qtyGive);

      // add buys
      const receiveIdx = copy.findIndex(i => i.itemId === receive);
      if (receiveIdx !== -1) {
        copy[receiveIdx].quantity += qtyReceive;
      } else {
        copy.push({ itemId: receive, quantity: qtyReceive });
      }
      return copy;
    });
  };

  // Branching story outcomes applying logic
  const handleSelectChoice = (choice: any) => {
    if (!activeStory) return;

    let success = true;
    // Check if player owns inventory requirements
    if (choice.requires) {
      const carry = inventory.find(i => i.itemId === choice.requires.itemId)?.quantity || 0;
      if (carry < choice.requires.quantity) {
        success = false;
        alert(`Bạn không có đủ ${choice.requires.quantity} ${choice.requires.itemId.toUpperCase()} để triển khai lựa chọn này!`);
        return;
      }
    }

    sfx.playClick();

    // 1. Deduct requirements
    if (choice.requires) {
      setInventory(prev => 
        prev.map(i => i.itemId === choice.requires.itemId ? { ...i, quantity: i.quantity - choice.requires.quantity } : i)
      );
    }

    // 2. Adjust stats
    if (choice.result.statsChange) {
      setCharacter(prev => {
        const merged = { ...prev };
        const change = choice.result.statsChange;
        if (change.health) merged.health = Math.min(100, Math.max(0, merged.health + change.health));
        if (change.hunger) merged.hunger = Math.min(100, Math.max(0, merged.hunger + change.hunger));
        if (change.hydration) merged.hydration = Math.min(100, Math.max(0, merged.hydration + change.hydration));
        if (change.energy) merged.energy = Math.min(100, Math.max(0, merged.energy + change.energy));
        if (change.sanity) merged.sanity = Math.min(100, Math.max(0, merged.sanity + change.sanity));
        return merged;
      });
    }

    // 3. Deduct explicit damage health
    if (choice.result.healthDamage) {
      setCharacter(prev => ({
        ...prev,
        health: Math.max(0, prev.health - choice.result.healthDamage)
      }));
    }

    // 4. Award/Deduct items
    if (choice.result.itemsAwarded) {
      setInventory(prev => {
        const copy = [...prev];
        choice.result.itemsAwarded.forEach((req: any) => {
          const idx = copy.findIndex(i => i.itemId === req.itemId);
          if (idx !== -1) {
            copy[idx].quantity += req.quantity;
          } else {
            copy.push({ itemId: req.itemId, quantity: req.quantity });
          }
        });
        return copy;
      });
    }

    if (choice.result.itemsLost) {
      setInventory(prev => {
        const copy = [...prev];
        choice.result.itemsLost.forEach((req: any) => {
          const idx = copy.findIndex(i => i.itemId === req.itemId);
          if (idx !== -1) copy[idx].quantity = Math.max(0, copy[idx].quantity - req.quantity);
        });
        return copy;
      });
    }

    // Show storytelling outcome log
    setStoryResultLog({
      text: choice.result.text,
      vn: choice.result.vietnameseText
    });
  };

  const closeStoryEvent = () => {
    sfx.playClick();
    setActiveStory(null);
    setStoryResultLog(null);
  };

  // Raw local syncing backup export triggers
  const handleExportBackup = () => {
    sfx.playClick();
    const data = { character, inventory, baseGrid, missions, daysSurvived, hourOfDay, completedTutorial };
    const base64 = btoa(encodeURIComponent(JSON.stringify(data)));
    setBackupString(base64);
  };

  const handleImportBackup = () => {
    if (!importString) return;
    try {
      sfx.playClick();
      const parsed = JSON.parse(decodeURIComponent(atob(importString)));
      if (parsed.character) setCharacter(parsed.character);
      if (parsed.inventory) setInventory(parsed.inventory);
      if (parsed.baseGrid) setBaseGrid(parsed.baseGrid);
      if (parsed.missions) setMissions(parsed.missions);
      if (parsed.daysSurvived) setDaysSurvived(parsed.daysSurvived);
      if (parsed.hourOfDay) setHourOfDay(parsed.hourOfDay);
      if (parsed.completedTutorial !== undefined) setCompletedTutorial(parsed.completedTutorial);
      
      alert('Đã khôi phục đồng bộ hóa dữ liệu thành công!');
      setImportString('');
    } catch (e) {
      alert('Chuỗi đồng bộ hóa bị lỗi hoặc không khớp cấu trúc!');
    }
  };

  // Respawn character upon death
  const handleRespawn = () => {
    sfx.playLevelUp();
    setCharacter(DEFAULT_CHARACTER);
    setInventory(DEFAULT_INVENTORY);
    setBaseGrid(getNewBaseGrid());
    setMissions(INT_MISSIONS);
    setDaysSurvived(1);
    setHourOfDay(8);
  };

  // Color mapping utilities
  const getThemeBackground = () => {
    if (autoNight && (hourOfDay >= 18 || hourOfDay < 6)) {
      return 'from-slate-950 to-slate-900 text-slate-100 bg-[#020617]';
    }
    switch (themeColor) {
      case 'canopy_emerald': return 'from-emerald-950 via-slate-900 to-emerald-950 text-slate-100 bg-[#022c22]';
      case 'cyber_punk': return 'from-purple-950 via-slate-900 to-purple-950 text-slate-100 bg-[#1e1b4b]';
      case 'desert_dust': return 'from-amber-950 via-slate-900 to-amber-950 text-slate-100 bg-[#451a03]';
      case 'deep_ocean': return 'from-sky-950 via-slate-900 to-sky-950 text-slate-100 bg-[#082f49]';
      default: return 'from-slate-900 to-slate-950 text-slate-100 bg-[#0f172a]';
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-b pb-12 transition-all duration-700 select-none ${getThemeBackground()} ${
      rgbEnabled ? 'rgb-chroma-glow border-2 border-pink-500/30' : ''
    }`}>
      
      {/* Onboarding multi-step tutorial modal */}
      {!completedTutorial && (
        <TutorialGuide onDismiss={() => setCompletedTutorial(true)} />
      )}

      {/* Extreme Game Over screen modal */}
      {character.health <= 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950 bg-opacity-95 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md p-6 bg-slate-900 border border-red-500/20 rounded-2xl shadow-2xl text-slate-200 text-center"
          >
            <AlertTriangle className="h-16 w-16 text-rose-550 mx-auto animate-pulse mb-3" />
            <h2 className="font-sans font-black text-2xl text-red-500 uppercase tracking-widest leading-none mb-2">Thảm Bại Hoang Mạc</h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Bạn không thể chống chọi trước cái sương buốt lạnh hoặc cơn bão phóng xạ tàn độc của thung lũng. Căn cơ căn lán dột của ngày thứ {daysSurvived} đã hóa cát bụi.
            </p>

            <button
              onClick={handleRespawn}
              className="py-3 px-6 bg-rose-600 hover:bg-rose-500 text-white font-black tracking-wider text-sm rounded-xl uppercase transition-transform transform hover:scale-103 cursor-pointer"
            >
              Hồi sinh nung dựng lại thế giới
            </button>
          </motion.div>
        </div>
      )}

      {/* Branching daily plot story event log overlay modal */}
      {activeStory && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl text-slate-200 space-y-4"
          >
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-850">
              <Award className="h-5 w-5 text-yellow-400" />
              <h3 className="font-sans font-black text-slate-100 uppercase tracking-wider text-sm">Giao lưu cốt truyện: {activeStory.vietnameseTitle}</h3>
            </div>

            {!storyResultLog ? (
              <>
                <p className="text-xs text-slate-400 italic font-mono leading-relaxed bg-slate-950/60 p-3.5 rounded-xl border border-slate-850">
                  &quot;{activeStory.vietnameseDescription}&quot;
                </p>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Đưa ra quyết định:</span>
                  {activeStory.choices.map((choice, index) => {
                    let hasResource = true;
                    if (choice.requires) {
                      const itemInv = inventory.find(i => i.itemId === choice.requires?.itemId)?.quantity || 0;
                      hasResource = itemInv >= (choice.requires?.quantity || 1);
                    }

                    return (
                      <button
                        key={index}
                        onClick={() => handleSelectChoice(choice)}
                        className={`w-full p-3 text-left text-xs rounded-xl border font-semibold font-sans flex justify-between items-center transition-all cursor-pointer ${
                          hasResource 
                            ? 'bg-slate-950 hover:bg-slate-850 border-slate-800 hover:border-slate-700' 
                            : 'bg-slate-950/40 opacity-50 border-slate-900 cursor-not-allowed'
                        }`}
                        disabled={!hasResource}
                      >
                        <span>{choice.vietnameseText}</span>
                        {choice.requires && (
                          <span className="text-[9.5px] font-mono text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/10 shrink-0">
                            Yêu Cầu: {choice.requires.itemId.toUpperCase()} ({choice.requires.quantity})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="space-y-5">
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 leading-relaxed font-sans">
                  {storyResultLog.vn}
                </div>
                <button
                  onClick={closeStoryEvent}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wide cursor-pointer text-center"
                >
                  Tiếp tục thám hiểm ngày mới
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Top ambient status info bar */}
      <nav className="border-b border-slate-800 bg-slate-950/40 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-emerald-500 rounded-xl flex items-center justify-center border border-emerald-400 shadow animate-pulse">
              <span className="font-sans font-black text-slate-950 text-sm">ECO</span>
            </div>
            <div>
              <h1 className="font-sans font-black text-xs tracking-wider text-slate-200 leading-none">ECO-SURVIVAL SANDBOX</h1>
              <p className="text-[9px] text-slate-500 font-sans mt-0.5 font-medium leading-none">THẾ GIỚI MỞ CHẾ TẠO PHỨC TẠP</p>
            </div>
          </div>

          {/* Day/Night weather display clock */}
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="bg-slate-950 px-2.5 py-1 rounded-full border border-slate-850 text-[10.5px] font-bold text-slate-300 flex items-center gap-1.5 shadow-inner">
              <Calendar className="h-3.5 w-3.5 text-emerald-400" /> Ngày {daysSurvived}
            </span>

            <span className="bg-slate-950 px-2.5 py-1 rounded-full border border-slate-850 text-[10.5px] font-bold text-slate-350 flex items-center gap-1.5 shadow-inner">
              {hourOfDay >= 18 || hourOfDay < 6 ? (
                <Moon className="h-3.5 w-3.5 text-blue-400 animate-pulse" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-yellow-400 animate-spin-slow" />
              )}
              {hourOfDay}:00 {hourOfDay >= 12 ? 'Chiều' : 'Sáng'}
            </span>

            <span className={`px-2.5 py-1 rounded-full border text-[10.5px] font-bold flex items-center gap-1.5 shadow-inner ${WEATHER_PROFILES[weatherType].colorClass}`}>
              <span className="text-base leading-none">{WEATHER_PROFILES[weatherType].icon}</span>
              {WEATHER_PROFILES[weatherType].vietnameseName}
            </span>

            <AccountAuth
              currentGameState={{
                character,
                inventory,
                baseGrid,
                missions,
                weatherType,
                daysSurvived,
                hourOfDay,
                themeColor,
                completedTutorial
              }}
              onLoadGameState={handleLoadGameStateByCloud}
            />
          </div>
        </div>
      </nav>

      {/* Dashboard Subheader metrics tabs */}
      <div className="max-w-7xl mx-auto px-4 mt-6">
        
        {/* Navigation Tab list */}
        <div className="flex flex-wrap gap-2 mb-6 pb-2 border-b border-slate-800">
          {[
            { id: 'overview', label: '📊 TỔNG QUAN', desc: 'Chỉ số sức bền' },
            { id: 'map', label: '🧭 THÁM HIỂM', desc: 'Hành trình bản đồ' },
            { id: 'base', label: '🏕️ XÂY DỰNG', desc: 'Quy hoạch khu lán' },
            { id: 'crafting', label: '🔨 WORKBENCH', desc: 'Rèn luyện dụng cụ' },
            { id: 'fishing', label: '🎣 HỒ CÂU BÃO TÁP', desc: 'Chiến đấu bắt cá' },
            { id: 'zombie', label: '🛡️ PHÒNG THỦ', desc: 'Dẹp loạn zombie đêm' },
            { id: 'missions', label: '💼 WORKSPACE', desc: 'Gieo việc học tập' },
            { id: 'radio', label: '📻 TRỰC TUYẾN', desc: 'Khu buôn bán sầm' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { sfx.playClick(); setActiveTab(tab.id as any); }}
              className={`py-2 px-4 rounded-xl text-xs font-black font-sans leading-none flex flex-col items-start gap-1 transition-all cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-550 text-slate-950 shadow-lg scale-103' 
                  : 'bg-slate-950/80 text-slate-400 border border-slate-850 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[8.5px] font-mono leading-none ${activeTab === tab.id ? 'text-teal-900 font-bold' : 'text-slate-550'}`}>
                {tab.desc}
              </span>
            </button>
          ))}
        </div>

        {/* Tab contents routing render */}
        <div className="min-h-[30rem]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <SurvivalStats stats={character} onUpgradeSkill={handleUpgradeSkill} />
              
              {/* Dynamic Sleep / Nghỉ Ngơi Controller Widget */}
              <div id="sleep-control-widget" className="p-5 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/20 border border-slate-800 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                {/* Ambient visual indicator */}
                <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-violet-500/10 to-transparent pointer-events-none"></div>

                <div className="space-y-2 max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
                      <Moon className="h-5 w-5" />
                    </span>
                    <h3 className="font-sans font-black text-xs text-slate-100 uppercase tracking-widest flex items-center gap-2">
                      MẠNG PHỤC HỒI SINH HỌC & GIẤC NGỦ
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                    Giấc ngủ sưởi ấm thân nhiệt, phục hồi mạnh mẽ **Thể Lực (Energy)** (+15/h) và nuôi dưỡng **Tâm Trí (Sanity)** (+10/h). Thực địa lưu ý: Độ đói và lượng nước liên tục tiêu hao tương tự thực tế trong khi ngủ.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0 z-10">
                  <div className="bg-slate-950 p-2 rounded-xl border border-slate-850/80 flex items-center gap-3">
                    <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider font-sans whitespace-nowrap pl-1">Thời lượng:</span>
                    <div className="flex items-center gap-1">
                      {[2, 4, 6, 8, 10].map(h => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => { sfx.playClick(); setSelectedSleepHours(h); }}
                          className={`py-1 px-2.5 rounded-lg text-xs font-black font-mono cursor-pointer transition-all ${
                            selectedSleepHours === h
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-555 text-slate-950 font-bold scale-105 shadow-md'
                              : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-250'
                          }`}
                        >
                          {h}h
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => triggerImmersiveSleep(selectedSleepHours)}
                    className="py-2.5 px-5 bg-gradient-to-r from-purple-600 to-indigo-650 hover:from-purple-500 hover:to-indigo-550 text-white font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-97"
                  >
                    <Moon className="h-4 w-4 shrink-0" />
                    <span>Ngủ Say 💤</span>
                  </button>
                </div>
              </div>
              
              {/* Dynamic weather descriptions cards */}
              <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl shadow flex items-start gap-3.5">
                <div className="text-3xl p-2 bg-slate-950 rounded-xl border border-slate-850">
                  {WEATHER_PROFILES[weatherType].icon}
                </div>
                <div>
                  <h4 className="font-sans font-bold text-slate-200">Báo Áp Thấp Hiện Tại: {WEATHER_PROFILES[weatherType].vietnameseName}</h4>
                  <p className="text-xs text-slate-450 font-sans mt-1.5 leading-relaxed">{WEATHER_PROFILES[weatherType].description}</p>
                </div>
              </div>

              {/* Preferences Settings visual customizing block */}
              <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-850">
                  <Settings className="h-4.5 w-4.5 text-teal-400" />
                  <h3 className="font-sans font-black text-sm uppercase text-slate-100 tracking-wider">Tùy Biến Giao Diện Cá Nhân</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Aspect 1: Theme picker */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Lựa Chọn Bộ Lọc Màu:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'classic_slate', text: 'Classic Slate' },
                        { id: 'canopy_emerald', text: 'Canopy' },
                        { id: 'cyber_punk', text: 'Cyber Punk' },
                        { id: 'desert_dust', text: 'Desert Dust' },
                        { id: 'deep_ocean', text: 'Deep Ocean' }
                      ].map(theme => (
                        <button
                          key={theme.id}
                          onClick={() => { sfx.playClick(); setThemeColor(theme.id as any); }}
                          className={`p-2 rounded-lg text-center font-sans text-[10.5px] font-bold cursor-pointer transition-all border ${
                            themeColor === theme.id 
                              ? 'bg-slate-200 border-white text-slate-950' 
                              : 'bg-slate-950 text-slate-400 border-slate-850'
                          }`}
                        >
                          {theme.text}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Aspect 2: Sounds and auto toggle systems */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Cài Đặt Âm Hưởng:</label>
                      <button
                        onClick={() => { setSoundOn(!soundOn); sfx.playClick(); }}
                        className="py-2 px-3.5 bg-slate-950 border border-slate-850 text-slate-300 font-bold text-xs rounded-xl flex items-center justify-between w-full cursor-pointer hover:border-slate-800 transition-colors"
                      >
                        <span>Nhạc hiệu & Sound (Synthesized)</span>
                        {soundOn ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-slate-650" />}
                      </button>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Chế Độ Ban Đêm Bảo Vệ Mắt:</label>
                      <button
                        onClick={() => { setAutoNight(!autoNight); sfx.playClick(); }}
                        className={`py-2 px-3.5 border text-xs font-bold rounded-xl flex items-center justify-between w-full cursor-pointer transition-colors ${
                          autoNight ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-black' : 'bg-slate-955 border-slate-850 text-slate-400'
                        }`}
                      >
                        <span>Ban đêm tự động hóa màu mờ</span>
                        <span>{autoNight ? 'Bật' : 'Tắt'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Aspect 3: Crossplatform syncing cloud raw base64 */}
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-2">Đồng Bộ Khác Thiết Bị (Sync Data):</label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <button
                          onClick={handleExportBackup}
                          className="flex-1 py-1.5 px-3 bg-slate-950 border border-slate-850 text-[10.5px] font-bold text-slate-350 hover:bg-slate-900 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5 text-blue-400" /> Xuất chuỗi Sync
                        </button>
                        <button
                          onClick={() => { sfx.playClick(); document.getElementById('impInput')?.classList.toggle('hidden'); }}
                          className="flex-1 py-1.5 px-3 bg-slate-950 border border-slate-850 text-[10.5px] font-bold text-slate-350 hover:bg-slate-900 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5 text-emerald-400" /> Nhập chuỗi Sync
                        </button>
                      </div>

                      {backupString && (
                        <div className="p-2 bg-slate-950/80 border border-slate-850 rounded text-[9.5px] font-mono break-all text-emerald-350 space-y-1.5">
                          <p className="text-[8px] text-slate-500">Sao chép chuỗi mã hóa này dể gửi vào điện thoại hoặc máy tính bảng:</p>
                          <div className="max-h-16 overflow-y-auto select-all p-1 bg-slate-900 rounded border border-slate-800">{backupString}</div>
                        </div>
                      )}

                      <div id="impInput" className="hidden space-y-2">
                        <input
                          type="text"
                          placeholder="Dán chuỗi mã hóa gốc đã copy vào đây..."
                          value={importString}
                          onChange={(e) => setImportString(e.target.value)}
                          className="w-full p-2 bg-slate-950 border border-slate-850 rounded text-[10px] font-mono outline-none text-slate-200"
                        />
                        <button
                          onClick={handleImportBackup}
                          className="w-full py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded text-[10px] font-black cursor-pointer uppercase"
                        >
                          Xác nhận đồng bộ hóa
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'map' && (
            <MapSandbox 
              stats={character} 
              inventory={inventory} 
              onExploreComplete={handleExploreComplete} 
            />
          )}

          {activeTab === 'base' && (
            <BaseBuilder
              baseGrid={baseGrid}
              inventory={inventory}
              stats={character}
              daysSurvived={daysSurvived}
              onConstructBuilding={handleConstruct}
              onDemolishBuilding={handleDemolish}
              onCampRest={triggerImmersiveSleep}
              onFarmAction={handleFarmAction}
            />
          )}

          {activeTab === 'crafting' && (
            <CraftingStation
              inventory={inventory}
              stats={character}
              onCraftItem={handleCraftItem}
              onUseItem={handleUseConsumable}
            />
          )}

          {activeTab === 'fishing' && (
            <FishingMinigame
              character={character}
              inventory={inventory}
              setInventory={setInventory}
              setCharacter={setCharacter}
              advanceHours={advanceHours}
              rgbEnabled={rgbEnabled}
              setRgbEnabled={setRgbEnabled}
            />
          )}

          {activeTab === 'zombie' && (
            <ZombieNightCombat
              character={character}
              inventory={inventory}
              baseGrid={baseGrid}
              setInventory={setInventory}
              setCharacter={setCharacter}
              advanceHours={advanceHours}
              hourOfDay={hourOfDay}
              daysSurvived={daysSurvived}
              rgbEnabled={rgbEnabled}
            />
          )}

          {activeTab === 'missions' && (
            <SurvivalMissions
              missions={missions}
              character={character}
              daysSurvived={daysSurvived}
              baseGrid={baseGrid}
              onAddMission={handleAddMission}
              onCompleteMission={handleCompleteMission}
              onDeleteMission={handleDeleteMission}
              onUpdateStatus={handleUpdateMissionStatus}
            />
          )}

          {activeTab === 'radio' && (
            <MultiplayerRadio
              inventory={inventory}
              daysSurvived={daysSurvived}
              stats={character}
              onTradeAction={handleTradeAction}
            />
          )}
        </div>
      </div>

      {/* Cinematic Immersive Sleep Portal Overlay */}
      {isSleeping && (
        <div id="immersive-sleep-overlay" className="fixed inset-0 z-55 bg-slate-950/98 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-slate-100 font-sans select-none">
          {!showSleepSummary ? (
            <div className="max-w-md w-full text-center space-y-8 animate-pulse">
              <div className="relative">
                <div className="absolute -inset-4 bg-indigo-500/15 rounded-full blur-xl animate-ping opacity-75"></div>
                <div className="mx-auto h-20 w-20 bg-slate-900 border border-indigo-500/20 rounded-3xl flex items-center justify-center text-indigo-400">
                  <Moon className="h-10 w-10 animate-pulse text-indigo-450" />
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-xl font-sans font-black tracking-widest text-slate-100 uppercase">SURVIVOR ĐANG GIAO HOÀ MẮT...</h2>
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-indigo-400">
                  <span>Trạng thái máy nghỉ ngơi:</span>
                  <span className="font-bold underline text-teal-400">Tiến trình phục hồi ({sleepProgressHours}/{totalSleepHours}h)</span>
                </div>
              </div>

              {/* Progress bar container */}
              <div className="w-full bg-slate-900 h-2.5 rounded-full border border-slate-800/80 overflow-hidden p-0.5 max-w-xs mx-auto">
                <div 
                  className="bg-gradient-to-r from-purple-500 via-indigo-500 to-teal-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(sleepProgressHours / totalSleepHours) * 100}%` }}
                />
              </div>

              {/* Ambient environmental message log */}
              <p className="text-xs text-slate-500 font-sans leading-relaxed tracking-wide italic max-w-xs mx-auto">
                {sleepProgressHours < 3 && "💤 Bạn lịm sâu vào giấc ngủ... Nhịp tim dần giảm xuống mức phục hồi tối ưu."}
                {sleepProgressHours >= 3 && sleepProgressHours < 6 && "⚡ Các sợi cơ nạp lại điện tích năng lượng. Tế bào não đào thải độc độ tố thung lũng."}
                {sleepProgressHours >= 6 && "🌅 Sương sớm xua tan bóng đêm... Cơ thể bạn đã sẵn sàng cho sảnh thực địa mới sảng khoái."}
              </p>
            </div>
          ) : (
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-6 relative">
              <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-teal-500 via-purple-500 to-indigo-500"></div>

              <div className="text-center space-y-1">
                <h3 className="font-sans font-black text-xs tracking-widest text-teal-400 uppercase">MÁY QUÉT SINH HỌC</h3>
                <h2 className="font-sans font-black text-lg text-slate-200 uppercase leading-none">BÁO CÁO PHỤC HỒI THỰC ĐỊA</h2>
                <p className="text-[10px] text-slate-500 font-sans">Chuỗi kết quả sau {totalSleepHours} giờ ngủ sâu</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-3.5">
                {sleepInitialStats && (
                  <div className="space-y-3">
                    {[
                      { 
                        name: 'Nene Sức Thể Lượng (Energy)', 
                        before: sleepInitialStats.energy, 
                        after: character.energy,
                        color: 'text-amber-400',
                        inc: true 
                      },
                      { 
                        name: 'Khỏe Khắn Tâm Trí (Sanity)', 
                        before: sleepInitialStats.sanity, 
                        after: character.sanity,
                        color: 'text-purple-400',
                        inc: true 
                      },
                      { 
                        name: 'Độ No Dinh Dưỡng (Hunger)', 
                        before: sleepInitialStats.hunger, 
                        after: character.hunger,
                        color: 'text-orange-400',
                        inc: false 
                      },
                      { 
                        name: 'Nước Trong Thân Thể (Hydration)', 
                        before: sleepInitialStats.hydration, 
                        after: character.hydration,
                        color: 'text-teal-400',
                        inc: false 
                      }
                    ].map(stat => {
                      const delta = Math.round(stat.after - stat.before);
                      return (
                        <div key={stat.name} className="flex items-center justify-between text-xs border-b border-slate-900/60 pb-2 last:border-b-0 last:pb-0">
                          <span className={`text-[10px] font-bold ${stat.color} tracking-wider uppercase`}>{stat.name}</span>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-slate-500">{stat.before.toFixed(0)}</span>
                            <span className="text-slate-400">➔</span>
                            <span className="text-slate-100 font-black">{stat.after.toFixed(0)}</span>
                            <span className={`text-[10px] font-black italic ${delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              ({delta >= 0 ? `+${delta}` : delta})
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <p className="text-center text-[11px] text-slate-400 font-sans leading-relaxed">
                Năng lượng sinh học cơ bắp của bạn đã tràn trề đầy ắp! Sẵn sàng thu nhặt khoáng sản thung lũng dốc thẳm, rèn đồ và sinh tồn trước bão hiểm hoạ.
              </p>

              <button
                type="button"
                onClick={() => {
                  sfx.playLevelUp();
                  setIsSleeping(false);
                  setShowSleepSummary(false);
                }}
                className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-555 hover:opacity-95 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-97"
              >
                <span>Thức dậy bừng tỉnh thực địa 🌅</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
