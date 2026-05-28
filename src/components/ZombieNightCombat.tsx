import React, { useState, useEffect } from 'react';
import { ItemId, CharacterStats, GridCell } from '../types/survival';
import { sfx } from '../utils/audio';
import { 
  Skull, 
  ShieldAlert, 
  Flame, 
  Zap, 
  Sword, 
  Heart, 
  Sparkles,
  RefreshCw,
  Award,
  AlertTriangle,
  Compass,
  Hammer,
  Shield,
  HelpCircle,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ZombieNightCombatProps {
  character: CharacterStats;
  inventory: { itemId: ItemId; quantity: number }[];
  baseGrid: GridCell[];
  setInventory: React.Dispatch<React.SetStateAction<{ itemId: ItemId; quantity: number }[]>>;
  setCharacter: React.Dispatch<React.SetStateAction<CharacterStats>>;
  advanceHours: (hours: number) => void;
  hourOfDay: number;
  daysSurvived: number;
  rgbEnabled: boolean;
}

interface ZombieProfile {
  id: string;
  name: string;
  vietnameseName: string;
  maxHealth: number;
  health: number;
  attackPower: number;
  specialSkill: {
    name: string;
    description: string;
    damageBoost: number;
  };
  icon: string;
}

const ZOMBIE_POOL: ZombieProfile[] = [
  {
    id: 'zombie_crawler',
    name: 'Silt Crawler Zombie',
    vietnameseName: 'Thây Ma Sình Lầy Bò Trườn',
    maxHealth: 60,
    health: 60,
    attackPower: 6,
    specialSkill: {
      name: 'Vồ Chân Thốn Cốt',
      description: 'Lết quấy rầy cắn chân, làm mù nhịp phòng lốc của bạn.',
      damageBoost: 1.3
    },
    icon: '💀'
  },
  {
    id: 'zombie_screamer',
    name: 'Ghostly Screamer Ghoul',
    vietnameseName: 'Oan Hồn Gào Thét Phóng Xạ',
    maxHealth: 100,
    health: 100,
    attackPower: 11,
    specialSkill: {
      name: 'Hét Rách Sanity',
      description: 'Tiếng thét xé màng tai bóp nghẹt tâm hồn tinh thần.',
      damageBoost: 1.5
    },
    icon: '🔮'
  },
  {
    id: 'zombie_spitter',
    name: 'Acid Sulfuric Spitter',
    vietnameseName: 'Thây Ma Axit Ăn Mòn',
    maxHealth: 130,
    health: 130,
    attackPower: 15,
    specialSkill: {
      name: 'Mưa Axit Than Hóa',
      description: 'Phún chất nhầy thối rửa trực tiếp phá nát tế bào cơ thể.',
      damageBoost: 1.8
    },
    icon: '🧪'
  },
  {
    id: 'zombie_goliath',
    name: 'Irradiated Cyber Goliath',
    vietnameseName: 'Thây Ma Goliath Khổng Lồ Điện Từ',
    maxHealth: 220,
    health: 220,
    attackPower: 26,
    specialSkill: {
      name: 'Địa Chấn Nham Thạch',
      description: 'Đấm rung lồng ngực vỡ sỏi sắt vụn, công kích cả lán gỗ.',
      damageBoost: 2.2
    },
    icon: '👹'
  }
];

export function ZombieNightCombat({
  character,
  inventory,
  baseGrid,
  setInventory,
  setCharacter,
  advanceHours,
  hourOfDay,
  daysSurvived,
  rgbEnabled
}: ZombieNightCombatProps) {
  // Navigation internal
  const [combatState, setCombatState] = useState<'idle' | 'battling' | 'victory' | 'defeat'>('idle');
  const [activeZombies, setActiveZombies] = useState<ZombieProfile[]>([]);
  const [selectedZombieIdx, setSelectedZombieIdx] = useState<number>(0);
  const [combatLogs, setCombatLogs] = useState<string[]>([]);
  const [isDefending, setIsDefending] = useState<boolean>(false);
  
  // Base Defense structures counts
  const spikeTrapsCount = baseGrid.filter(c => c.building && c.building.id === 'spike_trap').length;
  const solarGeneratorsCount = baseGrid.filter(c => c.building && c.building.id === 'solar_generator').length;
  const campfiresCount = baseGrid.filter(c => c.building && c.building.id === 'campfire').length;
  const cabinsCount = baseGrid.filter(c => c.building && c.building.id === 'wooden_cabin').length;

  // Inventory weapons check
  const hasAxe = inventory.some(i => i.itemId === 'axe' && i.quantity > 0);
  const hasPickaxe = inventory.some(i => i.itemId === 'pickaxe' && i.quantity > 0);
  const bandagesCount = inventory.find(i => i.itemId === 'bandage')?.quantity || 0;
  const woodCount = inventory.find(i => i.itemId === 'wood')?.quantity || 0;
  const stoneCount = inventory.find(i => i.itemId === 'stone')?.quantity || 0;

  // Determine if it is currently night (from 20:00 to 5:00)
  const isNight = hourOfDay >= 20 || hourOfDay < 5;

  // Trigger Wait until night
  const handleWaitUntilNight = () => {
    sfx.playClick();
    if (isNight) return;
    
    // fast-forward hours to 20:00 (8 PM)
    let hoursToWait = 0;
    if (hourOfDay < 20) {
      hoursToWait = 20 - hourOfDay;
    } else {
      hoursToWait = (24 - hourOfDay) + 20;
    }
    
    advanceHours(hoursToWait);
    setCombatLogs([`⏳ Bạn kiên nhẫn canh lều đợi bóng đêm thung lũng ập xuống... (+${hoursToWait} giờ)`]);
  };

  // Launch the noctural zombie fight!
  const handleInitiateDefense = () => {
    if (character.energy < 20) {
      alert('Sức khỏe kiệt quệ! Bạn quá mệt (Energy < 20) để chiến đấu, hãy ngủ bù hoặc ăn trước khi nổ súng chống cự.');
      return;
    }
    sfx.playAlert();
    setCombatState('battling');
    setSelectedZombieIdx(0);
    setIsDefending(false);

    // Calculate how many zombies invade based on daysSurvived (min 1, max 4)
    const count = Math.min(4, Math.max(1, Math.floor(Math.random() * 2) + Math.floor(daysSurvived / 2) + 1));
    
    // Spin zombies from pool
    const spawned: ZombieProfile[] = [];
    for (let i = 0; i < count; i++) {
      let candidate = { ...ZOMBIE_POOL[Math.floor(Math.random() * ZOMBIE_POOL.length)] };
      // Scaling statistics slightly with daysSurvived
      const scaleMultiplier = 1 + (daysSurvived * 0.08);
      candidate.maxHealth = Math.round(candidate.maxHealth * scaleMultiplier);
      candidate.health = candidate.maxHealth;
      candidate.attackPower = Math.round(candidate.attackPower * scaleMultiplier);
      spawned.push(candidate);
    }

    // Auto Spike Trap Retaliation!
    let logs: string[] = [`🧟 BAN ĐÊM BÃO TÁP: Hào lũy ${spawned.length} thây ma hung tợn đã phá rào tiến vào!`];
    
    if (spikeTrapsCount > 0) {
      const trapDmg = spikeTrapsCount * 30;
      spawned.forEach(z => {
        z.health = Math.max(1, z.health - trapDmg);
      });
      logs.push(`🛡️ BẪY CHÔNG PHÁT HUY: Bạn sở hữu ${spikeTrapsCount} Rào Chông Thép! Sách hầm tự phóng gai rỉ gây -${trapDmg} HP cho TOÀN BỘ thây ma trước khi chúng chạm lều!`);
    }

    if (solarGeneratorsCount > 0) {
      logs.push(`⚡ LƯỚI ĐIỆN PHỦ SÁNG: ${solarGeneratorsCount} Trạm Điện Mặt Trời phóng xung sương mù, cắt giảm 15% lực công kích của Zombie!`);
    }

    if (campfiresCount > 0) {
      logs.push(`🔥 LỬA TRẠI SÁNG LONG LANH: Ánh lửa xua đi khí độc thung lũng, gia tăng sĩ khí của bạn!`);
    }

    logs.push(`⚠️ Hãy chọn mục tiêu thây ma và giơ vũ khí lên huyết chiến giải vây!`);
    setActiveZombies(spawned);
    setCombatLogs(logs);
  };

  // Turn battle Action: MELEE slash (axe/pickaxe)
  const handleCombatAttack = (type: 'axe_swing' | 'rock_throw' | 'fist_strike') => {
    if (combatState !== 'battling' || activeZombies.length === 0) return;
    sfx.playClick();

    const target = activeZombies[selectedZombieIdx];
    if (!target) return;

    let dmg = 0;
    let logMsg = '';
    
    // Check energy deduction
    let energyCost = 5;

    if (type === 'axe_swing') {
      if (!hasAxe) {
        alert('Rìu Bản Lĩnh chứa trong kho của bạn đã cạn kiệt! Hãy chọn nắm đấm.');
        return;
      }
      dmg = 35 + (character.skills.gathering * 4);
      energyCost = 8;
      logMsg = `⚔️ Vung Rìu Sắt: Bạt rách lớp giáp mục thối của ${target.vietnameseName} gánh chịu **-${dmg} HP**!`;
    } else if (type === 'rock_throw') {
      if (stoneCount <= 1 || woodCount <= 0) {
        alert('Thiếu nguyên liệu Gỗ và Cuội Thạch sỏi để thắp bom lửa bộc phá!');
        return;
      }
      // Consume resources
      setInventory(prev => {
        const copy = [...prev];
        const stoneIdx = copy.findIndex(i => i.itemId === 'stone');
        if (stoneIdx !== -1) copy[stoneIdx].quantity -= 1;
        const woodIdx = copy.findIndex(i => i.itemId === 'wood');
        if (woodIdx !== -1) copy[woodIdx].quantity -= 1;
        return copy.filter(i => i.quantity > 0);
      });
      dmg = 55 + (character.skills.crafting * 2);
      energyCost = 6;
      logMsg = `🔥 Ném Lửa Sỏi: Bạn ném hỗn hợp bộc phá đá lửa nổ tung nung đỏ, thiêu rụi hốc mắt thây ma với **-${dmg} HP**!`;
    } else {
      dmg = 15 + (character.skills.survival * 3);
      logMsg = `👊 Thụt Chùy Sắt Nắm Đấm: Nghiền đầu gỗ thô gây phẫn nộ **-${dmg} HP**!`;
    }

    // Critical roll (augmented by campfire)
    const critChance = 0.12 + (campfiresCount * 0.08) + (character.skills.survival * 0.03);
    const critical = Math.random() < critChance;
    if (critical) {
      dmg = Math.round(dmg * 1.85);
      logMsg += ` 🔥 CHÍ MẠNG TOÀN DIỆN DIỆT THẾ!`;
    }

    // apply damage
    const nextH = Math.max(0, target.health - dmg);
    const updatedZombies = [...activeZombies];
    
    if (nextH <= 0) {
      logMsg += ` 💀 [BẠI TRẬN] Đối thủ ${target.vietnameseName} đã nổ tung xác bụi!`;
      updatedZombies.splice(selectedZombieIdx, 1);
      setActiveZombies(updatedZombies);
      setSelectedZombieIdx(0);
    } else {
      updatedZombies[selectedZombieIdx].health = nextH;
      setActiveZombies(updatedZombies);
    }

    // Deduct stamina
    setCharacter(prev => ({
      ...prev,
      energy: Math.max(0, prev.energy - energyCost)
    }));

    const finalLogs = [logMsg];

    // Check if player won immediately
    if (updatedZombies.length === 0) {
      handleDefenseVictory(finalLogs);
      return;
    }

    // Enemies retaliate
    executeZombiesRetaliate(updatedZombies, finalLogs);
  };

  // Turn battle Action: DEFEND (blocks next turn or recovers slightly)
  const handleCombatDefend = () => {
    if (combatState !== 'battling') return;
    sfx.playClick();
    setIsDefending(true);
    
    const logs = [`🛡️ Phòng Thủ Thép: Bạn thụt lùi che lều chắn bão cát sỏi, sẵn sàng gánh đỡ đòn của bão zombie.`];
    executeZombiesRetaliate(activeZombies, logs);
  };

  // Turn battle Action: heal using bandage
  const handleCombatHeal = () => {
    if (combatState !== 'battling') return;
    if (bandagesCount <= 0) {
      alert('Không còn Băng Gạc vô trùng để quấn trong chiến đấu!');
      return;
    }

    sfx.playLevelUp();
    
    // consume bandage
    setInventory(prev => {
      const copy = [...prev];
      const bIdx = copy.findIndex(i => i.itemId === 'bandage');
      if (bIdx !== -1) {
        if (copy[bIdx].quantity <= 1) copy.splice(bIdx, 1);
        else copy[bIdx].quantity -= 1;
      }
      return copy;
    });

    setCharacter(prev => ({
      ...prev,
      health: Math.min(100, prev.health + 45)
    }));

    const logs = [`🩹 Vội quấn Băng Gạc Vô Trùng: Khâu phục hồi gấp gáp **+45 Health** ngay giữa giông tố!`];
    executeZombiesRetaliate(activeZombies, logs);
  };

  // Enemy Counter-attack turn!
  const executeZombiesRetaliate = (zombiesList: ZombieProfile[], currentRoundLogs: string[]) => {
    let totalDmg = 0;
    let sanityDamp = 0;

    zombiesList.forEach(z => {
      // Base attack power
      let pwr = z.attackPower;
      
      // Solar generators lower enemy damage by 15% per generator (cap 45%)
      const dampCoeff = Math.max(0.55, 1 - (solarGeneratorsCount * 0.15));
      pwr = Math.round(pwr * dampCoeff);

      // Skill occurrence chance
      const skillTrigger = Math.random() < 0.35;
      if (skillTrigger) {
        pwr = Math.round(pwr * z.specialSkill.damageBoost);
        currentRoundLogs.push(`💥 ${z.vietnameseName} thi triển tà pháp **"${z.specialSkill.name}"**: ${z.specialSkill.description}`);
      }

      totalDmg += pwr;
      sanityDamp += Math.round(pwr * 0.4);
    });

    // If player was defending, reduce damage by 65% (enhanced by Construction & Cabins)
    if (isDefending) {
      const blockRate = 0.65 + (character.skills.construction * 0.05) + (cabinsCount * 0.04);
      const reduced = Math.round(totalDmg * (1 - Math.min(0.9, blockRate)));
      currentRoundLogs.push(`🛡️ Giáp phản xập lều làm lệch đường đạn bão sỏi: Bạn cản phá bớt và chỉ tốn **-${reduced} HP** (đỡ được ${Math.round(blockRate*100)}% lượng đòn)!`);
      totalDmg = reduced;
      sanityDamp = Math.round(sanityDamp * 0.3);
    } else {
      currentRoundLogs.push(`🩸 Lũ quỷ cạt búa đập vứt rào chông dã man: Gây tổn hạ **-${totalDmg} HP** và làm hoảng loạn tinh thần **-${sanityDamp} Sanity**.`);
    }

    // Reset status
    setIsDefending(false);

    // Apply stats change to player
    setCharacter(prevChar => {
      const nextHp = Math.max(0, prevChar.health - totalDmg);
      const nextSanity = Math.max(0, prevChar.sanity - sanityDamp);

      if (nextHp <= 0) {
        setTimeout(() => handleDefenseLoss(), 50);
      }

      return {
        ...prevChar,
        health: nextHp,
        sanity: nextSanity
      };
    });

    setCombatLogs(prev => [...currentRoundLogs, ...prev]);
  };

  // Victory Handler
  const handleDefenseVictory = (gainingLogs: string[]) => {
    sfx.playLevelUp();
    setCombatState('victory');
    advanceHours(2); // Advanced night clock after defense patrol

    // Base materials reward logic
    const expAward = 80 + (daysSurvived * 15);
    const rewardMetal = 3 + Math.floor(Math.random() * 4);
    const rewardCircuit = Math.random() < 0.4 ? 1 : 0;
    const rewardBait = 1 + Math.floor(Math.random() * 3);

    setInventory(prev => {
      const copy = [...prev];
      // Scrap metal always drops
      const ironIdx = copy.findIndex(i => i.itemId === 'scrap_metal');
      if (ironIdx !== -1) copy[ironIdx].quantity += rewardMetal;
      else copy.push({ itemId: 'scrap_metal', quantity: rewardMetal });

      // Baits always drop for future fishing!
      const baitIdx = copy.findIndex(i => i.itemId === 'fishing_bait');
      if (baitIdx !== -1) copy[baitIdx].quantity += rewardBait;
      else copy.push({ itemId: 'fishing_bait', quantity: rewardBait });

      // Circuit chance
      if (rewardCircuit > 0) {
        const circIdx = copy.findIndex(i => i.itemId === 'electronic_circuit');
        if (circIdx !== -1) copy[circIdx].quantity += 1;
        else copy.push({ itemId: 'electronic_circuit', quantity: 1 });
      }

      return copy;
    });

    setCharacter(prev => {
      let nextExp = prev.exp + expAward;
      let nextL = prev.level;
      let maxE = prev.maxExp;
      let pts = prev.skillPoints;

      if (nextExp >= maxE) {
        nextExp -= maxE;
        nextL += 1;
        maxE = Math.round(maxE * 1.3);
        pts += 1;
      }

      return {
        ...prev,
        exp: nextExp,
        level: nextL,
        maxExp: maxE,
        skillPoints: pts
      };
    });

    setCombatLogs([
      `🎉 CHIẾN TÍCH BAN ĐÊM VANG DỘI!`,
      `👉 Bạn đã tiêu diệt và đẩy lùi toàn diện làn sóng thây ma quấy nhiễu lều trại thung lũng dốc đứng.`,
      `🎁 CHIẾN LỢI PHẨM THU ĐƯỢC: CHROMA XP **+${expAward} EXP**, **+${rewardMetal}x Kim Loại Phế Liệu**, **+${rewardBait}x Mồi Câu** sỏi và ${rewardCircuit > 0 ? '1x Vi Mạch Sợi cũ!' : 'an lòng ngủ ngon.'}`,
      ...gainingLogs
    ]);
  };

  // Lose Handler
  const handleDefenseLoss = () => {
    sfx.playAlert();
    setCombatState('defeat');
    advanceHours(3);

    // Damage random building in base
    setCombatLogs(prev => [
      `🚨 CĂN CỨ VỠ TRẬN BAN ĐÊM KHUYA!`,
      `😭 Toàn thân bạn bê bết máu và chui tọt vào hang lột xác lánh nạn. Sự dã thú phá nát 1 phần lều trại của bạn, thể trạng rơi vào mức kiệt quệ (-35% Energy, -40% Sanity).`,
      ...prev
    ]);
  };

  return (
    <div id="zombie-combat-center" className="space-y-6">
      
      {/* Intro Header */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl relative overflow-hidden shadow-xl">
        {/* Glowing radioactive particle background */}
        <div className="absolute top-0 right-0 h-40 w-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 h-32 w-32 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 z-10 relative">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-black bg-purple-500/15 text-purple-400 border border-purple-500/25 px-2.5 py-0.5 rounded-full tracking-widest inline-flex items-center gap-1.5 animate-pulse">
              <Skull className="h-4 w-4" /> NOCTURNAL SIEGE RADAR
            </span>
            <h2 className="font-sans font-black text-slate-100 uppercase tracking-widest text-base">
              HUYẾT CHIẾN THÂY MA ĐÊM KHUYA THÙNG LŨNG
            </h2>
            <p className="text-[11.5px] text-slate-400 font-sans leading-relaxed max-w-2xl">
              Khi màn đêm đè nặng lòng mỏ dốc dờn thung lũng (từ **20 giờ tối đến 5 giờ sáng**), hốc thây ma tột độc thức dậy, lần theo nhiệt lượng lều trại rảo bước tấn công. Đội ngũ vũ trang Rào Bẫy Chông bảo hộ và Rìu Sắt sẽ nâng tỷ lệ thắng sinh tồn!
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            {isNight ? (
              <span className="p-3 bg-red-500/15 text-red-500 border border-red-500/30 rounded-2xl text-xs font-black uppercase font-mono tracking-widest animate-pulse flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5 animate-bounce" /> ĐÊM ĐÃ BUÔNG 🧟
              </span>
            ) : (
              <span className="p-3 bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 rounded-2xl text-xs font-black uppercase font-mono tracking-widest flex items-center gap-2">
                <Compass className="h-4.5 w-4.5" /> BAN NGÀY AN TOÀN 🌅
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Fortification Status card */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Rào Bẫy Chông Thép', count: spikeTrapsCount, desc: 'Giảm trước Health 30hp/bẫy', icon: Shield, color: 'text-amber-400' },
          { label: 'Trạm Điện Mặt Trời', count: solarGeneratorsCount, desc: 'Damp 15% lực đột kích/trợ lực', icon: Zap, color: 'text-yellow-400' },
          { label: 'Lửa Trại Đá Sỏi', count: campfiresCount, desc: 'Tăng sát thương chí mạng +8%/đóm', icon: Flame, color: 'text-orange-400' },
          { label: 'Nhà Gỗ Kiên Cố', count: cabinsCount, desc: 'Cản né sát thương lều trại tự chế', icon: Hammer, color: 'text-emerald-400' }
        ].map(item => (
          <div key={item.label} className="p-4 bg-slate-950/80 border border-slate-850 rounded-2xl flex items-start gap-3">
            <span className={`p-2 rounded-xl bg-slate-900 border border-slate-800 ${item.color}`}>
              <item.icon className="h-4 w-4" />
            </span>
            <div className="space-y-0.5">
              <span className="text-[9px] text-slate-500 block font-black uppercase tracking-wider">{item.label}</span>
              <span className="text-sm font-sans font-black text-slate-200 block font-mono">{item.count} cấu trúc</span>
              <span className="text-[8.5px] text-slate-500 block leading-tight">{item.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main simulator arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left simulator screen */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden p-6 relative min-h-[30rem] flex flex-col items-center justify-center shadow-xl">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-900/40 to-purple-950/20 pointer-events-none z-0"></div>

          {/* IDLE state */}
          {combatState === 'idle' && (
            <div className="text-center space-y-6 z-10 max-w-md py-6">
              <div className="mx-auto h-20 w-20 bg-slate-950 border border-purple-500/20 rounded-full flex items-center justify-center text-purple-400 animate-pulse">
                <Skull className="h-10 w-10" />
              </div>

              <div className="space-y-2">
                <h3 className="font-sans font-black text-slate-200 uppercase tracking-widest text-base">HÀNH LANG PHÒNG NGỰ</h3>
                
                {isNight ? (
                  <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans">
                    Cây cối rung rinh sỏi thung lũng... Đã tới giờ linh thây ma thọc gậy! Nhấp ngay khởi động bảo vệ lều, trực tiếp bạt kiếm chống tà ma.
                  </p>
                ) : (
                  <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans">
                    Ánh nắng mặt trời đang gạt bỏ thây ma sâu trong hang. Hãy đợi đến đêm buông để chúng sải cánh hoặc nhấp nút phía dưới tăng giờ kiên nhẫn để kích chiến lập tức.
                  </p>
                )}
              </div>

              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-850 flex items-center justify-around font-mono">
                <div>
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">TRẠNG THÁI HIỆN TẠI</span>
                  <span className="text-xs text-slate-300 font-sans font-bold">{hourOfDay}:00 - Ngày {daysSurvived}</span>
                </div>
                <div className="h-8 w-px bg-slate-800"></div>
                <div>
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">KHO BĂNG GẠC</span>
                  <span className={`text-xs font-black ${bandagesCount > 0 ? 'text-teal-400' : 'text-slate-500'}`}>
                    {bandagesCount} cuộn
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {!isNight ? (
                  <button
                    type="button"
                    onClick={handleWaitUntilNight}
                    className="flex-1 py-3 px-6 bg-slate-950 border border-slate-800 hover:border-slate-700 text-cyan-400 font-black text-xs rounded-xl uppercase tracking-wider cursor-pointer transition-all"
                  >
                    <span>Kiên nhẫn Đợi Đến Đêm ⏳</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleInitiateDefense}
                    className="flex-1 py-3 px-6 bg-gradient-to-r from-purple-600 via-rose-600 to-indigo-650 hover:opacity-95 text-white font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all transform active:scale-97"
                  >
                    <Skull className="h-4.5 w-4.5 animate-bounce" />
                    <span>Huyết Chiến Thây Ma Đêm Khuya 🛡️</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* BATTLING STATE */}
          {combatState === 'battling' && activeZombies.length > 0 && (
            <div className="w-full z-10 space-y-6">
              
              {/* Targets select tab */}
              <div className="space-y-3">
                <span className="text-[9.5px] font-sans text-purple-400 font-black uppercase tracking-widest block">MỤC TIÊU CẦN KHÓA CHỐNG (CHỌN THÂY MA):</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {activeZombies.map((z, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => { sfx.playClick(); setSelectedZombieIdx(idx); }}
                      className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden cursor-pointer ${
                        selectedZombieIdx === idx
                          ? 'bg-slate-950 border-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                          : 'bg-slate-950/70 border-slate-850 hover:bg-slate-950 hover:border-slate-800'
                      }`}
                    >
                      {/* Selected dot indicator */}
                      {selectedZombieIdx === idx && (
                        <div className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-purple-400 animate-pulse"></div>
                      )}
                      
                      <div className="flex items-center gap-1.5">
                        <span className="text-xl">{z.icon}</span>
                        <div className="space-y-0.5">
                          <span className="text-[8px] text-slate-500 font-bold block uppercase">ZOMBIE target</span>
                          <span className="text-[10px] font-black text-slate-200 block truncate leading-tight font-sans">
                            {z.vietnameseName}
                          </span>
                        </div>
                      </div>

                      {/* Health progress bar */}
                      <div className="mt-2.5 space-y-1">
                        <div className="flex justify-between items-center text-[8.5px] font-mono">
                          <span className="text-slate-500">HP:</span>
                          <span className="text-slate-300 font-bold">{z.health}/{z.maxHealth}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-rose-500 to-red-650 rounded-full"
                            style={{ width: `${(z.health / z.maxHealth) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Display selected target detailed profile */}
              {activeZombies[selectedZombieIdx] && (
                <div className="p-4 bg-slate-950/90 border border-slate-850 rounded-2xl space-y-1.5 relative overflow-hidden">
                  <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-red-500/5 to-transparent pointer-events-none"></div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{activeZombies[selectedZombieIdx].icon}</span>
                    <div>
                      <h4 className="font-sans font-black text-xs uppercase tracking-wider text-slate-200">
                        CHI TIẾT: {activeZombies[selectedZombieIdx].vietnameseName}
                      </h4>
                      <p className="text-[9.5px] text-purple-400 font-mono font-bold leading-none">
                        🔥 Tấn công cốt đặc tính: {activeZombies[selectedZombieIdx].attackPower} Cạp HP | Chiêu: &quot;{activeZombies[selectedZombieIdx].specialSkill.name}&quot;
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Combat Action Controls */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                  <Sword className="h-4 w-4 text-rose-500" />
                  <span className="text-[9.5px] text-slate-400 font-black uppercase tracking-wider font-sans">BỘ LỆNH QUÂN SỰ CHIẾN ĐẤU thực địa</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  
                  {/* Action 1: Axe swing */}
                  <button
                    type="button"
                    onClick={() => handleCombatAttack('axe_swing')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center text-center cursor-pointer transition-transform transform active:scale-97 ${
                      hasAxe
                        ? 'bg-rose-950/30 border-rose-500/30 text-rose-400 hover:bg-rose-900/30'
                        : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                    }`}
                  >
                    <Sword className="h-5 w-5 mb-1.5 text-rose-400" />
                    <span className="text-[10px] font-black uppercase font-sans">Vung Rìu Sắt Sát</span>
                    <span className="text-[7.5px] text-slate-500 block font-mono mt-0.5">
                      {hasAxe ? 'Sát hại -35HP | CD: 0' : 'Học rèn Rìu trước'}
                    </span>
                  </button>

                  {/* Action 2: Rock fire throw */}
                  <button
                    type="button"
                    onClick={() => handleCombatAttack('rock_throw')}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center text-center cursor-pointer transition-transform transform active:scale-97 ${
                      stoneCount > 1 && woodCount > 0
                        ? 'bg-orange-950/30 border-orange-500/30 text-orange-400 hover:bg-orange-900/30'
                        : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                    }`}
                  >
                    <Flame className="h-5 w-5 mb-1.5 text-orange-400 animate-pulse" />
                    <span className="text-[10px] font-black uppercase font-sans">Bộc Phá Củi Lửa</span>
                    <span className="text-[7.5px] text-slate-500 block font-mono mt-0.5">
                      -55HP | tốn 1 Gỗ, 1 Sỏi
                    </span>
                  </button>

                  {/* Action 3: Defend blocks */}
                  <button
                    type="button"
                    onClick={handleCombatDefend}
                    className="p-3 bg-cyan-950/30 border border-cyan-500/30 hover:bg-cyan-900/30 text-cyan-400 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-transform transform active:scale-97"
                  >
                    <Shield className="h-5 w-5 mb-1.5 text-cyan-400" />
                    <span className="text-[10px] font-black uppercase font-sans">Phòng Thủ Thép lều</span>
                    <span className="text-[7.5px] text-slate-500 block font-mono mt-0.5">
                      Giảm 65% đòn đánh zombie
                    </span>
                  </button>

                  {/* Action 4: Use bandage */}
                  <button
                    type="button"
                    disabled={bandagesCount <= 0}
                    onClick={handleCombatHeal}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center text-center cursor-pointer transition-transform transform active:scale-97 ${
                      bandagesCount > 0
                        ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/30'
                        : 'bg-slate-950 border-slate-900 text-slate-600 cursor-not-allowed opacity-50'
                    }`}
                  >
                    <Heart className="h-5 w-5 mb-1.5 text-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black uppercase font-sans">Băng Bọc Vết Thạch</span>
                    <span className="text-[7.5px] text-slate-500 block font-mono mt-0.5">
                      Hồi +45 HP | {bandagesCount} cuộn sắn
                    </span>
                  </button>

                </div>

                {/* Basic melee fallback button */}
                <button
                  type="button"
                  onClick={() => handleCombatAttack('fist_strike')}
                  className="w-full py-2 px-4 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-sans text-[10.5px] font-black uppercase tracking-wider rounded-xl cursor-pointer"
                >
                  👊 Không dùng vũ khí: Đấm đẩy chùy sắt sỏi sương (-15 HP, hao 5 Energy)
                </button>
              </div>
            </div>
          )}

          {/* VICTORY VICTORY STATE */}
          {combatState === 'victory' && (
            <div className="text-center space-y-6 z-10 max-w-sm py-6">
              <div className="relative inline-block">
                <div className="absolute -inset-4 bg-emerald-500/15 rounded-full blur-xl animate-ping opacity-75"></div>
                <div className="mx-auto h-20 w-20 bg-slate-950 border border-emerald-400 rounded-3xl flex items-center justify-center text-emerald-400">
                  <Award className="h-10 w-10 animate-bounce" />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[9.5px] bg-emerald-500/15 text-emerald-450 font-sans tracking-widest px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-black uppercase inline-block">
                  XỬ LÝ ĐÊM THÀNH CÔNG 🏆
                </span>
                <h3 className="font-sans font-black text-slate-100 uppercase tracking-widest text-base leading-none">
                  LÃN BẢO VỆ AN TOÀN TUYỆT ĐỐI!
                </h3>
                <p className="text-[11.5px] text-slate-400 font-sans leading-relaxed">
                  Trận rào lũy thây ma đã bị nghiền nát tan bụi, xác chúng rải mảnh kim loại thô rỉ báu vật cực quý. Bạn trải qua đêm an lành sảng khoái bắp cơ.
                </p>
              </div>

              <button
                type="button"
                onClick={() => { sfx.playClick(); setCombatState('idle'); }}
                className="w-full py-3 px-5 bg-gradient-to-r from-emerald-500 to-teal-555 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-97"
              >
                <span>Trở lại đồn bảo vệ 🏕️</span>
              </button>
            </div>
          )}

          {/* DEFEAT DEFEAT STATE */}
          {combatState === 'defeat' && (
            <div className="text-center space-y-6 z-10 max-w-sm py-6">
              <div className="mx-auto h-20 w-20 bg-slate-950 border border-rose-500 rounded-full flex items-center justify-center text-rose-500 animate-pulse">
                <AlertTriangle className="h-10 w-10" />
              </div>

              <div className="space-y-2">
                <span className="text-[9.5px] bg-rose-500/10 text-rose-450 font-sans tracking-widest px-2.5 py-0.5 rounded-full border border-rose-500/20 font-black uppercase inline-block font-sans">
                  THẮT CHẶT VỆ QUÂN: THẤT BẠI 🔴
                </span>
                <h3 className="font-sans font-black text-slate-100 uppercase tracking-widest text-base leading-none">
                  CĂN CỰ BỊ VỠ TOÁC LỀU CAO
                </h3>
                <p className="text-[11.5px] text-slate-400 font-sans leading-relaxed">
                  Lực cạp quá lớn bọc thây ma nghiền vỡ sỏi sắt rào của bạn dẫm rách vải lều. Toàn thể thuộc tính dột giảm sút tột độ, bạn cần thời gian ngủ yên tơ tái cấu hồi phục gấp.
                </p>
              </div>

              <button
                type="button"
                onClick={() => { sfx.playClick(); setCombatState('idle'); }}
                className="w-full py-3 px-5 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-black text-xs rounded-xl uppercase tracking-wider"
              >
                <span>Chấn chỉnh quân nhu rèn kiếm 🔨</span>
              </button>
            </div>
          )}

        </div>

        {/* Right battle diaries log */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Skull className="h-4 w-4 text-purple-400" />
            <h3 className="font-sans font-black text-[11px] text-slate-300 uppercase tracking-widest">
              XUẤT SÁCH LOG HUYẾT CHIẾN ĐÊM DÔI
            </h3>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 h-[22rem] overflow-y-auto space-y-3 font-mono text-[9.5px] leading-relaxed select-text">
            {combatLogs.length === 0 ? (
              <p className="text-slate-500 italic text-center pt-24 font-sans">&quot;Đợi hiệu lệnh còi nổ súng phòng ngự để ghi chép nhật ký...&quot;</p>
            ) : (
              combatLogs.map((log, idx) => (
                <div key={idx} className="border-b border-slate-900/60 pb-1.5 last:border-b-0 text-slate-300">
                  {log}
                </div>
              ))
            )}
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-850/80 text-[10px] text-slate-500 font-sans leading-relaxed">
            💡 **Khuyên chiến**: Nên ưu tiên diệt trước **Thây Ma Axit Ăn Mòn** vì chúng tàn độc phá hoại máu rất tợn, hoặc xây dựng **Rào Bẫy Chông Thép** để rỉ máu chúng tự nhảy lầu rụng hạt!
          </div>
        </div>

      </div>

    </div>
  );
}
