import React, { useState, useEffect } from 'react';
import { ItemId, PeerPlayer, CharacterStats } from '../types/survival';
import { GAME_ITEMS } from '../data/recipes';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radio, 
  Users, 
  ArrowLeftRight, 
  Send, 
  Wifi, 
  SlidersHorizontal, 
  Trophy,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface MultiplayerRadioProps {
  inventory: { itemId: ItemId; quantity: number }[];
  daysSurvived: number;
  stats: CharacterStats;
  onTradeAction: (giveItem: ItemId, giveQty: number, receiveItem: ItemId, receiveQty: number) => void;
}

export const MultiplayerRadio: React.FC<MultiplayerRadioProps> = ({
  inventory,
  daysSurvived,
  stats,
  onTradeAction
}) => {
  const [activeTab, setActiveTab] = useState<'radio_chat' | 'trading_hub' | 'leaderboard' | 'ai_oracle'>('radio_chat');
  const [chatMessages, setChatMessages] = useState<{ sender: string; text: string; time: string; avatarColor: string }[]>([
    { sender: 'Lữ_Khách_Việt', text: 'Vừa hoàn thành báo cáo coding React, nâng hẳn 1 cấp đúc gỉ sắt!', time: '13:30', avatarColor: 'bg-indigo-500' },
    { sender: 'BuiphuAn29', text: 'Có ai thừa Gỗ khô không? Cho tớ xin ít đổi lấy Lõi Lọc Nước với!', time: '13:32', avatarColor: 'bg-emerald-500 animate-pulse' },
    { sender: 'Sát_Thời_Tiết', text: 'Coi chừng! Có một cơn Bão Acid điện từ chuẩn bị quét thung lũng đấy, gia cố cabin lẹ đi...', time: '13:34', avatarColor: 'bg-rose-500' },
  ]);
  const [typedMsg, setTypedMsg] = useState<string>('');

  const [oracleHistory, setOracleHistory] = useState<{ role: 'user' | 'assistant'; text: string; time: string }[]>([
    { role: 'assistant', text: '...Tín hiệu kết nối ổn định... Chào mừng thợ thám cỏ trở lại tần số khẩn cấp của Eco-HQ. Nhập câu hỏi hoặc yêu cầu cứu trợ chiến lược ngay tại đây dể hệ thống AI tư vấn dựa theo thể trạng vật phẩm của bạn.', time: 'Đã nhận' }
  ]);
  const [typedOracle, setTypedOracle] = useState<string>('');
  const [isOracleLoading, setIsOracleLoading] = useState<boolean>(false);

  const handleSendOracle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedOracle.trim() || isOracleLoading) return;

    sfx.playClick();
    const userMsg = typedOracle;
    setOracleHistory(prev => [
      ...prev,
      { role: 'user', text: userMsg, time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }
    ]);
    setTypedOracle('');
    setIsOracleLoading(true);

    try {
      const response = await fetch('/api/oracle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          stats,
          inventory,
          daysSurvived
        })
      });
      const data = await response.json();
      
      if (response.ok) {
        setOracleHistory(prev => [
          ...prev,
          { role: 'assistant', text: data.text, time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }
        ]);
        sfx.playLevelUp();
      } else {
        setOracleHistory(prev => [
          ...prev,
          { role: 'assistant', text: `...Lỗ hổng tín hiệu... Không thể kết kết đàm phán máy chủ Oracle. Vui lòng kiểm tra lại cấu hình phím bí mật GEMINI_API_KEY trong tab Settings > Secrets. Chi tiết lỗi: ${data.error || 'Unknown error'}`, time: 'Hỏng' }
        ]);
        sfx.playAlert();
      }
    } catch (err: any) {
      setOracleHistory(prev => [
        ...prev,
        { role: 'assistant', text: `...Tần số bị đứt quãng đoạn... Không thể giải mã cứu hộ. Vui lòng kiểm tra lại kết nối mạng cơ cấu. Chi tiết: ${err.message}`, time: 'Hỏng' }
      ]);
      sfx.playAlert();
    } finally {
      setIsOracleLoading(false);
    }
  };

  // Simulated peer traders with dynamic trade ratios
  const peerTraders: PeerPlayer[] = [
    {
      id: 'trade_1',
      name: 'BuiphuAn29 (Thợ Săn Quả)',
      avatarColor: 'bg-emerald-500',
      status: 'Cần Lương Khô dư dật',
      stats: { daysSurvived: 14, baseScore: 420 },
      offersItem: 'berry',
      offersQty: 5,
      wantsItem: 'wood',
      wantsQty: 3
    },
    {
      id: 'trade_2',
      name: 'Thương Nhân Sắt Vụn',
      avatarColor: 'bg-yellow-500',
      status: 'Khai thác mỏ thâm sâu',
      stats: { daysSurvived: 25, baseScore: 890 },
      offersItem: 'iron_ore',
      offersQty: 2,
      wantsItem: 'stone',
      wantsQty: 6
    },
    {
      id: 'trade_3',
      name: 'Kỹ Sư Quạ Đen',
      avatarColor: 'bg-indigo-500',
      status: 'Tái chế bảng mạch phế',
      stats: { daysSurvived: 32, baseScore: 1200 },
      offersItem: 'electronic_circuit',
      offersQty: 1,
      wantsItem: 'copper_wire',
      wantsQty: 4
    }
  ];

  const handlePostTrade = (trade: PeerPlayer) => {
    const playerCarryQty = inventory.find(i => i.itemId === trade.wantsItem)?.quantity || 0;
    if (playerCarryQty < trade.wantsQty) {
      sfx.playAlert();
      alert('Không chất đủ tài nguyên trong rương để trao đổi thương vụ này!');
      return;
    }

    sfx.playCrafting();
    onTradeAction(trade.wantsItem, trade.wantsQty, trade.offersItem, trade.offersQty);
    alert(`Giao thoa thành công: Trút ${trade.wantsQty} ${trade.wantsItem.toUpperCase()} nhận ${trade.offersQty} ${trade.offersItem.toUpperCase()} từ ${trade.name}!`);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMsg.trim()) return;

    sfx.playClick();
    setChatMessages(prev => [
      ...prev,
      { sender: 'Bạn (Survivor)', text: typedMsg, time: 'Vừa xong', avatarColor: 'bg-emerald-400 border border-white/20 font-bold' }
    ]);
    setTypedMsg('');

    // Trigger funny reply from companion bots after 1.5 seconds
    setTimeout(() => {
      const botsReplies = [
        "Mạnh mẽ lắm bạn hiền! Cứ lập kế hoạch Workspace là sương gió tan ngay tắp lự.",
        "Chào mừng gia nhập câu lạc bộ bão tuyết hoang mạc nhé!",
        "Chế lò lửa trại gấp để thắp sưởi toàn trại đi bạn ơi!"
      ];
      const randomBot = peerTraders[Math.floor(Math.random() * peerTraders.length)];
      setChatMessages(prev => [
        ...prev,
        { sender: randomBot.name.split(' ')[0], text: botsReplies[Math.floor(Math.random() * botsReplies.length)], time: 'Vừa xong', avatarColor: randomBot.avatarColor }
      ]);
      sfx.playLevelUp();
    }, 1500);
  };

  const getItemVietnameseName = (id: ItemId) => {
    const item = GAME_ITEMS.find(i => i.id === id);
    return item ? item.vietnameseName : id;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Radio settings sidebar on left */}
      <div className="xl:col-span-4 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <Radio className="h-5 w-5 text-emerald-400 animate-pulse" />
            <h3 className="font-sans font-bold text-lg text-slate-100 uppercase tracking-wide">Trạm Radio Sóng Ngắn</h3>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => { sfx.playClick(); setActiveTab('radio_chat'); }}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold font-sans flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'radio_chat' 
                  ? 'bg-emerald-500 text-slate-950 font-black' 
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-850'
              }`}
            >
              <span className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" /> Kênh Cứu Hộ Đêm Sương
              </span>
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
            </button>

            <button
              onClick={() => { sfx.playClick(); setActiveTab('ai_oracle'); }}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold font-sans flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'ai_oracle' 
                  ? 'bg-indigo-500 text-slate-100 font-extrabold shadow-indigo-500/25 shadow-lg border border-indigo-400/30' 
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-850'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400 animate-bounce" /> 📡 TRUYỀN TIN ECO-HQ (AI ORACLE)
              </span>
              <span className="font-mono text-[9px] bg-indigo-500/10 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20 shadow-inner animate-pulse">LIVE</span>
            </button>

            <button
              onClick={() => { sfx.playClick(); setActiveTab('trading_hub'); }}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold font-sans flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'trading_hub' 
                  ? 'bg-emerald-500 text-slate-950 font-black' 
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-850'
              }`}
            >
              <span className="flex items-center gap-2">
                <ArrowLeftRight className="h-4 w-4" /> Bảng Giao Dịch Liên Minh
              </span>
              <span className="font-mono text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">3 Deals</span>
            </button>

            <button
              onClick={() => { sfx.playClick(); setActiveTab('leaderboard'); }}
              className={`w-full py-3 px-4 rounded-xl text-xs font-bold font-sans flex items-center justify-between transition-colors cursor-pointer ${
                activeTab === 'leaderboard' 
                  ? 'bg-emerald-500 text-slate-950 font-black' 
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-850'
              }`}
            >
              <span className="flex items-center gap-2">
                <Trophy className="h-4 w-4" /> Xếp Hạng Kỳ Cựu Survived
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Bảng mở</span>
            </button>
          </div>
        </div>

        {/* Global connection status badge */}
        <div className="mt-4 p-3.5 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Wifi className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span className="font-sans text-slate-350">Trạng thái: <strong>Trực Tuyến (Sim)</strong></span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Sóng ID: 154.5 MHz</span>
        </div>
      </div>

      {/* Main active frequency hub panel on right */}
      <div className="xl:col-span-8 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between min-h-[22rem]">
        <AnimatePresence mode="wait">
          {activeTab === 'radio_chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full justify-between gap-4"
            >
              {/* Chat messages log */}
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1 flex-1">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <div className={`h-8 w-8 rounded-xl flex items-center justify-center text-xs font-black text-white ${msg.avatarColor} shrink-0`}>
                      {msg.sender[0]}
                    </div>
                    <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-855 text-xs flex-1">
                      <div className="flex justify-between items-center mb-1 text-slate-450 font-sans text-[10px]">
                        <span className="font-bold text-slate-300">{msg.sender}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="text-slate-200 leading-relaxed font-sans">{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Typed Message sending bar */}
              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nhập nội dung tìm người bạn chung..."
                  value={typedMsg}
                  onChange={(e) => setTypedMsg(e.target.value)}
                  className="flex-1 p-2.5 bg-slate-950 border border-slate-800 hover:border-slate-755 focus:border-emerald-500 outline-none text-xs rounded-xl font-sans text-slate-200 placeholder:text-slate-650"
                  required
                />
                <button
                  type="submit"
                  className="p-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'ai_oracle' && (
            <motion.div
              key="oracle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full justify-between gap-4"
            >
              <div className="text-[11px] text-indigo-300 font-bold bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-xl">
                ⚙️ HỆ THỐNG TRUYỀN TIN ECO-HQ ĐÃ KẾT NỐI: Chỉ số thể trạng hiện tại (Máu: {stats.health}%, Đói: {stats.hunger}%, Nước: {stats.hydration}%, Năng lượng: {stats.energy}%) và danh sách vật phẩm trong hòm đã được mã hóa tự động để Trụ sở Phân tích đưa ra chỉ dụ chế tạo, sinh tồn chính xác nhất.
              </div>

              {/* Chat messages log */}
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1 flex-1 bg-slate-950/60 p-3.5 rounded-xl border border-slate-850 font-mono">
                {oracleHistory.map((msg, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start">
                    <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded text-center shrink-0 ${msg.role === 'user' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10' : 'bg-indigo-550/30 text-indigo-300 border border-indigo-500/20'}`}>
                      {msg.role === 'user' ? 'SURVIVOR' : 'ECO_TRANS_CORE'}
                    </span>
                    <div className="text-xs text-slate-300 leading-relaxed font-sans">
                      <p>{msg.text}</p>
                      <span className="text-[8px] text-slate-500 font-mono italic block mt-1">{msg.time}</span>
                    </div>
                  </div>
                ))}

                {isOracleLoading && (
                  <div className="flex gap-2.5 items-center text-xs text-indigo-400 animate-pulse font-mono py-1.5 border-t border-slate-900">
                    <span className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/10 px-1.5 py-0.5 rounded uppercase font-bold text-[9px]">SOLVING...</span>
                    <span>Đang giải mã sóng trung năng từ thung lũng...</span>
                  </div>
                )}
              </div>

              {/* Typed Message sending bar */}
              <form onSubmit={handleSendOracle} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Hỏi Oracle mẹo sinh tồn, cách chế tạo đồ thích hợp hoặc ứng phó khí hậu..."
                  value={typedOracle}
                  onChange={(e) => setTypedOracle(e.target.value)}
                  className="flex-1 p-2.5 bg-slate-950 border border-slate-800 hover:border-slate-755 focus:border-indigo-500 outline-none text-xs rounded-xl font-sans text-slate-200 placeholder:text-slate-600"
                  disabled={isOracleLoading}
                  required
                />
                <button
                  type="submit"
                  disabled={isOracleLoading}
                  className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-colors cursor-pointer disabled:bg-slate-800 disabled:text-slate-500"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'trading_hub' && (
            <motion.div
              key="trade"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              <div className="text-[11px] text-slate-450 mb-2 italic">
                *Tận dụng kho hàng thô để đổi ngang sang các thiết bị hoặc lương phẩm của lữ khách vùng biên cương.
              </div>

              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {peerTraders.map(trade => {
                  const playerCarry = inventory.find(i => i.itemId === trade.wantsItem)?.quantity || 0;
                  const satisfied = playerCarry >= trade.wantsQty;

                  return (
                    <div key={trade.id} className="p-3 bg-slate-950/80 rounded-xl border border-slate-850 flex items-center justify-between text-xs gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-xl ${trade.avatarColor} flex items-center justify-center text-xs font-black text-white`}>
                          Tr
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-200">{trade.name}</h4>
                          <p className="text-[10px] text-slate-500">{trade.status} | Khảo nghiệm: Thứ {trade.stats.daysSurvived} ngày sinh sống</p>
                        </div>
                      </div>

                      {/* Barter mechanics interface */}
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-rose-400 font-mono">Bán: {trade.wantsQty} x {getItemVietnameseName(trade.wantsItem)}</div>
                          <div className="text-emerald-400 font-mono font-black mt-0.5">Nhận: {trade.offersQty} x {getItemVietnameseName(trade.offersItem)}</div>
                        </div>

                        <button
                          onClick={() => handlePostTrade(trade)}
                          className={`py-1.5 px-3.5 rounded-lg text-[10px] font-black cursor-pointer uppercase transition-all ${
                            satisfied 
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' 
                              : 'bg-slate-900 text-slate-505 border border-slate-800 cursor-not-allowed'
                          }`}
                          disabled={!satisfied}
                        >
                          Đổi quà
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'leaderboard' && (
            <motion.div
              key="leader"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-2"
            >
              <div className="text-[11px] text-slate-455 mb-2 uppercase font-bold tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-yellow-400 animate-pulse" /> Bảng Vinh Danh Survivor Khắp Thung Lũng
              </div>

              <div className="space-y-1.5">
                <div className="grid grid-cols-12 p-2 bg-slate-950 rounded bg-opacity-40 text-[10px] font-bold text-slate-400 uppercase font-mono">
                  <span className="col-span-1">Xếp</span>
                  <span className="col-span-5">Tên nhân tài</span>
                  <span className="col-span-3 text-center">Ngày thám hiểm</span>
                  <span className="col-span-3 text-right">Điểm căn cứ</span>
                </div>

                {[
                  { rank: '🥇', name: 'Kỹ Sư Quạ Đen', days: 32, score: '1200 HP' },
                  { rank: '🥈', name: 'Thương Nhân Sắt Vụn', days: 25, score: '890 HP' },
                  { rank: '🥉', name: 'BuiphuAn29 (Bạn bè)', days: 14, score: '420 HP' },
                  { rank: '4', name: 'Bạn (Survivor)', days: daysSurvived, score: `${inventory.reduce((acc, curr) => acc + curr.quantity, 0)} P` }
                ].map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 p-2.5 bg-slate-950 rounded-lg border border-slate-855 text-xs text-slate-300 font-sans">
                    <span className="col-span-1 text-center font-bold">{row.rank}</span>
                    <span className="col-span-5 font-semibold text-slate-200">{row.name}</span>
                    <span className="col-span-3 text-center font-mono">{row.days} ngày</span>
                    <span className="col-span-3 text-right text-emerald-400 font-mono font-semibold">{row.score}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
