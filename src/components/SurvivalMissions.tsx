import React, { useState } from 'react';
import { SurvivalMission, CharacterStats, GridCell, ItemId } from '../types/survival';
import { exportMissionsToCSV, exportMissionsToPDF } from '../utils/exporter';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  Download, 
  Calendar, 
  Tag, 
  Clock, 
  AlertCircle
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface SurvivalMissionsProps {
  missions: SurvivalMission[];
  character: CharacterStats;
  daysSurvived: number;
  baseGrid: GridCell[];
  onAddMission: (title: string, desc: string, category: 'work' | 'study' | 'health' | 'survival_quest', priority: 'low' | 'medium' | 'high') => void;
  onCompleteMission: (id: string) => void;
  onDeleteMission: (id: string) => void;
  onUpdateStatus: (id: string, status: 'todo' | 'in_progress') => void;
}

export const SurvivalMissions: React.FC<SurvivalMissionsProps> = ({
  missions,
  character,
  daysSurvived,
  baseGrid,
  onAddMission,
  onCompleteMission,
  onDeleteMission,
  onUpdateStatus
}) => {
  const [isOpenForm, setIsOpenForm] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const [desc, setDesc] = useState<string>('');
  const [category, setCategory] = useState<'work' | 'study' | 'health' | 'survival_quest'>('work');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [filterStatus, setFilterStatus] = useState<'all' | 'todo' | 'in_progress' | 'completed'>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    sfx.playLevelUp();
    onAddMission(title, desc, category, priority);
    
    // Reset values
    setTitle('');
    setDesc('');
    setCategory('work');
    setPriority('medium');
    setIsOpenForm(false);
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-amber-400 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const getCategoryLabel = (c: string) => {
    switch (c) {
      case 'work': return '💼 Công việc';
      case 'study': return '📚 Học tập';
      case 'health': return '❤️ Khỏe đẹp';
      default: return '🏹 Sinh tồn';
    }
  };

  const filteredMissions = missions.filter(m => {
    if (filterStatus === 'all') return true;
    return m.status === filterStatus;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Exporter triggers & Action guide at top */}
      <div className="xl:col-span-12 flex flex-col md:flex-row items-center justify-between gap-4 p-4.5 bg-slate-950/80 border border-slate-800 rounded-2xl shadow-md">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 leading-none">
            <FileText className="h-4.5 w-4.5 text-emerald-450" /> Báo Cáo & Xuất Dữ Liệu Công Việc
          </h3>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
            Hỗ trợ kết xuất báo cáo nhanh chóng. Định dạng CSV giúp quản lý bảng học tập chi tiết, hoặc in trực tiếp PDF làm phiếu báo cáo tiến triển thám trại.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          {/* CSV Export Trigger */}
          <button
            onClick={() => { sfx.playClick(); exportMissionsToCSV(missions, character, daysSurvived); }}
            className="flex-1 md:flex-none py-2 px-4 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-150 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" /> Xuất Báo Cáo CSV
          </button>

          {/* PDF Export Trigger */}
          <button
            onClick={() => { sfx.playClick(); exportMissionsToPDF(missions, character, daysSurvived, baseGrid); }}
            className="flex-1 md:flex-none py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black font-sans flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="h-4 w-4" /> In PDF / Lưu Trồng Báo
          </button>
        </div>
      </div>

      {/* Task management lists on left */}
      <div className="xl:col-span-8 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              <Clock className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
              <h3 className="font-sans font-bold text-base text-slate-100 uppercase tracking-wide">Bảng Việc Workspace & Giao Chỉ</h3>
            </div>

            {/* Quick status tabs filter */}
            <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
              {(['all', 'todo', 'in_progress', 'completed'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => { sfx.playClick(); setFilterStatus(tab); }}
                  className={`py-1 px-2.5 rounded text-[10px] font-sans font-bold cursor-pointer transition-all ${
                    filterStatus === tab 
                      ? 'bg-slate-800 text-slate-200' 
                      : 'text-slate-550 hover:text-slate-300'
                  }`}
                >
                  {tab === 'all' ? 'Tất cả' : tab === 'todo' ? 'Cần làm' : tab === 'in_progress' ? 'Đang chạy' : 'Xong'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 max-h-[26rem] overflow-y-auto pr-1">
            {filteredMissions.map(m => (
              <div 
                key={m.id} 
                className={`p-3.5 rounded-xl border flex items-start gap-3 justify-between transition-all ${
                  m.status === 'completed' 
                    ? 'bg-emerald-550/5 border-emerald-555/10 opacity-70' 
                    : 'bg-slate-950/85 border-slate-850 hover:border-slate-800'
                }`}
              >
                {/* Completion radio circle */}
                <button
                  onClick={() => { sfx.playClick(); onCompleteMission(m.id); }}
                  className={`mt-0.5 rounded-full h-5 w-5 flex items-center justify-center transition-colors cursor-pointer border ${
                    m.status === 'completed' 
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950' 
                      : 'border-slate-800 hover:border-slate-600 bg-slate-900 group-hover:bg-slate-800'
                  }`}
                >
                  {m.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5 stroke-[3]" />}
                </button>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded border ${getPriorityColor(m.priority)}`}>
                      {m.priority.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded font-mono border border-slate-800">
                      {getCategoryLabel(m.category)}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">ID: {m.id}</span>
                  </div>

                  <h4 className={`text-xs font-bold font-sans mt-1.5 ${m.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                    {m.title}
                  </h4>
                  {m.description && <p className="text-[10.5px] text-slate-450 mt-1 font-sans">{m.description}</p>}

                  {/* Rewards items preview block */}
                  {m.status !== 'completed' && m.itemRewards.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[9px] text-slate-400">
                      <span>🎁 Thưởng hoàn thành:</span>
                      {m.itemRewards.map((rew, idx) => (
                        <span key={idx} className="bg-emerald-550/5 px-1.5 py-0.5 rounded font-bold text-emerald-400 border border-emerald-550/10">
                          {rew.itemId.toUpperCase()} x{rew.quantity}
                        </span>
                      ))}
                      <span className="bg-yellow-550/5 px-1.5 py-0.5 rounded font-bold text-yellow-400 border border-yellow-550/10">
                        +{m.expReward} EXP
                      </span>
                    </div>
                  )}
                </div>

                {/* Status action toggle */}
                <div className="flex items-center gap-1">
                  {m.status === 'todo' && (
                    <button
                      onClick={() => { sfx.playClick(); onUpdateStatus(m.id, 'in_progress'); }}
                      className="py-1 px-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-750 text-slate-400 hover:text-slate-200 rounded text-[9.5px] font-bold font-sans cursor-pointer transition-colors"
                    >
                      Báo Đang Làm
                    </button>
                  )}
                  {m.status === 'in_progress' && (
                    <button
                      onClick={() => { sfx.playClick(); onUpdateStatus(m.id, 'todo'); }}
                      className="py-1 px-2.5 bg-indigo-500/10 hover:bg-indigo-550/10 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded text-[9.5px] font-bold font-sans cursor-pointer transition-colors"
                    >
                      Báo Đình Chỉ
                    </button>
                  )}
                  <button
                    onClick={() => { if (confirm('Xóa mục tiêu này?')) { sfx.playAlert(); onDeleteMission(m.id); } }}
                    className="p-1.5 text-slate-600 hover:text-rose-400 hover:bg-rose-500/5 rounded-lg border border-transparent hover:border-rose-500/10 transition-all cursor-pointer"
                    title="Xóa mục tiêu"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {missions.length === 0 && (
              <div className="py-20 flex flex-col items-center justify-center text-slate-550 gap-2">
                <AlertCircle className="h-8 w-8 text-slate-700 animate-bounce" />
                <p className="text-xs italic text-center">
                  Bạn thảnh thơi quá rồi! Hãy nhấp chọn &quot;Lập chỉ tiêu việc mới&quot; ở bên phải để gieo thử một kế hoạch tuần gặt EXP đổi sắt lấy dâu quả.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 p-3 bg-slate-950/40 rounded-xl border border-slate-850 text-[10px] text-slate-500">
          *Gợi ý: Trạng thái &quot;Đang chạy&quot; chứng minh tiến trình bận rộn tăng năng lực, giúp nạp sương sâm cho trí não dạt dào.
        </div>
      </div>

      {/* Task adding form on right */}
      <div className="xl:col-span-4 p-5 bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between">
        <div>
          <div className="pb-3 border-b border-slate-850 mb-4">
            <h4 className="font-sans font-extrabold text-sm text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
              <Plus className="h-4.5 w-4.5 text-emerald-450" /> Lập Chỉ Tiêu Việc Mới
            </h4>
            <p className="text-[10px] text-slate-500 font-sans mt-1">Lên kế hoạch, tích mầm sinh lực thám hiểm căn lán gỗ.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Nội dung công việc:</label>
              <input
                type="text"
                placeholder="VD: Viết code nốt module React, đi lau nhà..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-emerald-500 outline-none text-xs rounded-xl font-sans text-slate-200 placeholder:text-slate-650 transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Ghi chú sương muối:</label>
              <textarea
                placeholder="VD: Deadline 17h, dọn dẹp phòng xào súp ngon dại..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-emerald-500 outline-none text-xs rounded-xl font-sans text-slate-200 placeholder:text-slate-650 transition-colors h-20 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Phân loại lĩnh vực:</label>
                <select
                  value={category}
                  onChange={(e) => { sfx.playClick(); setCategory(e.target.value as any); }}
                  className="w-full p-2 bg-slate-950 border border-slate-850 text-xs rounded-lg text-slate-350 font-sans outline-none cursor-pointer"
                >
                  <option value="work">💼 Công Việc</option>
                  <option value="study">📚 Học Tập</option>
                  <option value="health">❤️ Sức Khỏe</option>
                  <option value="survival_quest">🏹 Sinh Tồn</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">Mức độ cấp bách:</label>
                <select
                  value={priority}
                  onChange={(e) => { sfx.playClick(); setPriority(e.target.value as any); }}
                  className="w-full p-2 bg-slate-950 border border-slate-850 text-xs rounded-lg text-slate-350 font-sans outline-none cursor-pointer"
                >
                  <option value="high">🔴 Cao (Epic)</option>
                  <option value="medium">🟡 Vừa (Medium)</option>
                  <option value="low">🟢 Thấp (Low)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs rounded-xl uppercase transition-opacity hover:opacity-90 cursor-pointer shadow mt-2 duration-150"
            >
              Ghi khởi lập hành trình mới!
            </button>
          </form>
        </div>

        {/* Task Rewards matrix disclosure */}
        <div className="mt-4 p-3 bg-emerald-555/5 rounded-xl border border-emerald-555/10 text-[10px] text-slate-450 leading-relaxed">
          🏆 Ghi chỉ tiêu HIGH PRIORITY thưởng tức thì: <strong className="text-emerald-400">1 Electronic Circuit, 3 Scrap Metals và +100 EXP</strong> khi check xong!
        </div>
      </div>
    </div>
  );
};
