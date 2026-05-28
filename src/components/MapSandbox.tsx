import React, { useState, useEffect, useRef } from 'react';
import { MapNode, OPEN_WORLD_MAP } from '../data/biomes';
import { CharacterStats, ItemId } from '../types/survival';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  MapPin, 
  FlameKindling, 
  Skull, 
  Sword, 
  AlertTriangle, 
  FileText, 
  UserSquare, 
  Trophy, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface MapSandboxProps {
  stats: CharacterStats;
  inventory: { itemId: ItemId; quantity: number }[];
  onExploreComplete: (node: MapNode, gathered: { itemId: ItemId; quantity: number }[], expGained: number, statsCost: { hunger: number; hydration: number; energy: number }) => void;
}

export const MapSandbox: React.FC<MapSandboxProps> = ({ stats, inventory, onExploreComplete }) => {
  const [selectedNode, setSelectedNode] = useState<MapNode | null>(OPEN_WORLD_MAP[0]);
  const [isExploring, setIsExploring] = useState<boolean>(false);
  const [exploreProgress, setExploreProgress] = useState<number>(0);
  const [revealedLoot, setRevealedLoot] = useState<{ itemId: ItemId; quantity: number; vietnameseName: string }[] | null>(null);

  const intervalRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Tools in inventory to boost gathers
  const hasAxe = inventory.some(i => i.itemId === 'axe' && i.quantity > 0);
  const hasPickaxe = inventory.some(i => i.itemId === 'pickaxe' && i.quantity > 0);

  const selectNode = (node: MapNode) => {
    if (isExploring) return;
    sfx.playClick();
    setSelectedNode(node);
    setRevealedLoot(null);
  };

  const handleExplore = () => {
    if (!selectedNode || isExploring) return;

    // Check cost requirements
    if (stats.energy < selectedNode.energyCost) {
      sfx.playAlert();
      alert('Không đủ thể lực để hành trình thám hiểm điểm này! Hãy ngủ nghỉ hoặc ăn quả dại dể hồi phục sức vóc.');
      return;
    }

    sfx.playClick();
    setIsExploring(true);
    setExploreProgress(0);
    setRevealedLoot(null);

    // Dynamic stat depletion costs
    const baseHungerCost = 8 + (selectedNode.energyCost * 0.3);
    const baseHydrationCost = 10 + (selectedNode.energyCost * 0.4);
    // Survival skill reduces cost
    const skillMultiplier = 1 - (stats.skills.survival * 0.08);
    const cost = {
      hunger: baseHungerCost * skillMultiplier,
      hydration: baseHydrationCost * skillMultiplier,
      energy: selectedNode.energyCost
    };

    // Synthesize cyclic gather sfx
    let currentProgress = 0;
    intervalRef.current = setInterval(() => {
      currentProgress += 5;
      if (currentProgress % 20 === 0) {
        sfx.playGather();
      }
      if (currentProgress >= 100) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setExploreProgress(100);
        finishExploration(cost);
      } else {
        setExploreProgress(currentProgress);
      }
    }, 120);
  };

  const finishExploration = (cost: { hunger: number; hydration: number; energy: number }) => {
    if (!selectedNode) return;

    const gathered: { itemId: ItemId; quantity: number; vietnameseName: string }[] = [];
    
    // Evaluate loot logic with probability checks
    selectedNode.possibleLoot.forEach(loot => {
      const chanceRoll = Math.random();
      // Level boosts looting odds
      const levelBonus = stats.level * 0.02;
      const finalChance = loot.chance + levelBonus;

      if (chanceRoll <= finalChance) {
        let rolledQty = Math.floor(Math.random() * loot.maxQty) + 1;
        
        // Tool multipliers
        if (loot.itemId === 'wood' && hasAxe) {
          rolledQty *= 3;
        }
        if (loot.itemId === 'stone' && hasPickaxe) {
          rolledQty *= 3;
        }
        if (loot.itemId === 'iron_ore' && hasPickaxe) {
          rolledQty *= 2;
        }

        // Gathering skill multiplier
        const skillBonus = Math.floor(rolledQty * (stats.skills.gathering * 0.15));
        const finalQty = rolledQty + skillBonus;

        gathered.push({
          itemId: loot.itemId as ItemId,
          quantity: finalQty,
          vietnameseName: loot.name
        });
      }
    });

    // Experience award formulas
    const baseExp = selectedNode.energyCost * 2;
    let multiplier = 1;
    if (selectedNode.threatLevel === 'medium') multiplier = 1.3;
    if (selectedNode.threatLevel === 'high') multiplier = 1.8;
    if (selectedNode.threatLevel === 'deadly') multiplier = 2.5;
    const finalExp = Math.floor(baseExp * multiplier);

    setRevealedLoot(gathered);
    setIsExploring(false);
    sfx.playLevelUp();

    // Call state update on core coordinator
    onExploreComplete(
      selectedNode, 
      gathered.map(g => ({ itemId: g.itemId, quantity: g.quantity })), 
      finalExp, 
      cost
    );
  };

  const getThreatColor = (lvl: string) => {
    switch (lvl) {
      case 'low': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'deadly': return 'text-red-400 bg-red-500/10 border-red-500/20 animate-pulse';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Visual map nodes layout */}
      <div className="xl:col-span-8 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-emerald-400" />
              <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Bản Đồ Thung Lũng Sinh Tồn</h3>
            </div>
            <div className="text-xs text-slate-400 font-mono">Click 1 điểm tròn địa hình để xem tài nguyên khai thác</div>
          </div>

          {/* Interactive World Map grid canvas */}
          <div className="relative aspect-[16/9] w-full bg-slate-950/90 rounded-xl border border-slate-800 overflow-hidden bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] flex items-center justify-center p-4">
            {/* Topographic contours or accents */}
            <div className="absolute top-[20%] left-[10%] w-32 h-32 rounded-full border border-slate-800/20 pointer-events-none" />
            <div className="absolute bottom-[30%] right-[15%] w-48 h-48 rounded-full border border-slate-800/20 pointer-events-none" />

            {/* Render nodes positioned based on coordinates scale */}
            {OPEN_WORLD_MAP.map(node => {
              const isActive = selectedNode?.id === node.id;
              // Map x/y coordinate inputs (1-5 range) cleanly into grid layout math percentage
              const leftPercent = 10 + (node.x - 1) * 20;
              const topPercent = 10 + (node.y - 1) * 16;
              
              return (
                <motion.button
                  key={node.id}
                  onClick={() => selectNode(node)}
                  className="absolute z-10 p-0 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                  whileHover={{ scale: 1.15 }}
                >
                  {/* Visual Node Ring */}
                  <div className="relative flex items-center justify-center">
                    {isActive && (
                      <motion.div 
                        layoutId="activeMapPin"
                        className="absolute h-11 w-11 rounded-full border-2 border-emerald-400 bg-emerald-400/20 animate-ping duration-1000"
                      />
                    )}
                    <div 
                      className={`h-7 w-7 rounded-full flex items-center justify-center border-2 shadow-lg transition-all ${
                        isActive 
                          ? 'bg-slate-100 scale-110 border-white' 
                          : 'border-slate-800 group-hover:border-slate-300'
                      }`}
                      style={{ backgroundColor: isActive ? undefined : node.colorHex }}
                    >
                      {node.id === 'camp_center' ? (
                        <span className="text-[10px] font-bold">HQ</span>
                      ) : (
                        <MapPin className={`h-3 w-3 ${isActive ? 'text-emerald-900 fill-emerald-900' : 'text-white'}`} />
                      )}
                    </div>
                    {/* Node Text tag underneath */}
                    <span className="absolute top-8 whitespace-nowrap text-[9px] font-bold tracking-tight bg-slate-900/90 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded-md opacity-70 group-hover:opacity-100 transition-opacity">
                      {node.vietnameseName.split(' ')[0]} ...
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Equiped gears notification bar */}
        <div className="mt-4 flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Khí cụ đào bới trong túi:</span>
            <span className={`px-2 py-0.5 rounded-md border font-semibold ${hasAxe ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 'text-slate-500 border-slate-800 bg-slate-950'}`}>
              Rìu chặt (+300% Gỗ)
            </span>
            <span className={`px-2 py-0.5 rounded-md border font-semibold ${hasPickaxe ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 'text-slate-500 border-slate-800 bg-slate-950'}`}>
              Cuốc mỏ (+300% Đá)
            </span>
          </div>
          <span className="font-mono text-emerald-300/80 font-bold">Cử thợ đi hành trình sẽ tự kích hoạt hiệu năng</span>
        </div>
      </div>

      {/* Exploration details and processing panel */}
      <div className="xl:col-span-4 flex flex-col justify-between p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl">
        <AnimatePresence mode="wait">
          {selectedNode ? (
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-full justify-between gap-5"
            >
              <div>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border mb-2 ${getThreatColor(selectedNode.threatLevel)}`}>
                  Nhiễm độc: {selectedNode.threatLevel === 'low' ? 'An toàn' : selectedNode.threatLevel === 'medium' ? 'Trung bình' : selectedNode.threatLevel === 'high' ? 'Khá cao' : 'Khắc nghiệt'}
                </span>
                <h4 className="font-sans font-extrabold text-xl text-slate-100">{selectedNode.vietnameseName}</h4>
                <p className="text-xs text-slate-400 font-sans mt-2 leading-relaxed">{selectedNode.description}</p>

                {/* Energy Cost stats */}
                <div className="grid grid-cols-2 gap-3.5 my-4">
                  <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="text-[10.5px] text-slate-500 uppercase font-bold">Tiêu Hao Thể Lực</div>
                    <div className="text-base font-black text-slate-200 mt-1 font-mono">-{selectedNode.energyCost} Năng lượng</div>
                  </div>
                  <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="text-[10.5px] text-slate-500 uppercase font-bold">Thám độ rủi ro</div>
                    <div className="text-base font-black text-rose-300 mt-1">{selectedNode.threatLevel.toUpperCase()}</div>
                  </div>
                </div>

                {/* Scavengeable Loot resources list */}
                {selectedNode.possibleLoot.length > 0 && (
                  <div>
                    <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2">Tài nguyên hiện có:</h5>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {selectedNode.possibleLoot.map((loot, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs p-1.5 px-2 bg-slate-950/50 rounded-lg border border-slate-800/50 text-slate-300">
                          <span className="font-medium text-slate-300">{loot.name}</span>
                          <span className="font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-px rounded text-[10.3px]">{(loot.chance * 100).toFixed(0)}% ra hạt</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action progress block */}
              <div>
                {isExploring ? (
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                    <div className="flex justify-between text-xs font-semibold mb-1 text-slate-300 animate-pulse">
                      <span>Đang hành trình khai mở...</span>
                      <span className="font-mono text-emerald-400">{exploreProgress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${exploreProgress}%` }} />
                    </div>
                  </div>
                ) : (
                  <div>
                    {selectedNode.id === 'camp_center' ? (
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-xs italic text-center">
                        Đây là khu an toàn của bạn. Hãy sử dụng các ô Bản Đồ khác bên sườn trái để ra đồng đốn củi khai đá!
                      </div>
                    ) : (
                      <button
                        onClick={handleExplore}
                        className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black tracking-wide text-sm rounded-xl uppercase transition-all shadow-inner hover:shadow-lg cursor-pointer transform hover:-translate-y-px active:translate-y-px"
                      >
                        Thám hiểm vùng này
                      </button>
                    )}
                  </div>
                )}

                {/* Final Scavenge Loot Summary screen */}
                {revealedLoot && revealedLoot.length > 0 && (
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs"
                  >
                    <div className="font-bold flex items-center gap-1 text-emerald-300 mb-2">
                      <Sparkles className="h-4 w-4 text-emerald-400 animate-spin-slow" /> Hái lượm thành quả:
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {revealedLoot.map((g, idx) => (
                        <div key={idx} className="bg-slate-900/60 p-1.5 rounded border border-emerald-500/10 text-slate-200">
                          {g.vietnameseName}: <strong className="text-emerald-400">+{g.quantity}</strong>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
                {revealedLoot && revealedLoot.length === 0 && (
                  <motion.div 
                    className="mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 italic text-center"
                  >
                    Rủi ro quá cao! Lượt thăm dò này sỏi cát lấp lánh nhưng không khai mỏ được thêm gì. Hãy rèn dụng cụ mới!
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
              Hãy bấm vào bất kỳ ô địa hình nào trên bản đồ để lên lịch trình khai khẩn đất đai cát.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
