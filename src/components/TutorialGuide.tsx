import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  HelpCircle, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle, 
  Sparkles, 
  Wrench, 
  Sprout 
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface TutorialGuideProps {
  onDismiss: () => void;
}

export const TutorialGuide: React.FC<TutorialGuideProps> = ({ onDismiss }) => {
  const [step, setStep] = useState<number>(0);

  const tutorialSteps = [
    {
      title: 'Chào mừng bạn đến với EcoSurvival!',
      desc: 'Một tựa game sinh tồn thế giới mở hoang dã kết hợp hệ thống xây cống trại và quản lý công việc (Workspace) đột phá. Khám phá các ô bản đồ để nhặt dâu dại học cách ghép lò nhóm lửa.',
      icon: <Sparkles className="h-10 w-10 text-emerald-400 animate-bounce" />
    },
    {
      title: 'Quản Lý Sức Khỏe Sinh Lực',
      desc: 'Coi chừng 5 chỉ số đặc khu: HP, Hunger no, Hydration nước, Energy lực và Tinh Thần Sanity. Thời tiết bão tuyết sương mù quét quanh sẽ ảnh hưởng trực tiếp đến nhiệt độ của lều lán lò sưởi.',
      icon: <HelpCircle className="h-10 w-10 text-indigo-400" />
    },
    {
      title: 'Quy hoạch vườn ươm & cắm trại',
      desc: 'Kéo sang tab Xây dựng căn cứ để sắp đặt Túp lều, Bình lọc sương hay Vườn ươm thủy canh thông minh. Gieo hạt mầm quả, ngủ 1 giấc sâu để gặt lấy dâu xanh thảo dại làm canh súp!',
      icon: <Sprout className="h-10 w-10 text-emerald-450 animate-pulse" />
    },
    {
      title: 'Tăng Lực Qua Bảng Việc Workspace',
      desc: 'Tự lên lịch học tập, việc nhà hoặc code dự án tại tab Bảng Việc. Check xong mục tiêu thực té hoàn trả bạn hàng ngàn điểm EXP và những Vi mạch Điện tử cao cấp kỳ cựu!',
      icon: <Wrench className="h-10 w-10 text-yellow-400" />
    }
  ];

  const handleNext = () => {
    sfx.playClick();
    if (step < tutorialSteps.length - 1) {
      setStep(prev => prev + 1);
    } else {
      onDismiss();
    }
  };

  const handlePrev = () => {
    sfx.playClick();
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col items-center text-center text-slate-200"
      >
        <div className="mb-4">
          {tutorialSteps[step].icon}
        </div>

        <h3 className="font-sans font-extrabold text-lg text-slate-100 tracking-tight leading-snug mb-2">
          {tutorialSteps[step].title}
        </h3>
        
        <p className="text-xs text-slate-400 font-sans leading-relaxed mb-6">
          {tutorialSteps[step].desc}
        </p>

        {/* Step dots */}
        <div className="flex gap-1.5 mb-6">
          {tutorialSteps.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-1.5 w-1.5 rounded-full transition-all ${idx === step ? 'bg-emerald-400 w-3' : 'bg-slate-700'}`} 
            />
          ))}
        </div>

        {/* Action button controls */}
        <div className="flex items-center justify-between w-full pt-4 border-t border-slate-850">
          {step > 0 ? (
            <button
              onClick={handlePrev}
              className="py-1.5 px-3.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Trước
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={handleNext}
            className="py-1.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
          >
            {step === tutorialSteps.length - 1 ? 'Khởi lập ngay' : 'Tiếp tục'} <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
