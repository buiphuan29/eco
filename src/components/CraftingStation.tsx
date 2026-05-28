import React, { useState } from 'react';
import { ItemId, GameItem, CraftingRecipe, CharacterStats } from '../types/survival';
import { GAME_ITEMS, CRAFTING_REGISTRY } from '../data/recipes';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Backpack, 
  Hammer, 
  Heart, 
  Sparkles, 
  Cpu, 
  Wrench, 
  Utensils, 
  BookOpen, 
  Settings, 
  ShieldAlert,
  SlidersHorizontal
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface CraftingStationProps {
  inventory: { itemId: ItemId; quantity: number }[];
  stats: CharacterStats;
  onCraftItem: (recipe: CraftingRecipe) => void;
  onUseItem: (itemId: ItemId) => void;
}

export const CraftingStation: React.FC<CraftingStationProps> = ({
  inventory,
  stats,
  onCraftItem,
  onUseItem
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'resource' | 'food' | 'medical' | 'tool' | 'electronics'>('all');
  const [isCrafting, setIsCrafting] = useState<boolean>(false);
  const [craftProgress, setCraftProgress] = useState<number>(0);
  const [selectedRecipe, setSelectedRecipe] = useState<CraftingRecipe | null>(CRAFTING_REGISTRY[0]);

  // Map ItemId to visual icons helper
  const getItemIcon = (id: ItemId) => {
    switch (id) {
      case 'wood': return '🌲';
      case 'stone': return '🪨';
      case 'iron_ore': return '🧲';
      case 'scrap_metal': return '🔩';
      case 'berry': return '🍒';
      case 'medicinal_herb': return '🌿';
      case 'dirty_water': return '🧪';
      case 'clean_water': return '💧';
      case 'copper_wire': return '🧵';
      case 'electronic_circuit': return '🖲️';
      case 'titanium_alloy': return '🛡️';
      case 'canned_food': return '🥫';
      case 'cooked_meal': return '🍲';
      case 'cloth': return '🕸️';
      case 'axe': return '🪓';
      case 'pickaxe': return '⛏️';
      case 'cooking_pot': return '🍳';
      case 'filter_element': return '🏺';
      case 'generator_part': return '⚙️';
      case 'solar_cell': return '☀️';
      case 'bandage': return '🩹';
      case 'survival_guide': return '📕';
      default: return '📦';
    }
  };

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-slate-400 bg-slate-500/10 border-slate-500/10';
      case 'uncommon': return 'text-emerald-450 bg-emerald-550/10 border-emerald-550/10';
      case 'rare': return 'text-blue-400 bg-blue-500/10 border-blue-500/10';
      case 'epic': return 'text-purple-400 bg-purple-500/10 border-purple-500/10';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/10';
    }
  };

  const canAffordRecipe = (recipe: CraftingRecipe) => {
    // Skills reduce crafting cost (Crafting level reduces cost of recipes slightly)
    const costReductionFactor = Math.max(0.7, 1 - (stats.skills.crafting * 0.05));
    
    return recipe.cost.every(req => {
      const currentInv = inventory.find(i => i.itemId === req.itemId)?.quantity || 0;
      const modifiedCost = Math.max(1, Math.round(req.quantity * costReductionFactor));
      return currentInv >= modifiedCost;
    });
  };

  const hasSkillForRecipe = (recipe: CraftingRecipe) => {
    if (!recipe.requiredSkill) return true;
    const requiredSkillType = recipe.requiredSkill.name;
    const playerSkillLevel = stats.skills[requiredSkillType];
    return playerSkillLevel >= recipe.requiredSkill.level;
  };

  const handleCraft = (recipe: CraftingRecipe) => {
    if (isCrafting || !canAffordRecipe(recipe) || !hasSkillForRecipe(recipe)) return;

    sfx.playClick();
    setIsCrafting(true);
    setCraftProgress(0);

    // Skills reduce crafting visual time
    const craftTimeModifier = Math.max(0.4, 1 - (stats.skills.crafting * 0.1));
    const totalTimeMs = recipe.craftTimeSeconds * 1000 * craftTimeModifier;
    const incrementIntervalMs = 50;
    const progressStep = (incrementIntervalMs / totalTimeMs) * 100;

    const interval = setInterval(() => {
      setCraftProgress(prev => {
        if (prev % 25 === 0) {
          sfx.playCrafting();
        }
        if (prev >= 100) {
          clearInterval(interval);
          finishCraft(recipe);
          return 100;
        }
        return prev + progressStep;
      });
    }, incrementIntervalMs);
  };

  const finishCraft = (recipe: CraftingRecipe) => {
    sfx.playLevelUp();
    onCraftItem(recipe);
    setIsCrafting(false);
  };

  const getVietnameseRecipeResultName = (id: ItemId) => {
    const item = GAME_ITEMS.find(i => i.id === id);
    return item ? item.vietnameseName : 'Sản Phẩm';
  };

  const filteredRecipes = CRAFTING_REGISTRY.filter(recipe => {
    const item = GAME_ITEMS.find(i => i.id === recipe.resultItemId);
    if (!item) return false;
    if (activeCategory === 'all') return true;
    return item.category === activeCategory;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Visual Backpack inventory on left */}
      <div className="xl:col-span-4 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <Backpack className="h-5 w-5 text-emerald-400" />
            <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Túi Đồ Hành Lý (Inventory)</h3>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-h-[28rem] overflow-y-auto pr-1">
            {inventory.map(item => {
              const meta = GAME_ITEMS.find(i => i.id === item.itemId);
              if (!meta || item.quantity <= 0) return null;
              const hasUseUtility = meta.category === 'food' || meta.category === 'medical';

              return (
                <div 
                  key={item.itemId} 
                  className="p-2.5 bg-slate-950 rounded-xl border border-slate-850 hover:border-slate-800 flex flex-col items-center justify-between group transition-all"
                >
                  <span className="text-2xl mb-1">{getItemIcon(item.itemId)}</span>
                  <span className="text-[10px] font-sans font-bold text-slate-300 text-center truncate w-full">{meta.vietnameseName}</span>
                  <span className="text-xs font-mono font-black text-emerald-400 mt-1 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/10">x{item.quantity}</span>
                  
                  {hasUseUtility && (
                    <button
                      onClick={() => { sfx.playClick(); onUseItem(item.itemId); }}
                      className="mt-2 w-full py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[9px] rounded uppercase cursor-pointer transition-colors shadow-inner"
                    >
                      Dùng / Ăn
                    </button>
                  )}
                </div>
              );
            })}
            
            {inventory.every(item => item.quantity <= 0) && (
              <div className="col-span-3 py-16 flex flex-col items-center justify-center text-slate-550 text-center gap-2">
                <Backpack className="h-8 w-8 text-slate-705" />
                <p className="text-xs italic">Balo trống rỗng! Hãy mang cuốc rìu rảo quanh bản đồ khai khẩn cỏ sỏi để tích đồ.</p>
              </div>
            )}
          </div>
        </div>

        {/* Level stats disclaimer */}
        <div className="mt-4 p-3 bg-slate-950/40 rounded-xl border border-slate-850 text-[10.5px] text-slate-400 italic">
          💡 Nhấp chọn &quot;Dùng / Ăn&quot; trên các ô quả mọng, nước lọc, cơm nóng hoặc băng gạc để hồi sinh lực trực tri trên cột sức khỏe nhân vật.
        </div>
      </div>

      {/* Crafting recipes workspace on middle-right */}
      <div className="xl:col-span-8 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          {/* Categories Tab Navigation */}
          <div className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-slate-800/80">
            {(['all', 'resource', 'food', 'medical', 'tool', 'electronics'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => { sfx.playClick(); setActiveCategory(cat); }}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold font-sans cursor-pointer transition-all uppercase ${
                  activeCategory === cat 
                    ? 'bg-emerald-500 text-slate-950 shadow' 
                    : 'bg-slate-950 text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                {cat === 'all' ? 'Tất cả' : cat === 'resource' ? 'Tài nguyên' : cat === 'food' ? 'Lương thực' : cat === 'medical' ? 'Y tế' : cat === 'tool' ? 'Công cụ' : 'Thiết bị'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[22rem] overflow-y-auto pr-1">
            {filteredRecipes.map((recipe, idx) => {
              const itemMeta = GAME_ITEMS.find(i => i.id === recipe.resultItemId);
              if (!itemMeta) return null;
              const affordable = canAffordRecipe(recipe);
              const hasSkill = hasSkillForRecipe(recipe);
              const isSelected = selectedRecipe?.resultItemId === recipe.resultItemId;

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedRecipe(recipe)}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-slate-950 border-emerald-400 shadow-md transform scale-[1.01]' 
                      : 'bg-slate-950/40 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-3xl p-1 bg-slate-900 rounded-lg border border-slate-800">{getItemIcon(recipe.resultItemId)}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 justify-between">
                        <h4 className="text-xs font-bold text-slate-200 truncate">{itemMeta.vietnameseName}</h4>
                        <span className={`text-[8.5px] font-bold px-1.5 py-px rounded-full border ${getRarityBadgeColor(itemMeta.rarity)}`}>
                          x{recipe.resultQuantity}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{itemMeta.description}</p>
                    </div>
                  </div>

                  {recipe.requiredSkill && (
                    <div className="mt-2 text-[9px] font-bold font-mono text-amber-500 bg-amber-500/5 px-2 py-0.5 rounded-md border border-amber-500/10 flex items-center gap-1">
                      <ShieldAlert className="h-3 w-3" /> Yêu cầu kỹ năng: {recipe.requiredSkill.name.toUpperCase()} Cấp {recipe.requiredSkill.level}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Recipe crafting processing bench */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          {selectedRecipe ? (
            <>
              {/* Requirements & Action logs */}
              <div className="flex-1 w-full">
                <div className="text-[10.5px] uppercase font-bold text-slate-400 mb-2">Thành phần đúc luyện cần có:</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRecipe.cost.map(req => {
                    const currentInv = inventory.find(i => i.itemId === req.itemId)?.quantity || 0;
                    // Crafting skill index reduces material cost slightly
                    const costReductionIdx = Math.max(0.7, 1 - (stats.skills.crafting * 0.05));
                    const requiredQty = Math.max(1, Math.round(req.quantity * costReductionIdx));
                    const satisfied = currentInv >= requiredQty;

                    return (
                      <span 
                        key={req.itemId} 
                        className={`text-[9.5px] font-mono px-2 py-1 rounded-lg border ${
                          satisfied 
                            ? 'text-slate-300 bg-slate-950 border-slate-800' 
                            : 'text-rose-405 bg-rose-500/5 border-rose-500/10'
                        }`}
                      >
                        {getVietnameseRecipeResultName(req.itemId)}: {currentInv}/{requiredQty}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="w-full md:w-auto">
                {isCrafting ? (
                  <div className="w-60 p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                    <div className="flex justify-between text-[11px] font-bold mb-1 text-slate-300 animate-pulse">
                      <span>Đang nung chảy nặn...</span>
                      <span className="font-mono text-emerald-400">{Math.round(craftProgress)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${craftProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleCraft(selectedRecipe)}
                    className={`w-full md:w-56 py-3 px-4 rounded-xl text-xs font-black tracking-wide uppercase transition-all shadow-inner hover:shadow-lg cursor-pointer ${
                      canAffordRecipe(selectedRecipe) && hasSkillForRecipe(selectedRecipe)
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' 
                        : 'bg-slate-950 text-slate-500 cursor-not-allowed border border-slate-800'
                    }`}
                    disabled={!canAffordRecipe(selectedRecipe) || !hasSkillForRecipe(selectedRecipe)}
                  >
                    {!hasSkillForRecipe(selectedRecipe) 
                      ? 'Thiếu cấp kỹ năng đúc' 
                      : !canAffordRecipe(selectedRecipe) 
                        ? 'Thiếu nguyên liệu dúc' 
                        : `Chế tạo [x${selectedRecipe.resultQuantity}]`}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="text-slate-505 text-xs italic">Vui lòng nhấp chọn một ô công thức đúc đồ phía trên.</div>
          )}
        </div>
      </div>
    </div>
  );
};
