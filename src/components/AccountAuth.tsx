import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Mail, 
  Lock, 
  ShieldCheck, 
  CloudRain, 
  CloudLightning,
  Sparkles, 
  LogIn, 
  UserPlus, 
  LogOut, 
  CloudDownload, 
  CloudUpload, 
  Key, 
  AlertCircle, 
  CheckCircle, 
  Info,
  RefreshCw,
  HelpCircle,
  Clock,
  Activity
} from 'lucide-react';
import { sfx } from '../utils/audio';

interface AccountAuthProps {
  currentGameState: {
    character: any;
    inventory: any[];
    baseGrid: any[];
    missions: any[];
    weatherType: string;
    daysSurvived: number;
    hourOfDay: number;
    themeColor: string;
    completedTutorial: boolean;
  };
  onLoadGameState: (state: any) => void;
}

export const AccountAuth: React.FC<AccountAuthProps> = ({
  currentGameState,
  onLoadGameState
}) => {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal page controls
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [view, setView] = useState<'login' | 'register' | 'forgot' | 'profile'>('login');

  // Login variables
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [login2FaCode, setLogin2FaCode] = useState<string>('');
  const [twoFactorPrompt, setTwoFactorPrompt] = useState<boolean>(false);

  // Registration variables
  const [regUsername, setRegUsername] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regConfirmPassword, setRegConfirmPassword] = useState<string>('');
  const [regQuestion, setRegQuestion] = useState<string>('Tên túp lều đầu tiên của bạn?');
  const [regAnswer, setRegAnswer] = useState<string>('');

  // Password Recovery variables
  const [recoveryEmail, setRecoveryEmail] = useState<string>('');
  const [receivedQuestion, setReceivedQuestion] = useState<string | null>(null);
  const [recoveryAnswer, setRecoveryAnswer] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');

  // Manage 2FA variables on profile
  const [setup2faPin, setSetup2faPin] = useState<string>('');
  const [is2faEnabling, setIs2faEnabling] = useState<boolean>(false);

  // Sync variables status
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);

  // Load token and profile on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('ecosurvival_auth_token');
    if (savedToken) {
      setToken(savedToken);
      fetchUserProfile(savedToken);
    }
  }, []);

  const fetchUserProfile = async (sessionToken: string) => {
    setLoading(true);
    try {
      const resp = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionToken}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await resp.json();
      if (resp.ok) {
        setUser(data.user);
        setView('profile');
      } else {
        // Clean stale credentials
        handleLogout();
      }
    } catch (err) {
      console.error("Token auto validation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    
    if (!loginEmail || !loginPassword) {
      setErrorMsg("Vui lòng điền Email/Tên đăng nhập và Mật khẩu!");
      sfx.playAlert();
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrUsername: loginEmail,
          password: loginPassword,
          twoFactorCode: login2FaCode
        })
      });
      
      const data = await resp.json();

      if (resp.status === 402) {
        // 2FA code is needed
        setTwoFactorPrompt(true);
        setErrorMsg("Bảo vệ 2-lớp được kích hoạt! Nhập mã viễn thông bảo mật.");
        sfx.playAlert();
        setLoading(false);
        return;
      }

      if (resp.ok) {
        localStorage.setItem('ecosurvival_auth_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setSuccessMsg("Kết nối khoang sinh tồn Eco-HQ hoàn thành!");
        sfx.playLevelUp();
        setView('profile');
        
        // Reset login parameters
        setLoginPassword('');
        setLogin2FaCode('');
        setTwoFactorPrompt(false);
      } else {
        setErrorMsg(data.error || "Tài khoản hoặc mật khẩu không chính xác!");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Mất kết nối máy chủ phát sóng. Chi tiết: " + err.message);
      sfx.playAlert();
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    // Frontend validations
    if (!regUsername || !regEmail || !regPassword || !regAnswer) {
      setErrorMsg("Vui lòng hoàng tất toàn bộ các trường tài khoản!");
      sfx.playAlert();
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg("Mật khẩu nhập lại không trùng khớp!");
      sfx.playAlert();
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg("Mật khẩu bảo mật phải có độ dài tối thiểu từ 6 ký tự trở lên!");
      sfx.playAlert();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail)) {
      setErrorMsg("Định dạng địa chỉ Email không đúng chuẩn thám cơ!");
      sfx.playAlert();
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername,
          email: regEmail,
          password: regPassword,
          securityQuestion: regQuestion,
          securityAnswer: regAnswer
        })
      });
      const data = await resp.json();

      if (resp.ok) {
        setSuccessMsg("Tài khoản sinh tồn quân sự khởi tạo thành công! Tiến hành Đăng nhập.");
        sfx.playLevelUp();
        setView('login');
        
        // Clear reg states
        setRegUsername('');
        setRegEmail('');
        setRegPassword('');
        setRegConfirmPassword('');
        setRegAnswer('');
      } else {
        setErrorMsg(data.error || "Có lỗi xảy ra trong tiến trình lưu dữ liệu.");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Máy chủ Eco-HQ thất lạc đáp tuyến: " + err.message);
      sfx.playAlert();
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!recoveryEmail) {
      setErrorMsg("Vui lòng cung cấp Email đặt lại mật khẩu!");
      sfx.playAlert();
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoveryEmail })
      });
      const data = await resp.json();

      if (resp.ok) {
        setReceivedQuestion(data.securityQuestion);
        setSuccessMsg("Đã tìm nạp câu hỏi cứu trợ thiết yếu! Trả lời để đặt lại.");
        sfx.playClick();
      } else {
        setErrorMsg(data.error || "Không tìm thấy Email đã kê khai.");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Gặp lỗi đường truyền: " + err.message);
      sfx.playAlert();
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!recoveryAnswer || !newPassword) {
      setErrorMsg("Vui lòng nhập lời giải và Mật khẩu thế chỗ!");
      sfx.playAlert();
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("Mật khẩu mới thay thế phải có độ dài tối thiểu 6 ký tự!");
      sfx.playAlert();
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: recoveryEmail,
          answer: recoveryAnswer,
          newPassword: newPassword
        })
      });
      const data = await resp.json();

      if (resp.ok) {
        setSuccessMsg("Mật khẩu đã được rèn đúc thay thế thành công! Trở lại Đăng nhập.");
        sfx.playLevelUp();
        setView('login');
        setRecoveryEmail('');
        setReceivedQuestion(null);
        setRecoveryAnswer('');
        setNewPassword('');
      } else {
        setErrorMsg(data.error || "Sai câu trả lời khôi phục!");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Máy rải sóng hạt nhân quá tải: " + err.message);
      sfx.playAlert();
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToCloud = async () => {
    if (!token) return;
    clearMessages();
    setCloudStatus("SAVING");
    sfx.playClick();

    try {
      const resp = await fetch('/api/auth/save', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ gameState: currentGameState })
      });
      const data = await resp.json();

      if (resp.ok) {
        setSuccessMsg("Tải dữ liệu sinh tồn lên Đám mây Trung tâm Eco-HQ hoàn tất!");
        setCloudStatus("SUCCESS");
        setUser((prev: any) => ({ ...prev, hasCloudSave: true }));
        sfx.playLevelUp();
        setTimeout(() => setCloudStatus(null), 3000);
      } else {
        setErrorMsg(data.error || "Đồng bộ mây thất bại.");
        setCloudStatus("FAIL");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Lỗi đường truyền mây: " + err.message);
      setCloudStatus("FAIL");
      sfx.playAlert();
    }
  };

  const handleLoadFromCloud = async () => {
    if (!token) return;
    clearMessages();
    setCloudStatus("LOADING");
    sfx.playClick();

    try {
      const resp = await fetch('/api/auth/load', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await resp.json();

      if (resp.ok) {
        onLoadGameState(data.saveState);
        setSuccessMsg("Đã đồng bộ kéo dữ liệu mây và triển khai thực địa thành công!");
        setCloudStatus("RESTORED");
        sfx.playLevelUp();
        setTimeout(() => setCloudStatus(null), 3000);
      } else {
        setErrorMsg(data.error || "Không tìm thấy bản lưu mây tương thích.");
        setCloudStatus("FAIL");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Lỗi kéo dữ liệu mây: " + err.message);
      setCloudStatus("FAIL");
      sfx.playAlert();
    }
  };

  const handleToggle2FA = async (enable: boolean) => {
    if (!token) return;
    clearMessages();
    sfx.playClick();

    if (enable && (!setup2faPin || setup2faPin.length < 4)) {
      setErrorMsg("Mã PIN 2FA quân sự tối thiểu phải dài 4 ký tự số!");
      sfx.playAlert();
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch('/api/auth/toggle-2fa', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ enable, pin: setup2faPin })
      });
      const data = await resp.json();

      if (resp.ok) {
        setUser((prev: any) => ({ ...prev, twoFactorEnabled: data.twoFactorEnabled }));
        setSuccessMsg(data.message);
        setSetup2faPin('');
        setIs2faEnabling(false);
        sfx.playLevelUp();
      } else {
        setErrorMsg(data.error || "Quá trình đổi cài đặt 2FA dừng lại.");
        sfx.playAlert();
      }
    } catch (err: any) {
      setErrorMsg("Trục trặc khóa cổng: " + err.message);
      sfx.playAlert();
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sfx.playClick();
    localStorage.removeItem('ecosurvival_auth_token');
    setToken(null);
    setUser(null);
    setView('login');
    setTwoFactorPrompt(false);
    clearMessages();
  };

  return (
    <>
      {/* Small Account Portal Header Status widget */}
      <div className="flex items-center gap-2">
        {user ? (
          <div className="flex items-center gap-3">
            {/* Status indicators */}
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-sans font-bold flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Survivor: <span className="text-teal-400 font-extrabold">{user.username}</span>
              </span>
              <span className="text-[8px] text-slate-550 font-mono">
                {user.twoFactorEnabled ? '🛡️ 2FA ĐANG BẬT' : '🔓 KHÔNG 2FA'}
              </span>
            </div>

            <button
              onClick={() => { sfx.playClick(); setView('profile'); setIsOpen(true); }}
              className="py-1.5 px-3 rounded-lg text-[10.5px] font-sans font-black bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center gap-1.5 transition-all shadow cursor-pointer border border-teal-300/20"
            >
              <Activity className="h-3 w-3 animate-spin-slow" /> HỒ SƠ 
            </button>
          </div>
        ) : (
          <button
            onClick={() => { sfx.playClick(); setView('login'); setIsOpen(true); }}
            className="py-1.5 px-3.5 rounded-xl text-xs font-sans font-black bg-slate-950 border border-slate-800 text-teal-400 hover:bg-slate-900 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <LogIn className="h-3.5 w-3.5" /> ĐĂNG NHẬP / ĐĂNG KÝ
          </button>
        )}
      </div>

      {/* Persistent Auth Panel Overlay Portal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl mr-2 text-slate-200"
            >
              {/* Card visual header decoration */}
              <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 py-4 px-6 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="bg-teal-550/15 p-1.5 rounded-lg border border-teal-500/20 text-teal-400">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-sans font-black text-xs tracking-widest text-slate-200 uppercase leading-none">CÁNH CỬA BẢO VỆ</h3>
                    <p className="text-[8.5px] text-slate-500 font-sans tracking-wide mt-1">CỦA LẬP TRÌNH SINH TỒN ECO-SURVIVAL</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 px-2.5 rounded-lg bg-slate-950 text-slate-400 border border-slate-850 hover:bg-slate-900 hover:text-slate-100 font-sans text-xs font-black cursor-pointer"
                >
                  ĐÓNG ×
                </button>
              </div>

              {/* Status Message center */}
              <div className="px-6 pt-4">
                {errorMsg && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-start gap-2 text-xs font-medium">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                {successMsg && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-start gap-2 text-xs font-medium">
                    <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}
              </div>

              <div className="p-6">
                {/* Interactive Segmented Sliding Tabs for Login/Register/Forgot Switch */}
                {view !== 'profile' && (
                  <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-850/80 mb-5 font-sans relative overflow-hidden">
                    <button
                      type="button"
                      onClick={() => { sfx.playClick(); setView('login'); clearMessages(); }}
                      className={`flex-1 py-2.5 px-3 text-xs font-black rounded-xl uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        view === 'login'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-550 text-slate-950 shadow-md font-extrabold'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                      }`}
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>Đăng Nhập</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { sfx.playClick(); setView('register'); clearMessages(); }}
                      className={`flex-1 py-2.5 px-3 text-xs font-black rounded-xl uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        view === 'register'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-550 text-slate-950 shadow-md font-extrabold'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                      }`}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Đăng Ký</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { sfx.playClick(); setView('forgot'); clearMessages(); }}
                      className={`py-2.5 px-3 text-xs font-black rounded-xl uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        view === 'forgot'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-550 text-slate-950 shadow-md font-extrabold'
                          : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/30'
                      }`}
                      title="Phục hồi thông mật"
                    >
                      <Key className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Cứu Hộ</span>
                    </button>
                  </div>
                )}

                {/* 1. LOGIN SCREEN WORKFLOW */}
                {view === 'login' && (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-3.5">
                      <div>
                        <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Email Hoặc Tên đăng ký</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                          <input
                            type="text"
                            placeholder="Nhập tên đăng nhập hoặc Email..."
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-teal-500 outline-none text-xs rounded-xl font-sans text-slate-200"
                            disabled={loading}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Mật Khẩu Tuyệt Mật</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                          <input
                            type="password"
                            placeholder="Nhập mật khẩu của bạn..."
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-teal-500 outline-none text-xs rounded-xl font-sans text-slate-200"
                            disabled={loading}
                            required
                          />
                        </div>
                      </div>

                      {/* Display 2FA Prompt inline if required */}
                      {twoFactorPrompt && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl space-y-1.5"
                        >
                          <label className="text-[9.5px] font-sans font-bold text-indigo-300 block uppercase tracking-wider flex items-center gap-1">
                            <Key className="h-3 w-3 text-emerald-400" /> Nhập Mã Xác Thực 2-Lớp (2FA)
                          </label>
                          <input
                            type="text"
                            placeholder="Nhập mã PIN 2FA của bạn..."
                            maxLength={6}
                            value={login2FaCode}
                            onChange={(e) => setLogin2FaCode(e.target.value)}
                            className="w-full p-2.5 bg-slate-950 border border-indigo-500/30 focus:border-emerald-500 outline-none text-center text-sm font-mono tracking-widest text-emerald-400 rounded-xl"
                            required
                          />
                          <p className="text-[8px] text-slate-500 font-sans italic text-center">Rào chắn bảo mã phụ được cài trên tài khoản này.</p>
                        </motion.div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => { sfx.playClick(); setView('forgot'); clearMessages(); }}
                        className="text-[10px] text-teal-400 hover:underline cursor-pointer font-sans"
                      >
                        Quên mật khẩu?
                      </button>

                      <button
                        type="button"
                        onClick={() => { sfx.playClick(); setView('register'); clearMessages(); }}
                        className="text-[10px] text-slate-400 hover:text-white cursor-pointer font-sans flex items-center gap-1"
                      >
                        <UserPlus className="h-3 w-3" /> Chưa có tài khoản? Đăng ký ngay
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-550 hover:opacity-95 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all active:scale-97 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <LogIn className="h-4 w-4" />
                      )}
                      <span>ĐĂNG NHẬP MẠNG LƯỚI</span>
                    </button>
                  </form>
                )}

                {/* 2. REGISTRATION SCREEN WORKFLOW */}
                {view === 'register' && (
                  <form onSubmit={handleRegister} className="space-y-3.5 max-h-[28rem] overflow-y-auto pr-1">
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Tên Đăng Nhập (Username)</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                          <input
                            type="text"
                            placeholder="Nhập tên tài khoản (3-20 kí tự)..."
                            value={regUsername}
                            onChange={(e) => setRegUsername(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-teal-500 outline-none text-xs rounded-xl font-sans text-slate-200"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Địa Chỉ Email Đăng Ký</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                          <input
                            type="email"
                            placeholder="partner@eco-survival.com"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-teal-500 outline-none text-xs rounded-xl font-sans text-slate-200"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Mật Khẩu</label>
                          <input
                            type="password"
                            placeholder="Tối thiểu 6 kí tự..."
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-teal-500 text-slate-200 outline-none text-xs rounded-xl"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Nhập Lại Mật Khẩu</label>
                          <input
                            type="password"
                            placeholder="Nhập lại mật khẩu..."
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-teal-500 text-slate-200 outline-none text-xs rounded-xl"
                            required
                          />
                        </div>
                      </div>

                      {/* IMMERSIVE SECURITY QUESTION (Forgot Password) */}
                      <div className="p-3 bg-slate-950/80 border border-slate-850/60 rounded-2xl space-y-2">
                        <span className="text-[9px] text-teal-400 font-bold block uppercase tracking-wider flex items-center gap-1">
                          <HelpCircle className="h-3 w-3 text-amber-500" /> BẢO MẬT &quot;QUÊN MẬT KHẨU&quot; KHẨN CẤP
                        </span>
                        
                        <div>
                          <label className="text-[8.5px] text-slate-550 font-bold block mb-1">CÂU HỎI AN NINH:</label>
                          <select
                             value={regQuestion}
                             onChange={(e) => setRegQuestion(e.target.value)}
                             className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-sans text-slate-300 focus:border-teal-550 outline-none cursor-pointer"
                          >
                            <option value="Tên chiếc lán (Túp lều) trú ẩn đầu tiên của bạn?">Tên chiếc lán trú ẩn đầu tiên của bạn?</option>
                            <option value="Vật phẩm sinh tồn quý giá nhất với bạn?">Vật phẩm sinh tồn quý giá nhất với bạn?</option>
                            <option value="Mật hiệu radio khẩn của khu vực Eco-survival?">Mật hiệu radio khẩn?</option>
                            <option value="Biệt hiệu người bạn đồng hành ảo của bạn?">Biệt hiệu người bạn đồng hành ảo?</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[8.5px] text-slate-550 font-bold block mb-1">CÂU TRẢ LỜI CỨU HỘ:</label>
                          <input
                            type="text"
                            placeholder="Nhập đáp án khôi phục..."
                            value={regAnswer}
                            onChange={(e) => setRegAnswer(e.target.value)}
                            className="w-full p-2 bg-slate-900 border border-slate-800 focus:border-teal-550 outline-none text-xs rounded-lg text-slate-200 font-sans"
                            required
                          />
                          <p className="text-[7.5px] text-slate-500 mt-1leading-relaxed">Mật khẩu và đáp án cứu hộ được mã hóa băm một chiều an toàn trước khi lưu trữ.</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => { sfx.playClick(); setView('login'); clearMessages(); }}
                        className="text-[10px] text-teal-400 hover:underline cursor-pointer font-sans"
                      >
                        Đã có tài khoản quân lương? Trở lại
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-555 hover:opacity-95 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-transform transform active:scale-97 cursor-pointer"
                    >
                      {loading ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserPlus className="h-4 w-4" />
                      )}
                      <span>ĐĂNG KÝ HỒ SƠ ECO-SURVIVAL</span>
                    </button>
                  </form>
                )}

                {/* 3. FORGOT PASSWORD WORKFLOW */}
                {view === 'forgot' && (
                  <div className="space-y-4">
                    {!receivedQuestion ? (
                      <form onSubmit={handleForgotPassword} className="space-y-3.5">
                        <div>
                          <label className="text-[9.5px] font-sans font-black text-slate-400 block mb-1 uppercase tracking-wider">Nhập Email Đã Liên Kết</label>
                          <div className="relative">
                            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                            <input
                              type="email"
                              placeholder="partner@eco-survival.com"
                              value={recoveryEmail}
                              onChange={(e) => setRecoveryEmail(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-750 focus:border-teal-500 outline-none text-xs rounded-xl font-sans text-slate-200"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-1">
                          <button
                            type="button"
                            onClick={() => { sfx.playClick(); setView('login'); clearMessages(); }}
                            className="text-[10px] text-teal-450 hover:underline cursor-pointer font-sans"
                          >
                            Quay lại đăng nhập bản lĩnh
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-550 hover:opacity-95 text-slate-950 font-black text-xs rounded-xl uppercase transition-transform cursor-pointer flex items-center justify-center gap-2"
                        >
                          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                          TÌM NẠP CÂU HỎI AN NINH
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleResetPassword} className="space-y-3.5 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                        <div className="space-y-2">
                          <span className="text-[9px] text-amber-500 font-extrabold block uppercase tracking-wide">🔍 CÂU HỎI AN NINH KHẨN CẤP:</span>
                          <p className="text-xs text-slate-300 font-black bg-slate-950 p-2.5 rounded-lg border border-slate-850">&quot;{receivedQuestion}&quot;</p>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label className="text-[9px] font-sans text-slate-400 block mb-1 font-bold">CÂU TRẢ LỜI CỦA BẠN (ĐÚNG TỪNG CHỮ):</label>
                            <input
                              type="text"
                              placeholder="Nhập câu trả lời bảo mật..."
                              value={recoveryAnswer}
                              onChange={(e) => setRecoveryAnswer(e.target.value)}
                              className="w-full p-2.5 bg-slate-900 border border-slate-800 focus:border-teal-500 outline-none text-xs rounded-xl text-slate-200 font-sans"
                              required
                            />
                          </div>

                          <div>
                            <label className="text-[9px] font-sans text-slate-400 block mb-1 font-bold">MẬT KHẨU MỚI THAY THẾ:</label>
                            <input
                              type="password"
                              placeholder="Mật khẩu sinh tồn mới (tối thiểu 6 kí tự)..."
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className="w-full p-2.5 bg-slate-900 border border-slate-800 focus:border-teal-500 outline-none text-xs rounded-xl text-slate-200"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2">
                          <button
                            type="button"
                            onClick={() => { sfx.playClick(); setReceivedQuestion(null); clearMessages(); }}
                            className="text-[10px] text-slate-500 hover:text-slate-300 cursor-pointer font-sans"
                          >
                            Quay lại nhập Email khác
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl uppercase transition-transform cursor-pointer flex items-center justify-center gap-2"
                        >
                          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />}
                          TÁI ĐÚC MẬT KHẨU AN TOÀN
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* 4. SURVIVOR PROFILE DASHBOARD & SYNC CENTER */}
                {view === 'profile' && user && (
                  <div className="space-y-5">
                    {/* Character Bio block */}
                    <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-center gap-3.5 shadow-inner">
                      <div className="h-12 w-12 bg-gradient-to-tr from-teal-550 to-emerald-400 rounded-2xl flex items-center justify-center text-slate-950 shadow border border-teal-300/20 text-xl font-bold font-sans">
                        {user.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-sm font-sans font-black text-slate-100 uppercase tracking-widest">{user.username}</h4>
                        <p className="text-[10px] text-slate-500 font-sans tracking-wide mt-0.5">{user.email}</p>
                        <span className="text-[8px] text-slate-600 font-mono italic">Đăng ký ngày: {new Date(user.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>

                    {/* CLOUD SAVE/RESTORE SYNC PANEL */}
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 shadow-md">
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-850">
                        <span className="text-[10px] text-slate-350 font-black uppercase tracking-wider flex items-center gap-2">
                          <CloudUpload className="h-4 w-4 text-teal-400" /> Hệ Thống Sao Lưu Đám Mây (Cloud Save)
                        </span>
                        <span className="text-[8px] bg-slate-950 text-teal-400 px-2 py-0.5 border border-slate-850 rounded font-mono">STATUS: OK</span>
                      </div>

                      <p className="text-[10.5px] text-slate-400 font-sans leading-relaxed">
                        Chốt an toàn dữ liệu tự động đồng bộ tất cả tủ đồ xây dựng, ngày sinh tồn và máu/đói lên trạm Eco-HQ. Nhập dữ liệu hồi cứu ở bất cứ thiết bị nào.
                      </p>

                      <div className="grid grid-cols-2 gap-3.5 pt-1.5">
                        <button
                          onClick={handleSaveToCloud}
                          disabled={cloudStatus === 'SAVING'}
                          className="py-2.5 px-3 bg-teal-555 bg-teal-600 border border-teal-500/30 text-white rounded-xl text-xs font-black font-sans cursor-pointer hover:bg-teal-550 transition-colors flex items-center justify-center gap-1.5 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-transparent shadow"
                        >
                          <CloudUpload className="h-4 w-4 shrink-0" />
                          <span>LƯU LÊN CLOUD</span>
                        </button>

                        <button
                          onClick={handleLoadFromCloud}
                          disabled={cloudStatus === 'LOADING' || !user.hasCloudSave}
                          className={`py-2.5 px-3 rounded-xl text-xs font-black font-sans cursor-pointer transition-colors flex items-center justify-center gap-1.5 shadow ${
                            user.hasCloudSave 
                              ? 'bg-slate-950 border border-teal-500/20 text-teal-400 hover:bg-slate-900' 
                              : 'bg-slate-950/40 text-slate-700 border-transparent cursor-not-allowed'
                          }`}
                          title={!user.hasCloudSave ? "Bạn chưa có bản lưu mây nào trước đó" : "Đồng bộ lấy trạng thái sảnh"}
                        >
                          <CloudDownload className="h-4 w-4 shrink-0" />
                          <span>TẢI TỪ CLOUD</span>
                        </button>
                      </div>

                      {cloudStatus && (
                        <div className="text-[9.5px] font-mono text-center text-teal-300 bg-slate-950 rounded-xl p-2 border border-slate-850 animate-pulse">
                          📡 {cloudStatus === 'SAVING' && 'Đang mã hóa dữ liệu nạp lên tầng số Eco-HQ...'}
                          {cloudStatus === 'SUCCESS' && 'Lưu mây thành công! Thông tin lều sinh tồn an toàn.'}
                          {cloudStatus === 'LOADING' && 'Đang rút kết cấu tệp dữ liệu đám mây thung lũng...'}
                          {cloudStatus === 'RESTORED' && 'Nạp dữ liệu mây khôi phục thực địa thành công!'}
                          {cloudStatus === 'FAIL' && 'Giao thông luồng mây bị thuyên giảm.'}
                        </div>
                      )}
                    </div>

                    {/* MILITARY TWO-FACTOR AUTHENTICATION SECURITY SETUP */}
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3.5 shadow-md">
                      <div className="flex items-center justify-between pb-1.5 border-b border-slate-850">
                        <span className="text-[10px] text-slate-350 font-black uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-indigo-400 animate-pulse" /> Bảo Mật 2 Lớp (2FA Security Gate)
                        </span>
                        <span className={`text-[8px] font-mono px-2 py-0.5 rounded border ${user.twoFactorEnabled ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                          {user.twoFactorEnabled ? 'ĐANG BẬT' : 'CHƯA BẬT'}
                        </span>
                      </div>

                      <p className="text-[10.5px] text-slate-400 font-sans leading-relaxed">
                        Khi bật rào chắn đăng nhập, máy chủ yêu cầu nhập thêm Mã Khoá Pin Phụ Vô Tuyến tự cài để chống dòm ngó, hack hòm đồ.
                      </p>

                      {is2faEnabling ? (
                        <div className="p-3 bg-slate-950 rounded-2xl space-y-2.5 border border-indigo-500/25">
                          <div>
                            <label className="text-[8.5px] text-slate-500 font-bold block mb-1">CÀI MÃ SỐ PIN PHỤ (TỪ 4 ĐẾN 6 CHỮ SỐ):</label>
                            <input
                              type="password"
                              maxLength={6}
                              placeholder="Nhập mã PIN ví dụ: 2908"
                              value={setup2faPin}
                              onChange={(e) => setSetup2faPin(e.target.value.replace(/\D/g, ''))}
                              className="w-full p-2 bg-slate-900 border border-indigo-500/30 focus:border-emerald-500 outline-none text-center text-sm font-mono tracking-widest text-emerald-400 rounded-lg"
                              required
                            />
                          </div>

                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => { sfx.playClick(); setIs2faEnabling(false); }}
                              className="text-[9px] text-slate-400 hover:text-white px-2 py-1 cursor-pointer"
                            >
                              HỦY BỎ
                            </button>
                            <button
                              onClick={() => handleToggle2FA(true)}
                              className="text-[9.5px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded cursor-pointer transition-colors"
                            >
                              XÁC NHẬN BẬT
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-end pt-1">
                          {user.twoFactorEnabled ? (
                            <button
                              onClick={() => handleToggle2FA(false)}
                              className="py-1.5 px-3 rounded-lg text-[9.5px] font-black font-sans bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/25 cursor-pointer transition-colors uppercase tracking-wider"
                            >
                              🚫 Gỡ bỏ rào chắn 2FA
                            </button>
                          ) : (
                            <button
                              onClick={() => { sfx.playClick(); setIs2faEnabling(true); }}
                              className="py-1.5 px-3 rounded-lg text-[9.5px] font-black font-sans bg-indigo-500 hover:bg-indigo-400 text-white cursor-pointer transition-colors uppercase tracking-wider"
                            >
                              🔒 Kích hoạt Rào chắn 2FA
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Disconnect radio station list logout */}
                    <div className="flex justify-between items-center pt-3 border-t border-slate-850">
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-mono">
                        <Clock className="h-3 w-3" /> Phiên kiểm dịch an toàn
                      </div>
                      
                      <button
                        onClick={handleLogout}
                        className="py-1.5 px-4 bg-slate-950 border border-slate-800 hover:border-red-500/40 text-red-400 hover:bg-red-550/10 rounded-xl text-xs font-black font-sans flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <LogOut className="h-3.5 w-3.5" /> GHÉT KẾT NỐI (SIGNOUT)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
