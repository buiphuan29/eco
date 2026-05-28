import React from 'react';
import { CharacterStats } from '../types/survival';
import { motion } from 'motion/react';
import { 
  Heart, 
  Flame, 
  Sparkles, 
  User, 
  TrendingUp, 
  Brain, 
  Coffee, 
  Thermometer, 
  Droplet, 
  ChevronRight 
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface SurvivalStatsProps {
  stats: CharacterStats;
  onUpgradeSkill: (skillKey: 'gathering' | 'crafting' | 'construction' | 'survival') => void;
}

export const SurvivalStats: React.FC<SurvivalStatsProps> = ({ stats, onUpgradeSkill }) => {
  // Compute comfortable temperature indicator state
  const getTempStatus = (temp: number) => {
    if (temp < 35) return { text: 'Giảm Nhiệt Cực Độ', color: 'text-blue-400' };
    if (temp > 39) return { text: 'Sốc Nhiệt Cao', color: 'text-red-400' };
    return { text: 'Ốn Định Thể Trạng', color: 'text-emerald-400' };
  };

  const getStatBarColor = (val: number) => {
    if (val < 25) return 'bg-rose-500 animate-pulse';
    if (val < 50) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const tempStatus = getTempStatus(stats.temperature);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Col 1: Heart Indicator Ratings  */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-2 mb-4">
          <User className="h-5 w-5 text-emerald-400 animate-pulse" />
          <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Trạng Thái Sinh Tồn</h3>
        </div>

        <div className="space-y-4">
          {/* Health Gauge */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="flex items-center gap-1 text-slate-300">
                <Heart className="h-4 w-4 text-rose-500 fill-rose-500" /> Sinh Mệnh (HP)
              </span>
              <span className="font-mono text-slate-200">{Math.round(stats.health)}%</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${getStatBarColor(stats.health)}`} 
                animate={{ width: `${stats.health}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Hunger Gauge */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="flex items-center gap-1 text-slate-300">
                <Flame className="h-4 w-4 text-amber-500" /> Độ No Cánh (Hunger)
              </span>
              <span className="font-mono text-slate-200">{Math.round(stats.hunger)}%</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${getStatBarColor(stats.hunger)}`} 
                animate={{ width: `${stats.hunger}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Hydration Gauge */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="flex items-center gap-1 text-slate-300">
                <Droplet className="h-4 w-4 text-sky-400" /> Lượng Nước (Hydration)
              </span>
              <span className="font-mono text-slate-200">{Math.round(stats.hydration)}%</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${getStatBarColor(stats.hydration)}`} 
                animate={{ width: `${stats.hydration}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Energy Gauge */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="flex items-center gap-1 text-slate-300">
                <Coffee className="h-4 w-4 text-yellow-500" /> Thể Lực Thao Tác (Energy)
              </span>
              <span className="font-mono text-slate-200">{Math.round(stats.energy)}%</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${getStatBarColor(stats.energy)}`} 
                animate={{ width: `${stats.energy}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Intelligence/Sanity Gauge */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="flex items-center gap-1 text-slate-300">
                <Brain className="h-4 w-4 text-violet-400 animate-spin-slow" /> Tâm Trí Lành (Sanity)
              </span>
              <span className="font-mono text-slate-200">{Math.round(stats.sanity)}%</span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className={`h-full ${getStatBarColor(stats.sanity)}`} 
                animate={{ width: `${stats.sanity}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Temperature */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 text-slate-400">
              <Thermometer className="h-4 w-4 text-red-400" /> Thân Nhiệt Lâm Thù:
            </span>
            <div className="text-right">
              <span className="font-mono font-bold text-slate-200 mr-2">{stats.temperature.toFixed(1)}°C</span>
              <span className={`font-semibold ${tempStatus.color}`}>{tempStatus.text}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Col 2: Level Progression */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-yellow-400" />
            <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Trình Độ Phát Triển</h3>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex flex-col items-center justify-center border-2 border-emerald-400/30 shadow-inner">
              <span className="text-[10px] uppercase font-bold text-emerald-200 leading-none">Cấp</span>
              <span className="text-2xl font-black text-white leading-none">{stats.level}</span>
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Điểm Kinh Nghiệm (EXP)</span>
                <span className="font-mono text-emerald-300">{stats.exp} / {stats.maxExp}</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400" 
                  style={{ width: `${(stats.exp / stats.maxExp) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 80 }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-2 italic">
                *Tham gia khai thác thám hiểm hoặc hoàn thành báo cáo nhiệm vụ Workspace để tăng nhanh tích lũy dạt dào.
              </p>
            </div>
          </div>
        </div>

        <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-slate-400 font-medium">Bí kíp tài năng rỗi:</div>
            <div className="text-lg font-black text-amber-400 font-mono">{stats.skillPoints} Điểm Kỹ Năng</div>
          </div>
          {stats.skillPoints > 0 && (
            <motion.div 
              animate={{ scale: [1, 1.05, 1] }} 
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-[11px] text-yellow-400 bg-yellow-500/10 px-2.5 py-1 rounded-full font-bold border border-yellow-500/20"
            >
              Nâng cấp phía phải!
            </motion.div>
          )}
        </div>
      </div>

      {/* Col 3: RPG Skill Trees */}
      <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-teal-400" />
          <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Bảng Kỹ Năng Bản Thân</h3>
        </div>

        <div className="space-y-2.5">
          {/* Skill 1: Gathering */}
          <div className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-800 hover:border-slate-700/80 transition-colors">
            <div>
              <div className="text-xs font-bold text-slate-200">Khai thác Đá & Gỗ (Gathering)</div>
              <div className="text-[11px] text-slate-400">Tăng {stats.skills.gathering * 20}% sản lượng quặng đá gỗ rụng rải</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-md border border-teal-500/20">Cấp {stats.skills.gathering}</span>
              {stats.skillPoints > 0 && (
                <button 
                  onClick={() => { sfx.playClick(); onUpgradeSkill('gathering'); }}
                  className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold flex items-center transition-all cursor-pointer hover:shadow-lg"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Skill 2: Crafting */}
          <div className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-800 hover:border-slate-700/80 transition-colors">
            <div>
              <div className="text-xs font-bold text-slate-200">Kỹ nghệ tôi luyên (Crafting)</div>
              <div className="text-[11px] text-slate-400">Mở đúc khóa kim cơ điện dạt dào sấm cấu</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-md border border-teal-500/20">Cấp {stats.skills.crafting}</span>
              {stats.skillPoints > 0 && (
                <button 
                  onClick={() => { sfx.playClick(); onUpgradeSkill('crafting'); }}
                  className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold flex items-center transition-all cursor-pointer hover:shadow-lg"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Skill 3: Construction */}
          <div className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-800 hover:border-slate-700/80 transition-colors">
            <div>
              <div className="text-xs font-bold text-slate-200">Khống cất tường rào (Construction)</div>
              <div className="text-[11px] text-slate-400">Gia cố lán lều và cấu trúc bền bỉ vượt bão</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-md border border-teal-500/20">Cấp {stats.skills.construction}</span>
              {stats.skillPoints > 0 && (
                <button 
                  onClick={() => { sfx.playClick(); onUpgradeSkill('construction'); }}
                  className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold flex items-center transition-all cursor-pointer hover:shadow-lg"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Skill 4: Survival */}
          <div className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-800 hover:border-slate-700/80 transition-colors">
            <div>
              <div className="text-xs font-bold text-slate-200">Bảo tồn thể lực (Survival)</div>
              <div className="text-[11px] text-slate-400">Giảm mất nước, đói và stress tâm lý đi {stats.skills.survival * 10}%</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-md border border-teal-500/20">Cấp {stats.skills.survival}</span>
              {stats.skillPoints > 0 && (
                <button 
                  onClick={() => { sfx.playClick(); onUpgradeSkill('survival'); }}
                  className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-xs font-bold flex items-center transition-all cursor-pointer hover:shadow-lg"
                >
                  +
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
