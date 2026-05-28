import React, { useState } from 'react';
import { GridCell, BaseBuilding, BuildingId, ItemId, CharacterStats } from '../types/survival';
import { BUILDING_BLUEPRINTS } from '../data/recipes';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Flame, 
  Sprout, 
  Sun, 
  Home, 
  Hammer, 
  Trash2, 
  Tent, 
  Moon, 
  Coffee, 
  Droplet,
  CheckCircle,
  Wind,
  Plus
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface BaseBuilderProps {
  baseGrid: GridCell[];
  inventory: { itemId: ItemId; quantity: number }[];
  stats: CharacterStats;
  daysSurvived: number;
  onConstructBuilding: (cellX: number, cellY: number, buildingId: BuildingId) => void;
  onDemolishBuilding: (cellX: number, cellY: number) => void;
  onCampRest: (hoursToRest: number) => void;
  onFarmAction: (cellX: number, cellY: number, actionType: 'plant_berry' | 'plant_herb' | 'harvest') => void;
}

export const BaseBuilder: React.FC<BaseBuilderProps> = ({
  baseGrid,
  inventory,
  stats,
  daysSurvived,
  onConstructBuilding,
  onDemolishBuilding,
  onCampRest,
  onFarmAction
}) => {
  const [selectedCell, setSelectedCell] = useState<GridCell | null>(null);
  const [isSleepModalOpen, setIsSleepModalOpen] = useState<boolean>(false);
  const [isBuildModalOpen, setIsBuildModalOpen] = useState<boolean>(false);
  const [sleepHours, setSleepHours] = useState<number>(6);

  // Helper dictionary mapping building components to Lucide icons
  const getBuildingIcon = (id: BuildingId) => {
    switch (id) {
      case 'tent': return <Tent className="h-6 w-6 text-orange-400" />;
      case 'wooden_cabin': return <Home className="h-6 w-6 text-amber-500" />;
      case 'campfire': return <Flame className="h-6 w-6 text-red-500 animate-pulse" />;
      case 'water_collector': return <Droplet className="h-6 w-6 text-sky-400" />;
      case 'hydroponic_farm': return <Sprout className="h-6 w-6 text-emerald-400" />;
      case 'solar_generator': return <Sun className="h-6 w-6 text-yellow-400" />;
      case 'spike_trap': return <Wind className="h-6 w-6 text-slate-400" />;
      case 'radio_tower': return <Building2 className="h-6 w-6 text-teal-400" />;
      case 'crafting_bench': return <Hammer className="h-6 w-6 text-blue-400" />;
      default: return <Building2 className="h-6 w-6 text-slate-400" />;
    }
  };

  const getCellLabel = (id: BuildingId) => {
    const b = BUILDING_BLUEPRINTS.find(bp => bp.id === id);
    return b ? b.vietnameseName : 'Công trình';
  };

  const selectCell = (cell: GridCell) => {
    sfx.playClick();
    setSelectedCell(cell);
  };

  // Check if player has required resources to assemble building
  const canAffordBuilding = (cost: { itemId: ItemId; quantity: number }[]) => {
    return cost.every(req => {
      const invItem = inventory.find(i => i.itemId === req.itemId);
      return invItem && invItem.quantity >= req.quantity;
    });
  };

  const handleBuild = (blueprint: BaseBuilding) => {
    if (!selectedCell) return;
    
    if (!canAffordBuilding(blueprint.cost)) {
      sfx.playAlert();
      alert('Không đủ vật phẩm chế tạo lắp ghép trạm này! Hãy gom góp quặng gỗ quý ở thám hiểm.');
      return;
    }

    sfx.playCrafting();
    onConstructBuilding(selectedCell.x, selectedCell.y, blueprint.id);
    setIsBuildModalOpen(false);
    
    // Auto-update cell state
    const updatedCell = baseGrid.find(c => c.x === selectedCell.x && c.y === selectedCell.y);
    if (updatedCell) {
      setSelectedCell(updatedCell);
    }
  };

  const handleDemolish = () => {
    if (!selectedCell || !selectedCell.building) return;
    if (confirm('Bạn có chắc chắn muốn giải phóng ô đất này? Bạn sẽ KHÔNG được hoàn sỏi của xây dựng cũ!')) {
      sfx.playAlert();
      onDemolishBuilding(selectedCell.x, selectedCell.y);
      setSelectedCell({ ...selectedCell, building: null });
    }
  };

  const handleRest = () => {
    setIsSleepModalOpen(false);
    sfx.playSleep();
    
    // Trigger the parent immersive sleep overlay
    onCampRest(sleepHours);
  };

  // Crop controls inside Hydroponic beds
  const handleFarm = (choice: 'plant_berry' | 'plant_herb' | 'harvest') => {
    if (!selectedCell) return;
    sfx.playGather();
    onFarmAction(selectedCell.x, selectedCell.y, choice);
    
    const updatedCell = baseGrid.find(c => c.x === selectedCell.x && c.y === selectedCell.y);
    if (updatedCell) {
      setSelectedCell(updatedCell);
    }
  };

  // Count available structures in campsite
  const cabinOrTentExists = baseGrid.some(c => c.building && (c.building.id === 'tent' || c.building.id === 'wooden_cabin'));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* 6x6 camp site area visual board on left */}
      <div className="xl:col-span-7 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-400" />
              <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Quy Hoạch Trại Đất Của Bạn (6x6)</h3>
            </div>
            <div className="flex items-center gap-2">
              {cabinOrTentExists ? (
                <button
                  onClick={() => { sfx.playClick(); setIsSleepModalOpen(true); }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold font-sans flex items-center gap-1 cursor-pointer transition-shadow shadow-md"
                >
                  <Moon className="h-3.5 w-3.5" /> Đi Ngủ Hồi Năng Lượng
                </button>
              ) : (
                <span className="text-[10px] text-slate-400 font-medium bg-slate-950 px-2 py-1 rounded border border-slate-800">
                  ⚠️ Cần xây Nhà hoặc Lều trống để ngủ gấp
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2.5 p-3.5 bg-slate-950 rounded-2xl border border-slate-800/80 aspect-square max-w-lg mx-auto">
            {baseGrid.map((cell, idx) => {
              const isSelected = selectedCell?.x === cell.x && selectedCell?.y === cell.y;
              return (
                <motion.button
                  key={idx}
                  onClick={() => selectCell(cell)}
                  className={`relative flex flex-col items-center justify-center rounded-xl font-sans cursor-pointer transition-all border outline-none overflow-hidden ${
                    cell.building 
                      ? isSelected 
                        ? 'bg-slate-800 border-white ring-2 ring-emerald-400' 
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-600'
                      : isSelected 
                        ? 'bg-emerald-500/10 border-emerald-400 ring-1 ring-emerald-500' 
                        : 'bg-slate-950/80 border-dashed border-slate-800 hover:border-slate-700/80'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {cell.building ? (
                    <div className="flex flex-col items-center">
                      {getBuildingIcon(cell.building.id)}
                      {cell.building.farmGrowthProgress !== undefined && (
                        <div className="absolute bottom-1 w-[80%] h-1.5 bg-slate-950 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500" 
                            style={{ width: `${cell.building.farmGrowthProgress}%` }} 
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <Plus className="h-5 w-5 text-slate-700 hover:text-slate-500 transition-colors" />
                  )}
                  {/* Subtle coordinates markers overlay */}
                  <span className="absolute top-1 left-1.5 text-[7px] text-slate-500 font-mono">
                    {cell.x},{cell.y}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Quick status bottom guide */}
        <div className="mt-4 p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>💤 Giấc ngủ tiêu giảm đói khát nhưng sạc 100% Thể Lực và Sanity.</span>
          <span className="font-mono text-amber-500/80">Khu vườn hydroponic cần trồng rồi ngủ để chín quả dâu</span>
        </div>
      </div>

      {/* Building operations panel on right */}
      <div className="xl:col-span-5 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {selectedCell ? (
            <motion.div
              key={`${selectedCell.x}-${selectedCell.y}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="flex flex-col h-full justify-between gap-5 text-slate-200"
            >
              {selectedCell.building ? (
                // Selected cell containing a building details
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      {getBuildingIcon(selectedCell.building.id)}
                      <div>
                        <h4 className="font-sans font-extrabold text-base text-slate-100">
                          {getCellLabel(selectedCell.building.id)}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono">Ô Quy Đất: ({selectedCell.x}, {selectedCell.y}) | Ngày xây: Thứ {selectedCell.building.createdAtDay}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleDemolish}
                      className="p-2 bg-slate-950 hover:bg-rose-500/10 text-rose-400 rounded-lg hover:text-rose-300 border border-slate-800 hover:border-rose-500/30 transition-all cursor-pointer"
                      title="Thu hồi dỡ trạm"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Core health stats of building */}
                  <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/80">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Kết Cấu Sức Bền Trạm Sợi</span>
                      <span className="font-mono text-slate-300 font-bold">{selectedCell.building.health} / {selectedCell.building.maxHealth} HP</span>
                    </div>
                    <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500" 
                        style={{ width: `${(selectedCell.building.health / selectedCell.building.maxHealth) * 100}%` }} 
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 font-sans mt-2 italic">*Thời tiết bão tuyết hoặc acid mây rào sầu rỉ có thể làm tróc sơn mòn mòn trạm.</p>
                  </div>

                  {/* Hydroponic bed interaction options */}
                  {selectedCell.building.id === 'hydroponic_farm' && (
                    <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10 space-y-3">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-400">
                        <Sprout className="h-4 w-4" /> Vườn Ươm Thủy Canh Thông Minh
                      </div>
                      
                      {selectedCell.building.farmPlantedItemId ? (
                        <div className="space-y-3">
                          <div className="text-xs text-slate-300 flex justify-between">
                            <span>Mầm Giống: <strong className="text-slate-100 font-semibold">{selectedCell.building.farmPlantedItemId === 'berry' ? 'Quả Mọng Dại' : 'Thảo Dược Chữa Lành'}</strong></span>
                            <span className="font-mono text-emerald-400 font-semibold">Tăng trọc: {selectedCell.building.farmGrowthProgress}%</span>
                          </div>
                          
                          {selectedCell.building.farmGrowthProgress && selectedCell.building.farmGrowthProgress >= 100 ? (
                            <button
                              onClick={() => handleFarm('harvest')}
                              className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black tracking-wide text-xs uppercase rounded-lg cursor-pointer transition-all"
                            >
                              Thu hoạch nông sản quả ngọt!
                            </button>
                          ) : (
                            <div className="p-2 bg-slate-950 text-[11px] rounded text-slate-500 italic text-center">
                              Cây non đang tắm ẩm sương. Hãy đi thám lượm hoặc ngủ 1 giấc để ngày mới đón lấy trái ngọt!
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="text-[11.5px] text-slate-400">Chọn hạt giống hoặc thảo dại thô từ kho để ươm trồng:</div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                const carry = inventory.find(i => i.itemId === 'berry');
                                if (carry && carry.quantity >= 1) {
                                  handleFarm('plant_berry');
                                } else {
                                  alert('Không đủ Quả mọng dại để gieo hạt!');
                                }
                              }}
                              className="p-2 bg-slate-950 hover:bg-slate-800 text-[11px] font-bold text-slate-300 rounded-lg border border-slate-800 text-center cursor-pointer transition-colors"
                            >
                              Gieo Quả Mọng (Cọc 1)
                            </button>
                            <button
                              onClick={() => {
                                const carry = inventory.find(i => i.itemId === 'medicinal_herb');
                                if (carry && carry.quantity >= 1) {
                                  handleFarm('plant_herb');
                                } else {
                                  alert('Không đủ Thảo Dược thô để gieo mầm!');
                                }
                              }}
                              className="p-2 bg-slate-950 hover:bg-slate-800 text-[11px] font-bold text-slate-300 rounded-lg border border-slate-800 text-center cursor-pointer transition-colors"
                            >
                              Gieo Thảo Dược (Cọc 1)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Operational status details */}
                  {selectedCell.building.id === 'campfire' && (
                    <div className="p-2 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-center">
                      🔥 Lửa ấm đang tản nhiệt! +10°C phòng sương giá đông hàn quét trại.
                    </div>
                  )}
                  {selectedCell.building.id === 'water_collector' && (
                    <div className="p-2 text-xs bg-sky-500/10 border border-sky-500/20 text-sky-400 rounded-lg text-center">
                      💧 Ngưng tụ ẩm độ: Tự sản sinh Nước lọc cao cấp. Nhận x2 hạt khi mưa rào quét thung lũng.
                    </div>
                  )}
                  {selectedCell.building.id === 'solar_generator' && (
                    <div className="p-2 text-xs bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-lg text-center">
                      ⚡ Trạm Điện: Kích khởi điện rào chắn, giảm 50% tỉ dã thú tấn công thám trại ban đêm.
                    </div>
                  )}
                </div>
              ) : (
                // Selected cell containing empty grounds to build
                <div className="space-y-4">
                  <div className="pb-3 border-b border-slate-800">
                    <h4 className="font-sans font-extrabold text-base text-slate-100">Xây Lắp Trạm Máy Mới</h4>
                    <p className="text-[10px] text-slate-500 font-mono">Vị trí ô đất trống: ({selectedCell.x}, {selectedCell.y})</p>
                  </div>

                  <div className="space-y-2.5 max-h-[24rem] overflow-y-auto pr-1">
                    {BUILDING_BLUEPRINTS.map(bp => {
                      const affordable = canAffordBuilding(bp.cost);
                      return (
                        <div 
                          key={bp.id} 
                          className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                            affordable 
                              ? 'bg-slate-950/80 border-slate-800 hover:border-slate-700' 
                              : 'bg-slate-950/40 border-slate-900 opacity-60'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="p-1.5 bg-slate-900 rounded-lg border border-slate-800">
                              {getBuildingIcon(bp.id)}
                            </div>
                            <div className="flex-1">
                              <h5 className="text-xs font-bold text-slate-200">{bp.vietnameseName}</h5>
                              <p className="text-[10px] text-slate-400 mt-1">{bp.description}</p>
                            </div>
                          </div>

                          {/* Building Resource Costs list */}
                          <div className="flex items-center justify-between mt-1 pt-2 border-t border-slate-900/50">
                            <div className="flex flex-wrap gap-1.5">
                              {bp.cost.map(req => {
                                const currentInv = inventory.find(i => i.itemId === req.itemId)?.quantity || 0;
                                const isSufficient = currentInv >= req.quantity;
                                return (
                                  <span 
                                    key={req.itemId} 
                                    className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded ${
                                      isSufficient 
                                        ? 'text-slate-300 bg-slate-900' 
                                        : 'text-rose-400 bg-rose-500/5 line-through decoration-rose-500/30'
                                    }`}
                                  >
                                    {req.itemId.toUpperCase()}: {currentInv}/{req.quantity}
                                  </span>
                                );
                              })}
                            </div>
                            <button
                              onClick={() => handleBuild(bp)}
                              className={`py-1 px-3 rounded-lg text-[10.5px] font-black cursor-pointer uppercase transition-colors flex items-center gap-1 ${
                                affordable 
                                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' 
                                  : 'bg-slate-900 text-slate-500 cursor-not-allowed border border-slate-800'
                              }`}
                              disabled={!affordable}
                            >
                              Xây dựng
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs italic text-center">
              Vui lòng nhấp chọn một ô đất trống hoặc công trình trên mảnh vườn phía trái để lên lịch tác vụ thi công kiến cất.
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Sleep hours picker simulation overlay modal */}
      {isSleepModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl text-slate-200"
          >
            <div className="flex items-center gap-2 mb-3">
              <Moon className="h-5 w-5 text-blue-400" />
              <h4 className="font-sans font-extrabold text-base uppercase text-slate-100">Lán ngủ phục sức lực</h4>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Thời gian ngủ sạc đầy lại cột Energy và Sanity tinh thần. Hãy thắp sưởi Lửa trại để tránh nhiễm lạnh phổi ban mây đen buốt cóng.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-[11px] uppercase font-bold text-slate-400 block mb-1">Thiết Đặt Số Giờ Ngủ:</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="range" 
                    min={2} 
                    max={12} 
                    value={sleepHours} 
                    onChange={(e) => { sfx.playClick(); setSleepHours(parseInt(e.target.value)); }}
                    className="flex-1 accent-emerald-500 cursor-pointer"
                  />
                  <span className="font-mono bg-slate-950 px-2.5 py-1 rounded border border-slate-850 font-black text-emerald-400 text-sm w-12 text-center">{sleepHours}h</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setIsSleepModalOpen(false)}
                  className="py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold text-xs rounded-xl uppercase transition-colors cursor-pointer"
                >
                  Bỏ qua
                </button>
                <button
                  onClick={handleRest}
                  className="py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs rounded-xl uppercase transition-opacity hover:opacity-90 cursor-pointer"
                >
                  Xác nhận ngủ ngáy
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
