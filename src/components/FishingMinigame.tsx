import React, { useState, useEffect } from 'react';
import { ItemId, CharacterStats } from '../types/survival';
import { sfx } from '../utils/audio';
import { 
  Fish, 
  Anchor, 
  Zap, 
  Shield, 
  Flame, 
  ShieldAlert, 
  Sparkles, 
  RefreshCw, 
  Trophy, 
  TrendingUp, 
  Droplet, 
  Heart,
  Sword,
  Compass,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FishingMinigameProps {
  character: CharacterStats;
  inventory: { itemId: ItemId; quantity: number }[];
  setInventory: React.Dispatch<React.SetStateAction<{ itemId: ItemId; quantity: number }[]>>;
  setCharacter: React.Dispatch<React.SetStateAction<CharacterStats>>;
  advanceHours: (hours: number) => void;
  // Theme and RGB Controls
  rgbEnabled: boolean;
  setRgbEnabled: (on: boolean) => void;
}

interface FishProfile {
  id: string;
  name: string;
  vietnameseName: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  maxStamina: number; // HP of fish
  attackPower: number; // Base tension damage
  rewardItemId: ItemId;
  rewardQty: number;
  expReward: number;
  skills: {
    name: string;
    description: string;
    triggerChance: number; // 0 - 1
    effect: 'damage' | 'heal' | 'rage';
    value: number;
  }[];
}

const FISH_SPECIES: FishProfile[] = [
  {
    id: 'marsh_carp',
    name: 'Wetland Mud Carp',
    vietnameseName: 'Cá Diếc Đầm Lầy',
    description: 'Bơi lướt êm đềm ở vùng sình lầy nông, thân màu rêu tối dễ dàng hòa lẫn.',
    rarity: 'common',
    maxStamina: 75,
    attackPower: 8,
    rewardItemId: 'raw_fish',
    rewardQty: 1,
    expReward: 25,
    skills: [
      {
        name: 'Quẫy Đuôi Bùn',
        description: 'Vung bùn mù khói làm nhiễu nhịp cơ cấu móc câu.',
        triggerChance: 0.25,
        effect: 'damage',
        value: 6
      }
    ]
  },
  {
    id: 'glow_eel',
    name: 'Sulfuric Glow Eel',
    vietnameseName: 'Lươn Phóng Xạ Phát Sáng',
    description: 'Thân hình uốn lượn rực sắc lục lam chứa đầy độc tố sulfua.',
    rarity: 'uncommon',
    maxStamina: 110,
    attackPower: 12,
    rewardItemId: 'raw_fish',
    rewardQty: 2,
    expReward: 45,
    skills: [
      {
        name: 'Giật Điện Sinh Học',
        description: 'Kích phát dòng tơ phóng xạ làm rão nứt đứt dây cước.',
        triggerChance: 0.3,
        effect: 'damage',
        value: 12
      },
      {
        name: 'Uốn Mình Trơn Tuột',
        description: 'Bóp thắt các mạch cơ, tự phục hồi sinh lực.',
        triggerChance: 0.2,
        effect: 'heal',
        value: 15
      }
    ]
  },
  {
    id: 'acid_pike',
    name: 'Acidic Hunter Pike',
    vietnameseName: 'Cá Măng Sông Acid',
    description: 'Dã thú săn mồi hung hãn rình rập ở các nhánh sông chảy qua thung lũng đá phóng xạ.',
    rarity: 'rare',
    maxStamina: 150,
    attackPower: 16,
    rewardItemId: 'cooked_fish', // Premium cook reward directly!
    rewardQty: 1,
    expReward: 70,
    skills: [
      {
        name: 'Áp Đảo Cuồng Nộ',
        description: 'Kích hoạt trạng thái điên cuồng, tăng gấp đôi lực kéo!',
        triggerChance: 0.2,
        effect: 'rage',
        value: 1.8
      },
      {
        name: 'Cứa Răng Cưa',
        description: 'Hàm răng tàn phá cắn xé trực tiếp độ cước của móc câu.',
        triggerChance: 0.35,
        effect: 'damage',
        value: 18
      }
    ]
  },
  {
    id: 'mythic_salmon',
    name: 'Golden Solar Salmon',
    vietnameseName: 'Cá Hồi Hoàng Kim',
    description: 'Hạng sinh vật thần thoại lấp lánh như dát vàng, tương truyền chứa điện tích nguồn sống vĩnh cửu.',
    rarity: 'epic',
    maxStamina: 240,
    attackPower: 22,
    rewardItemId: 'golden_salmon',
    rewardQty: 1,
    expReward: 160,
    skills: [
      {
        name: 'Phục Hồi Vũ Trụ',
        description: 'Mượn quang hợp năng lượng mặt trời hồi mạnh mẽ Stamina.',
        triggerChance: 0.25,
        effect: 'heal',
        value: 35
      },
      {
        name: 'Thần Xung Kích điện',
        description: 'Sóng điện từ dâng trào nổ tung làm bốc cháy cơ thể, làm suy hại cực độ năng lực câu.',
        triggerChance: 0.35,
        effect: 'damage',
        value: 26
      }
    ]
  }
];

export function FishingMinigame({ 
  character, 
  inventory, 
  setInventory, 
  setCharacter, 
  advanceHours,
  rgbEnabled,
  setRgbEnabled
}: FishingMinigameProps) {
  // Navigation internal
  const [activeSubTab, setActiveSubTab] = useState<'lake' | 'aquarium' | 'shop'>('lake');

  // Core Fishing states
  const [gameState, setGameState] = useState<'idle' | 'casting' | 'bite_waiting' | 'fighting' | 'celebration' | 'failure'>('idle');
  const [castPower, setCastPower] = useState<number>(0);
  const [castDirection, setCastDirection] = useState<'up' | 'down'>('up');
  const [activeFish, setActiveFish] = useState<FishProfile | null>(null);
  
  // Fight dynamic states
  const [fishStamina, setFishStamina] = useState<number>(100);
  const [hookTension, setHookTension] = useState<number>(100); // represents "integrity" before string snaps (0 = lose)
  const [isRaged, setIsRaged] = useState<boolean>(false);
  const [combatLogs, setCombatLogs] = useState<string[]>([]);
  const [skillProcName, setSkillProcName] = useState<string | null>(null);

  // Cooldown of player active skills
  const [electricCD, setElectricCD] = useState<number>(0);
  const [cryoCD, setCryoCD] = useState<number>(0);
  const [titaniumCD, setTitaniumCD] = useState<number>(0);

  // Analytics
  const [caughtFishLog, setCaughtFishLog] = useState<{ name: string; qty: number; id: string }[]>(() => {
    try {
      const stored = localStorage.getItem('ecosurvival_caught_fish_log');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Save logs helpers
  useEffect(() => {
    localStorage.setItem('ecosurvival_caught_fish_log', JSON.stringify(caughtFishLog));
  }, [caughtFishLog]);

  // Hook casting ping-pong animation
  useEffect(() => {
    if (gameState !== 'casting') return;

    const timer = setInterval(() => {
      setCastPower(prev => {
        if (castDirection === 'up') {
          if (prev >= 100) {
            setCastDirection('down');
            return 98;
          }
          return prev + 4;
        } else {
          if (prev <= 0) {
            setCastDirection('up');
            return 4;
          }
          return prev - 4;
        }
      });
    }, 30);

    return () => clearInterval(timer);
  }, [gameState, castDirection]);

  // Bait counting
  const baitCount = inventory.find(i => i.itemId === 'fishing_bait')?.quantity || 0;

  // Start Cast
  const handleStartCasting = () => {
    if (character.energy < 15) {
      alert('Sức khỏe cạn kiệt! Bạn cần ăn hoặc ngủ hồi Energy (tối thiểu >= 15) để đủ thể lực vung cần câu dốc thẳm.');
      return;
    }
    sfx.playClick();
    setGameState('casting');
    setCastPower(10);
    setCastDirection('up');
  };

  // Release Cast Hook
  const handleReleaseCast = () => {
    if (gameState !== 'casting') return;
    sfx.playClick();
    setGameState('bite_waiting');

    // Simulate bait consumption
    setInventory(prevBag => {
      const copy = [...prevBag];
      const baitIdx = copy.findIndex(i => i.itemId === 'fishing_bait');
      if (baitIdx !== -1) {
        if (copy[baitIdx].quantity <= 1) {
          copy.splice(baitIdx, 1);
        } else {
          copy[baitIdx].quantity -= 1;
        }
      }
      return copy;
    });

    setCombatLogs(['🎣 Cần câu vô tuyến đã quăng sỏi ra lòng hồ đầm lầy...']);

    // Determine fish species based on cast power and luck (survival skill)
    // higher power & skill levels increase chances of rare / epic salmon
    const roll = Math.random() * 100 + (character.skills.survival * 5);
    let chosenFish: FishProfile;

    if (roll > 88) {
      chosenFish = FISH_SPECIES.find(f => f.id === 'mythic_salmon') || FISH_SPECIES[0];
    } else if (roll > 55) {
      chosenFish = FISH_SPECIES.find(f => f.id === 'acid_pike') || FISH_SPECIES[0];
    } else if (roll > 25) {
      chosenFish = FISH_SPECIES.find(f => f.id === 'glow_eel') || FISH_SPECIES[0];
    } else {
      chosenFish = FISH_SPECIES.find(f => f.id === 'marsh_carp') || FISH_SPECIES[0];
    }

    // Delay fish bite
    setTimeout(() => {
      sfx.playLevelUp(); // play alert sound for strike alert
      setActiveFish(chosenFish);
      setFishStamina(chosenFish.maxStamina);
      setHookTension(100);
      setIsRaged(false);
      setGameState('fighting');
      setElectricCD(0);
      setCryoCD(0);
      setTitaniumCD(0);

      setCombatLogs(prev => [
        `🚨 ĐÃ BẮT ĐƯỢC TÍN HIỆU CÁ CẮN MỒI!`,
        `👉 Đối thủ: **${chosenFish.vietnameseName}** (${chosenFish.rarity.toUpperCase()})`,
        `💪 Thể trạng cá: ${chosenFish.maxStamina} Stamina.`,
        `⚠️ Sẵn sàng chiến đấu giật cá! Tránh để thanh cước căng thẳng bốc cháy!`,
        ...prev
      ]);
    }, 2000);
  };

  // Passive skill proc probability helper
  const tryProcSurvivalSkill = (): string | null => {
    // Survival Level enhances skill proc rates
    const procRate = 0.15 + (character.skills.survival * 0.05); // up to ~45% at lvl 6
    if (Math.random() > procRate) return null;

    const procs = [
      { name: 'Gió Cuộn Thung Lũng', desc: 'Gió quét nhẹ lòng hồ, giảm 15% áp lực cước căng!' },
      { name: 'Cơn Lốc Sỏi Đá', desc: 'Bụi thung lũng che mắt cá, giữ chân cá không thể bơi thoát.' },
      { name: 'Điện Kích Đầm Lầy', desc: 'Dòng tơ vô tuyến áp chế gây tê, giảm 18 sức dẻo của cá!' }
    ];

    const idx = Math.floor(Math.random() * procs.length);
    return procs[idx].name;
  };

  // Core Combat Action: Strike / Reel In
  const handleActionReel = () => {
    if (!activeFish || gameState !== 'fighting') return;
    sfx.playClick();

    // Deduct character energy
    setCharacter(prev => ({
      ...prev,
      energy: Math.max(0, prev.energy - 0.6)
    }));

    // Calculate player damage based on gathering + survival skills
    const baseDamage = 13 + (character.skills.gathering * 3.5);
    const critical = Math.random() < (0.1 + character.skills.survival * 0.04);
    const finalDamage = Math.round(critical ? baseDamage * 1.8 : baseDamage);

    // Update fish stamina
    const nextStam = Math.max(0, fishStamina - finalDamage);
    setFishStamina(nextStam);

    // Player action can increase tension
    const baseTensionGain = 12 - (character.skills.crafting * 1);
    let finalTension = Math.min(100, hookTension - baseTensionGain);

    let logMsg = `⚔️ Bạn kéo cần mạnh tay: Gây **${finalDamage} ${critical ? '🔥 CHÍ MẠNG' : ''} sát thương** lên cá.`;
    
    // Skill Proc?
    const proc = tryProcSurvivalSkill();
    if (proc) {
      setSkillProcName(proc);
      setTimeout(() => setSkillProcName(null), 1200);

      if (proc === 'Gió Cuộn Thung Lũng') {
        finalTension = Math.min(100, finalTension + 20);
        logMsg += ` 🌟 Kích hoạt kĩ năng ẩn **Gió Cuộn thung lũng** khôi phục +20 cấu trúc cước!`;
      } else if (proc === 'Điện Kích Đầm Lầy') {
        // extra damage
        const extraD = 20;
        setFishStamina(p => Math.max(0, p - extraD));
        logMsg += ` ⚡ Phóng luồng điện ngầm gây **+${extraD} Thất Sát**!`;
      } else {
        logMsg += ` 🌀 Chiêu thức **Cơn Lốc Sỏi** lừa cá đứng yên bối rối!`;
      }
    }

    setCombatLogs(prev => [logMsg, ...prev]);

    // Check Win
    if (nextStam <= 0) {
      handleCombatVictory();
      return;
    }

    // Fish Retaliation Turn
    executeFishTurn(finalTension);
  };

  // Combat Option: Relax / Release Tension
  const handleActionRelax = () => {
    if (!activeFish || gameState !== 'fighting') return;
    sfx.playClick();

    // Recovers tension dramatically
    const recovery = 35 + (character.skills.crafting * 4);
    const finalTension = Math.min(100, hookTension + recovery);
    setHookTension(finalTension);

    setCombatLogs(prev => [
      `🛡️ Bạn nới lỏng dây cước (+${Math.round(recovery)} bền cước). Tránh căng gai bốc sỏi đứt dây!`,
      ...prev
    ]);

    // Fish still has a lighter retaliatory move or swims away
    executeFishTurn(finalTension, true);
  };

  // Dynamic Skill 1: LIGHTNING PULSE
  const handleCastLightning = () => {
    if (electricCD > 0 || gameState !== 'fighting') return;
    sfx.playLevelUp();
    setElectricCD(3); // 3 turns CD

    const dmg = 45 + (character.skills.survival * 5);
    setFishStamina(prev => Math.max(0, prev - dmg));
    setCombatLogs(prev => [
      `⚡ SỬ DỤNG CHƯƠNG TRÌNH **LƯỚI ĐIỆN CAO THẾ**: Sét nung lòng nước bốc hơi, giật tê dại cá **-${dmg} Stamina**!`,
      ...prev
    ]);

    if (fishStamina - dmg <= 0) {
      handleCombatVictory();
    }
  };

  // Dynamic Skill 2: CRYO SPRAY
  const handleCastCryo = () => {
    if (cryoCD > 0 || gameState !== 'fighting') return;
    sfx.playLevelUp();
    setCryoCD(4);

    // Stuns the fish, giving free Stamina decrease without it retaliating!
    setFishStamina(prev => Math.max(0, prev - 25));
    setHookTension(prev => Math.min(100, prev + 15));

    setCombatLogs(prev => [
      `❄️ SỬ DỤNG HOÁ CHẤT **CRYO SPRAY**: Làm đóng băng đông cứng vây bọc cá dại. Cá tê cứng giảm gầm rú (-25 Stamina, +15 cấu trúc dây)!`,
      ...prev
    ]);
  };

  // Dynamic Skill 3: TITANIUM EXTRA WRAP
  const handleCastTitanium = () => {
    if (titaniumCD > 0 || gameState !== 'fighting') return;
    sfx.playLevelUp();
    setTitaniumCD(5);

    // Instantly restores full tension
    setHookTension(100);
    setCombatLogs(prev => [
      `🔗 SỬ DỤNG **DÂY THÉP PHỦ TITANIUM**: Quấn dây chắc nịch bọc viền thép thung lũng, kéo căng 100% CẤU TRÚC MÓC CÂU!`,
      ...prev
    ]);
  };

  // Execute Fish counter moves
  const executeFishTurn = (currentTension: number, wasRelaxed: boolean = false) => {
    if (!activeFish) return;

    // Tick cooldowns
    setElectricCD(prev => Math.max(0, prev - 1));
    setCryoCD(prev => Math.max(0, prev - 1));
    setTitaniumCD(prev => Math.max(0, prev - 1));

    const fishAtkRoll = Math.random();
    let dmg = activeFish.attackPower;

    if (wasRelaxed) {
      // lower damage since player gave him slack
      dmg = Math.round(dmg * 0.4);
    }

    // Try skill trigger
    const skillTrigger = Math.random() < activeFish.skills[0].triggerChance;
    if (skillTrigger && !wasRelaxed) {
      const skill = activeFish.skills[Math.floor(Math.random() * activeFish.skills.length)];
      
      if (skill.effect === 'damage') {
        const extraD = skill.value;
        const totalPen = dmg + extraD;
        const nextTens = currentTension - totalPen;
        setHookTension(Math.max(0, nextTens));

        setCombatLogs(prev => [
          `💥 ⚠️ Đối phương dùng thần pháp **"${skill.name}"**: ${skill.description} Gây sát hại cước cưỡng đoạt **-${totalPen} bền dây**!`,
          ...prev
        ]);

        if (nextTens <= 0) {
          handleCombatLoss();
        }
      } else if (skill.effect === 'heal') {
        setFishStamina(prev => Math.min(activeFish.maxStamina, prev + skill.value));
        setCombatLogs(prev => [
          `🟢 🌊 Thủy hóa linh năng **"${skill.name}"**: Cá tơ bơi trườn lội bùn sâu húp bọt bèo, tự động hồi phục **+${skill.value} Stamina**!`,
          ...prev
        ]);
      } else if (skill.effect === 'rage') {
        setIsRaged(true);
        setCombatLogs(prev => [
          `🔥 🚨 Trạng thái cuồng nộ kích hoạt: Tăng tốc sóng sỏi bọt nước cuồn cuộn vung sừng! Cứ mỗi quẫy đuôi cá sẽ tăng dũng khí lực kéo!`,
          ...prev
        ]);
      }
    } else {
      // Normal attack
      if (isRaged) {
        dmg = Math.round(dmg * 1.6);
      }
      const nextTens = currentTension - dmg;
      setHookTension(Math.max(0, nextTens));

      setCombatLogs(prev => [
        `🐟 Cá dại vùng vẫy dữ dội quật sỏi đục nước: Làm hao mòn cước căng thẳng **-${dmg} độ bền**!`,
        ...prev
      ]);

      if (nextTens <= 0) {
        handleCombatLoss();
      }
    }
  };

  // Resolve Victory
  const handleCombatVictory = () => {
    if (!activeFish) return;
    sfx.playLevelUp();
    setGameState('celebration');
    advanceHours(1);

    // Award items & XP rewards
    setInventory(prevBag => {
      const copy = [...prevBag];
      const exist = copy.find(i => i.itemId === activeFish.rewardItemId);
      if (exist) {
        exist.quantity += activeFish.rewardQty;
      } else {
        copy.push({ itemId: activeFish.rewardItemId, quantity: activeFish.rewardQty });
      }
      return copy;
    });

    setCharacter(prevChar => {
      let nextExp = prevChar.exp + activeFish.expReward;
      let nextLevel = prevChar.level;
      let maxExp = prevChar.maxExp;
      let pts = prevChar.skillPoints;

      if (nextExp >= maxExp) {
        nextExp -= maxExp;
        nextLevel += 1;
        maxExp = Math.round(maxExp * 1.25);
        pts += 1;
        sfx.playLevelUp();
      }

      return {
        ...prevChar,
        exp: nextExp,
        level: nextLevel,
        maxExp,
        skillPoints: pts,
        energy: Math.max(0, prevChar.energy - 8) // deducts basic energy for fighting
      };
    });

    // Update statistics
    setCaughtFishLog(prev => {
      const copy = [...prev];
      const match = copy.find(c => c.id === activeFish.id);
      if (match) {
        match.qty += 1;
      } else {
        copy.push({ id: activeFish.id, name: activeFish.vietnameseName, qty: 1 });
      }
      return copy;
    });

    setCombatLogs(prev => [
      `🎉 🎉 CHÚC MỪNG CHIẾN THẮNG CHIA SẺ VÔ TUYẾN! Tóm gọn thành công con cá ${activeFish.vietnameseName}!`,
      `🎁 Quà quý: Khai quật nhận ngay **+${activeFish.expReward} EXP** và **${activeFish.rewardQty}x ${activeFish.rewardItemId.toUpperCase()}** lưu kho.`,
      ...prev
    ]);
  };

  // Resolve Failure
  const handleCombatLoss = () => {
    sfx.playAlert();
    setGameState('failure');
    advanceHours(1);

    setCharacter(prev => ({
      ...prev,
      energy: Math.max(0, prev.energy - 12) // exhaustion
    }));

    setCombatLogs(prev => [
      `❌ ĐỨT DÂY! Con cá hung thần đã phóng xa khỏi dây câu cước. Dây câu nứt toác, bạn kiệt quệ mệt mỏi bắp tay (-12 Energy).`,
      ...prev
    ]);
  };

  // Fallback Bait Search
  const handleDigForBait = () => {
    if (character.energy < 15) {
      alert('Bạn quá mệt để đào đất thung lũng tìm sâu! Nghỉ ngơi trước.');
      return;
    }
    sfx.playClick();
    setCharacter(prev => ({ ...prev, energy: Math.max(0, prev.energy - 10) }));
    
    // 65% chance of finding bait
    const success = Math.random() < 0.7;
    if (success) {
      setInventory(prevBag => {
        const copy = [...prevBag];
        const bait = copy.find(i => i.itemId === 'fishing_bait');
        if (bait) bait.quantity += 1;
        else copy.push({ itemId: 'fishing_bait', quantity: 1 });
        return copy;
      });
      alert('Thu hoạch may mắn! Đào xới rìa sỏi ẩm lùa được 1 chú Sâu Bùn thơm ngon, tơ nạp thành Mồi Câu Thuần Khí!');
    } else {
      alert('Đào một góc đá trơ sỏi chỉ rẽ trúng sâu gai vỡ vụn dập nát đen đủi. Tiêu hao 10 Thể Lực vô ích.');
    }
  };

  return (
    <div id="fishing-system-tab" className="space-y-6">
      {/* Dynamic gamer-styled Chroma RGB Led toggle */}
      <div 
        className={`p-4 rounded-3xl border transition-all ${
          rgbEnabled 
            ? 'bg-slate-900 border-none shadow-[0_0_25px_rgba(236,72,153,0.3)] animate-pulse' 
            : 'bg-slate-900 border-slate-800'
        }`}
        style={rgbEnabled ? { 
          borderImage: 'linear-gradient(to right, #ec4899, #8b5cf6, #06b6d4, #10b981) 1',
          borderWidth: '2px',
          borderStyle: 'solid'
        } : {}}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] bg-pink-500/10 border border-pink-500/20 text-pink-400 font-sans tracking-widest px-2.5 py-0.5 rounded-full uppercase font-black animate-pulse flex items-center gap-1.5 w-fit">
              <Sparkles className="h-3.5 w-3.5 animate-spin" /> GAMING CHROMA RGB MODE
            </span>
            <h2 className="text-sm font-sans font-black text-slate-100 uppercase tracking-widest flex items-center gap-2">
              KÍCH HOẠT QUANG PHỔ LED RGB TRUYỀN THÔNG CỰC ĐỘ
            </h2>
            <p className="text-[11px] text-slate-400 font-sans">
              Đồng bộ bộ chuyển đổi vòm tín hiệu, chạy luồng sáng lấp lánh neon chuyển đổi sắc màu LED RGB rực sáng dọc lều chỉ huy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => { sfx.playClick(); setRgbEnabled(!rgbEnabled); }}
            className={`py-2 px-6 rounded-xl font-sans text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center gap-2 ${
              rgbEnabled 
                ? 'bg-gradient-to-r from-pink-500 via-indigo-500 to-cyan-500 text-slate-950 font-extrabold rotate-3' 
                : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Zap className={`h-4 w-4 ${rgbEnabled ? 'animate-bounce text-slate-950' : 'text-amber-500'}`} />
            <span>{rgbEnabled ? 'ĐANG BẬT SPECTRA LED ⚡' : 'BẬT MÀU GAMING RGB'}</span>
          </button>
        </div>
      </div>

      {/* Primary tab switcher */}
      <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-850/80 max-w-sm">
        <button
          onClick={() => { sfx.playClick(); setActiveSubTab('lake'); }}
          className={`flex-1 py-2 px-3 text-xs font-black rounded-xl uppercase tracking-wide cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
            activeSubTab === 'lake'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Anchor className="h-3.5 w-3.5" />
          <span>Hồ Câu Bão Táp</span>
        </button>
        <button
          onClick={() => { sfx.playClick(); setActiveSubTab('aquarium'); }}
          className={`flex-1 py-2 px-3 text-xs font-black rounded-xl uppercase tracking-wide cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
            activeSubTab === 'aquarium'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Trophy className="h-3.5 w-3.5" />
          <span>Sách Kỷ Lục Săn Cá VN</span>
        </button>
      </div>

      {activeSubTab === 'lake' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main simulator screen: Left side 7 columns */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden p-6 relative flex flex-col items-center justify-center min-h-[29rem] shadow-xl">
            {/* Water dynamic underwater visual radar background */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/60 to-indigo-950/70 pointer-events-none z-0"></div>
            
            {/* Particle floating bubbles */}
            <div className="absolute left-12 bottom-6 h-3 w-3 bg-cyan-400/20 rounded-full animate-bounce pointer-events-none"></div>
            <div className="absolute right-16 top-24 h-5 w-5 bg-cyan-400/10 rounded-full animate-pulse pointer-events-none"></div>

            {/* Float visual skill status alert */}
            <AnimatePresence>
              {skillProcName && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="absolute top-4 z-20 px-4 py-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-slate-950 font-black text-xs rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 animate-spin" />
                  <span>KÍCH HOẠT: {skillProcName}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* IDLE STATE */}
            {gameState === 'idle' && (
              <div className="text-center space-y-6 z-10 max-w-sm py-8">
                <div className="mx-auto h-20 w-20 bg-slate-955 border border-slate-800 rounded-full flex items-center justify-center text-cyan-400 shadow-inner relative">
                  <Fish className="h-10 w-10 animate-bounce" />
                  <Anchor className="absolute -bottom-1 -right-1 h-6 w-6 text-emerald-400 bg-slate-950 p-1.5 rounded-full border border-slate-800" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-sans font-black text-slate-200 uppercase tracking-widest text-md leading-none">VŨ QUYỂN HỒ ĐẦM LẦY SÂU</h3>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                    Sóng viễn thông phát hiện thủy hải dồi dào dốc đứng thung lũng. Tiêu hao **1 mồi câu** và **15 lượng thể lực** mỗi lượt câu. Cá sừng ở hồ cực kỳ khỏe và có khả năng công kích cước câu!
                  </p>
                </div>

                <div className="p-3.5 bg-slate-950/70 border border-slate-850 rounded-2xl flex items-center justify-around text-center">
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block uppercase">KHO MỒI CÂU</span>
                    <span className={`text-sm font-sans font-black font-mono ${baitCount > 0 ? 'text-teal-400' : 'text-rose-400'}`}>
                      {baitCount} cái
                    </span>
                  </div>
                  <div className="h-8 w-px bg-slate-800"></div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block uppercase">THỂ LỰC HIỆN TẠI</span>
                    <span className={`text-sm font-sans font-black font-mono ${character.energy >= 15 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {character.energy.toFixed(0)}/100
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch w-full pt-1">
                  {baitCount > 0 ? (
                    <button
                      type="button"
                      onClick={handleStartCasting}
                      className="flex-1 py-3 px-6 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-95 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all transform active:scale-97"
                    >
                      <Anchor className="h-4 w-4 shrink-0" />
                      <span>Quăng Cần Sinh Tồn 🎣</span>
                    </button>
                  ) : (
                    <div className="flex-1 space-y-2">
                      <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-sans flex items-start gap-1.5">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Xin lỗi! Bạn không còn Mồi Câu Thảo Dược. Hãy đào xới đất tìm sâu lấp hoặc chế tạo ở Workbench!</span>
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleDigForBait}
                          className="flex-1 py-2 px-4 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-black text-xs rounded-xl uppercase tracking-wide cursor-pointer flex items-center justify-center gap-1"
                        >
                          <TrendingUp className="h-3.5 w-3.5 text-amber-500" />
                          <span>Đào bới sỏi tìm sâu (-10 Energy)</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CASTING STATE (PING PONG BAR) */}
            {gameState === 'casting' && (
              <div className="text-center space-y-6 z-10 w-full max-w-sm">
                <div className="space-y-1">
                  <h3 className="font-sans font-black text-xs tracking-widest text-emerald-400 uppercase">CĂN CHỈNH SỨC VUNG</h3>
                  <p className="text-[11px] text-slate-400 font-sans">
                    Nhấp nút phát lực khi vòm cước câu hướng trúng mức tối đa (MAX) để gia tăng may mắn dò trúng Cá Hồi Hoàng Kim.
                  </p>
                </div>

                <div className="relative h-12 bg-slate-950/90 rounded-2xl border border-slate-800 flex items-center px-4">
                  {/* Gauge background indicators */}
                  <div className="absolute right-4 top-2 bottom-2 w-16 bg-gradient-to-r from-red-500/20 to-red-600/30 rounded border border-red-500/10 flex items-center justify-center">
                    <span className="text-[8px] text-red-400 font-mono font-black font-sans uppercase">EPIC ZONE</span>
                  </div>

                  {/* Movable hook pointer */}
                  <div 
                    className="absolute h-8 w-1 bg-cyan-400 rounded transition-all duration-75 flex items-center justify-center"
                    style={{ left: `${castPower}%` }}
                  >
                    <div className="h-4 w-4 bg-cyan-400 rounded-full filter blur-sm"></div>
                    <Anchor className="h-6 w-6 text-cyan-300 absolute -bottom-7 shrink-0 animate-bounce" />
                  </div>
                </div>

                <div className="flex justify-between text-[9px] text-slate-500 font-mono uppercase tracking-wider px-2">
                  <span>Yếu sỏi (0)</span>
                  <span>Trung bình (50)</span>
                  <span className="text-red-400">Thần sỏi MAX (100)</span>
                </div>

                <button
                  type="button"
                  onClick={handleReleaseCast}
                  className="w-full py-3 px-5 bg-gradient-to-r from-emerald-500 to-teal-555 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-97"
                >
                  <span>BUÔNG CẦN THOÁT NGAY! 🎣</span>
                </button>
              </div>
            )}

            {/* BITE WAITING STATE */}
            {gameState === 'bite_waiting' && (
              <div className="text-center space-y-6 z-10 max-w-sm py-12 animate-pulse">
                <div className="mx-auto h-20 w-20 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center relative">
                  <div className="absolute -inset-2 bg-cyan-500/10 rounded-full animate-ping"></div>
                  <Droplet className="h-10 w-10 text-cyan-400 animate-bounce" />
                </div>

                <div className="space-y-2">
                  <h3 className="font-sans font-black text-xs tracking-widest text-cyan-400 uppercase">ĐANG ĐỢI CÁ ĐỚP MỒI</h3>
                  <p className="text-[11px] text-slate-400 font-sans italic leading-relaxed">
                    Móc câu phát ra tín hiệu vô tuyến đặc biệt vùng đầm lầy... Hãy chú ý lắng tai tiếng bọt, chuẩn bị tinh thần tột bực dốc sức chiến đấu!
                  </p>
                </div>
              </div>
            )}

            {/* FIGHTING MODE STATE */}
            {gameState === 'fighting' && activeFish && (
              <div className="w-full z-10 space-y-6">
                {/* Header Stats battle */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  {/* Fish name and danger level */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9.5px] uppercase font-black px-2 py-0.5 rounded border ${
                        activeFish.rarity === 'common' ? 'bg-slate-950 border-slate-800 text-slate-400' :
                        activeFish.rarity === 'uncommon' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        activeFish.rarity === 'rare' ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' :
                        'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse font-extrabold'
                      }`}>
                        {activeFish.rarity}
                      </span>
                      <h4 className="font-sans font-black text-sm text-slate-100 uppercase tracking-widest">
                        {activeFish.vietnameseName}
                      </h4>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed max-w-sm italic">
                      &quot;{activeFish.description}&quot;
                    </p>
                  </div>

                  {/* tension & sanity attributes info */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[8px] text-slate-500 font-bold block uppercase">SKILL PROC CHANCE</span>
                      <span className="text-xs font-mono font-black text-amber-500">
                        {Math.round((0.15 + character.skills.survival * 0.05) * 100)}% proc
                      </span>
                    </div>
                  </div>
                </div>

                {/* HP Bars / Interactive battlefield Gauges */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Fish stamina (HEALTH of fish) */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-rose-400 flex items-center gap-1 uppercase tracking-wider text-[10px]">
                        <Heart className="h-3 w-3 shrink-0 animate-pulse" /> Stamina cá kháng cự
                      </span>
                      <span className="font-mono text-slate-200 font-extrabold text-xs">{fishStamina}/{activeFish.maxStamina}</span>
                    </div>

                    <div className="bg-slate-900 h-3 rounded-full border border-slate-800/80 overflow-hidden p-0.5">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          isRaged ? 'bg-gradient-to-r from-orange-500 to-red-600 animate-pulse' : 'bg-gradient-to-r from-rose-500 to-red-500'
                        }`}
                        style={{ width: `${(fishStamina / activeFish.maxStamina) * 100}%` }}
                      ></div>
                    </div>
                    
                    <div className="flex items-center justify-between text-[8px] text-slate-500 font-mono">
                      <span>Kiên nhẫn (0)</span>
                      <span>Sức bền tối đa</span>
                    </div>
                  </div>

                  {/* Wire Tension (INTEGRITY of line hook) */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-cyan-400 flex items-center gap-1 uppercase tracking-wider text-[10px]">
                        <Shield className="h-3 w-3 shrink-0" /> Độ bền cối cước câu
                      </span>
                      <span className="font-mono text-slate-200 font-extrabold text-xs">{hookTension}/100</span>
                    </div>

                    <div className="bg-slate-900 h-3 rounded-full border border-slate-800/80 overflow-hidden p-0.5">
                      <div 
                        className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${hookTension}%` }}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between text-[8px] text-slate-500 font-mono">
                      <span className="text-red-400 font-black">🔥 ĐỨT DÂY (0)</span>
                      <span>Chắc nịch (100)</span>
                    </div>
                  </div>
                </div>

                {/* Main Fishing Interactive Combat Panel Controls */}
                <div className="space-y-4">
                  {/* Row 1: Attack & Relax main triggers */}
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleActionReel}
                      className="flex-1 py-3 px-4 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-97"
                    >
                      <Sword className="h-4 w-4 shrink-0" />
                      <span>Giật Kéo Cước (Tấn Công)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleActionRelax}
                      className="flex-1 py-3 px-4 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 text-cyan-400 font-black text-xs rounded-xl uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-97"
                    >
                      <Shield className="h-4 w-4 shrink-0" />
                      <span>Thủ / Nhả Dây (Khôi Phục)</span>
                    </button>
                  </div>

                  {/* Row 2: Player Attributes-Unlocked Active Combat Spells */}
                  <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-slate-850 space-y-2.5">
                    <div className="flex items-center gap-1.5 border-b border-slate-900 pb-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      <span className="text-[9.5px] text-slate-400 font-sans font-black uppercase tracking-wider">CHƯƠNG TRÌNH PHẦN MỀM ACTIVE SKILL SINH TỒN TRÊN MÙA</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={electricCD > 0}
                        onClick={handleCastLightning}
                        className={`p-2.5 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                          electricCD > 0
                            ? 'bg-slate-920 border-slate-900/65 text-slate-500 cursor-not-allowed opacity-50'
                            : 'bg-indigo-950/40 border-indigo-500/20 text-indigo-400 hover:bg-indigo-900/30'
                        }`}
                      >
                        <Zap className="h-5 w-5 mb-1 text-yellow-400 animate-pulse" />
                        <span className="text-[9px] font-bold block uppercase leading-none font-sans">Lưới Điện Sét</span>
                        <span className="text-[7.5px] text-slate-500 block mt-1 font-mono">
                          {electricCD > 0 ? `Chờ ${electricCD} lượt` : 'Gây 45 sát hại'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={cryoCD > 0}
                        onClick={handleCastCryo}
                        className={`p-2.5 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                          cryoCD > 0
                            ? 'bg-slate-920 border-slate-900/65 text-slate-500 cursor-not-allowed opacity-50'
                            : 'bg-sky-950/40 border-sky-500/20 text-sky-400 hover:bg-sky-900/30'
                        }`}
                      >
                        <Compass className="h-5 w-5 mb-1 text-sky-400" />
                        <span className="text-[9px] font-bold block uppercase leading-none font-sans">Cryo Băng Tê</span>
                        <span className="text-[7.5px] text-slate-500 block mt-1 font-mono">
                          {cryoCD > 0 ? `Chờ ${cryoCD} lượt` : '-25 Stamina, +15 cước'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={titaniumCD > 0}
                        onClick={handleCastTitanium}
                        className={`p-2.5 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                          titaniumCD > 0
                            ? 'bg-slate-920 border-slate-900/65 text-slate-500 cursor-not-allowed opacity-50'
                            : 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400 hover:bg-emerald-900/30'
                        }`}
                      >
                        <ShieldAlert className="h-5 w-5 mb-1 text-emerald-400" />
                        <span className="text-[9px] font-bold block uppercase leading-none font-sans">Quấn Thép Co</span>
                        <span className="text-[7.5px] text-slate-500 block mt-1 font-mono">
                          {titaniumCD > 0 ? `Chờ ${titaniumCD} lượt` : 'Kéo đầy 100% cước'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CELEBRATION (VICTORY WIN STATE) */}
            {gameState === 'celebration' && activeFish && (
              <div className="text-center space-y-6 z-10 max-w-sm py-8 anim-slide-up">
                <div className="relative inline-block">
                  <div className="absolute -inset-4 bg-emerald-500/15 rounded-full blur-xl animate-ping opacity-75"></div>
                  <div className="mx-auto h-20 w-20 bg-slate-950 border border-emerald-400 rounded-2xl flex items-center justify-center text-emerald-400">
                    <Trophy className="h-10 w-10 animate-bounce" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9.5px] bg-emerald-500/10 text-emerald-400 font-sans tracking-widest px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-black uppercase inline-block">
                    KẾT QUẢ QUÉT: VICTORY 🏆
                  </span>
                  <h3 className="font-sans font-black text-slate-100 uppercase tracking-wider text-md leading-none">
                    TÓM GỌN {activeFish.vietnameseName.toUpperCase()}!
                  </h3>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                    Độ dẻo sỏi của cá bị tơ cước uốn lượn phong bế mệt rã rời. Cá đã được xếp lên hòm hành lý, mở thêm EXP nâng cấp thực địa dồi dào!
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500 block">Vật phẩm lưu kho:</span>
                    <span className="text-teal-400 font-sans font-black uppercase">
                      +{activeFish.rewardQty}x {activeFish.rewardItemId.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500 block">Độ tu vi (EXP):</span>
                    <span className="text-emerald-400 font-bold block">+{activeFish.expReward} EXP</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { sfx.playClick(); setGameState('idle'); }}
                  className="w-full py-3 px-5 bg-gradient-to-r from-emerald-500 to-teal-555 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform transform active:scale-97"
                >
                  <span>Thu cần, chuẩn bị mồi mới 🌌</span>
                </button>
              </div>
            )}

            {/* FAILURE STATE */}
            {gameState === 'failure' && (
              <div className="text-center space-y-6 z-10 max-w-sm py-8 animate-fade-in">
                <div className="mx-auto h-20 w-20 bg-slate-950 border border-rose-500 rounded-3xl flex items-center justify-center text-rose-500">
                  <ShieldAlert className="h-10 w-10 animate-pulse" />
                </div>

                <div className="space-y-2">
                  <span className="text-[9.5px] bg-rose-500/10 text-rose-400 font-sans tracking-widest px-2.5 py-0.5 rounded-full border border-rose-500/20 font-black uppercase inline-block">
                    CÁCH BIỆT THỰC ĐỊA: ĐỨT DÂY 💔
                  </span>
                  <h3 className="font-sans font-black text-slate-100 uppercase tracking-widest text-md leading-none">
                    MÓC CÂU BỊ BẺ VỠ VỤN!
                  </h3>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                    Sức quẫy đuôi tàn bạo dốc mỏ thung lũng vượt ngưỡng chịu đựng 100% của tơ cước. Bạn để cá bơi thoát, bắp tay mệt mỏi tiêu hao thể lực.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => { sfx.playClick(); setGameState('idle'); }}
                  className="w-full py-3 px-5 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-black text-xs rounded-xl uppercase tracking-wider cursor-pointer"
                >
                  <span>Làm lượt câu mới bản lĩnh</span>
                </button>
              </div>
            )}
          </div>

          {/* Combat Log Terminal Monitor & RPG Stats Display: Right side 5 columns */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Visual RPG Attribute block */}
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <div className="p-2 bg-indigo-500/15 text-indigo-400 rounded-xl border border-indigo-500/10">
                  <Trophy className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[8px] text-slate-500 block font-bold uppercase tracking-wider leading-none">PHÂN HỆ TRUY CẬP</span>
                  <h3 className="font-sans font-black text-xs text-slate-200 uppercase tracking-wider leading-none mt-0.5">
                    THUỘC TÍNH BẢN THÂN RPG
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 text-xs font-sans">
                {[
                  { name: 'Gom nhặt (Gather)', val: character.skills.gathering, desc: 'Tăng sát thương móc bẫy cá' },
                  { name: 'Cố đúc (Crafting)', val: character.skills.crafting, desc: 'Giảm tích năng lượng đứt dây' },
                  { name: 'Xây dựng (Construction)', val: character.skills.construction, desc: 'Tăng sức hồi cước chủ động' },
                  { name: 'Thực cảnh (Survival)', val: character.skills.survival, desc: 'Tăng tỉ lệ proc Skill ẩn thăng thiên' }
                ].map(att => (
                  <div key={att.name} className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-850/60 text-slate-300 relative overflow-hidden">
                    <span className="text-[10px] text-slate-500 font-black block uppercase tracking-wide leading-none">{att.name}</span>
                    <span className="text-md font-sans font-black text-indigo-400 font-semibold block mt-1 tracking-widest">CẤP {att.val}</span>
                    <span className="text-[7.5px] text-slate-450 mt-1 block leading-tight">{att.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Combat Feed Terminal */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-3xl flex flex-col h-72 shadow-2xl relative overflow-hidden">
              {/* Terminal glass reflection */}
              <div className="absolute top-0 right-0 left-0 h-8 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none"></div>

              <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-3 shrink-0">
                <span className="text-[9px] text-emerald-400 font-mono font-black tracking-widest flex items-center gap-1.5 uppercase">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  MÁY THU PHÁT THÔNG TIN CÂU SÓNG NGẦM
                </span>
                <span className="text-[8px] text-slate-500 font-mono">CHANNEL: 104.9 MHz</span>
              </div>

              {/* Logger messages */}
              <div className="flex-1 overflow-y-auto font-mono text-[9px] text-slate-400 space-y-2 pr-1 select-text scrollbar-thin">
                {combatLogs.length === 0 ? (
                  <p className="text-slate-600 italic">📟 Chờ quăng móc câu để dò dòng từ trường đập nước hồ sâu...</p>
                ) : (
                  combatLogs.map((log, index) => {
                    // Check highlights
                    const isAlert = log.includes('🚨') || log.includes('⚠️');
                    const isSuccess = log.includes('🎉') || log.includes('🎁');
                    const isAttack = log.includes('⚔️') || log.includes('💥');
                    const isHealing = log.includes('🟢') || log.includes('🛡️');
                    const isProc = log.includes('🌟');

                    return (
                      <p 
                        key={index} 
                        className={`leading-relaxed border-l-2 pl-2 ${
                          isAlert ? 'border-amber-500/70 text-amber-400 font-bold bg-amber-500/5' :
                          isSuccess ? 'border-emerald-500/70 text-emerald-400 font-black' :
                          isAttack ? 'border-rose-500/70 text-rose-450' :
                          isHealing ? 'border-cyan-500/70 text-cyan-400' :
                          isProc ? 'border-yellow-400 text-yellow-300 font-bold' :
                          'border-slate-800 text-slate-400'
                        }`}
                        dangerouslySetInnerHTML={{ __html: log.replace(/\*\*(.*?)\*\*/g, '<b class="text-slate-200 uppercase font-black">$1</b>') }}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'aquarium' && (
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-6 shadow-xl">
          <div className="space-y-1">
            <h3 className="font-sans font-black text-xs tracking-widest text-emerald-400 uppercase">SỔ THỰC ĐỊA SĂN CÁ THUNG LŨNG</h3>
            <p className="text-[11px] text-slate-400 font-sans">
              Danh sách theo dõi số lượng mẫu cá phóng xạ đã tước đoạt thành công từ lòng đầm lầy sâu. Cấp bậc gặt hái mẫu tiêu bản phục vụ nghiên cứu Eco-HQ.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {FISH_SPECIES.map(fish => {
              const matched = caughtFishLog.find(c => c.id === fish.id);
              const count = matched ? matched.qty : 0;

              return (
                <div key={fish.id} className="p-4 bg-slate-950 rounded-2xl border border-slate-850 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                        fish.rarity === 'common' ? 'bg-slate-920 border-slate-800 text-slate-500' :
                        fish.rarity === 'uncommon' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        fish.rarity === 'rare' ? 'bg-purple-500/10 border-purple-500/20 text-purple-400' :
                        'bg-amber-500/10 border-amber-500/12 text-amber-400 font-extrabold animate-pulse'
                      }`}>
                        {fish.rarity.toUpperCase()}
                      </span>
                      
                      <div className="flex items-center gap-1 font-mono text-[9px] text-slate-500">
                        <span>Đã Câu:</span>
                        <span className="text-slate-100 font-bold">{count} con</span>
                      </div>
                    </div>

                    <h4 className="font-sans font-black text-xs text-slate-100 uppercase tracking-widest flex items-center gap-1.5">
                      <Fish className={`h-4 w-4 shrink-0 ${count > 0 ? 'text-teal-400' : 'text-slate-655'}`} />
                      <span>{fish.vietnameseName}</span>
                    </h4>

                    <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                      {fish.description}
                    </p>
                  </div>

                  <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-850 space-y-1 text-[9px] font-mono">
                    <div className="flex items-center justify-between text-slate-450">
                      <span>Độ Khoẻ (Stamina):</span>
                      <span className="text-slate-200 font-bold">{fish.maxStamina} HP</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-450">
                      <span>Hiệu quả mồi:</span>
                      <span className="text-teal-400">-1 Bait/Attempt</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
