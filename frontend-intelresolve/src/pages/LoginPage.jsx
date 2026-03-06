import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Lock,
  User,
  Mail,
  Shield,
  Fingerprint,
  ChevronRight,
  Globe,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const keralaLogo = "/government-of-kerala-seeklogo.png";

export default function LoginPage() {
  const { t, language, toggleLanguage } = useLanguage();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    aadhaarNumber: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!isLogin && formData.password !== formData.confirmPassword) {
      toast.error(t("passwordsDoNotMatch") || "Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            aadhaarNumber: formData.aadhaarNumber,
          };

      const response = await api.post(endpoint, payload);
      localStorage.setItem("user", JSON.stringify(response.data));
      toast.success(
        isLogin
          ? t("loginSuccess") || "Login successful!"
          : t("regSuccess") || "Registration successful!",
      );

      if (
        response.data.role === "admin" ||
        response.data.role === "superadmin"
      ) {
        navigate("/admin/dashboard");
      } else if (response.data.role === "department") {
        navigate("/department/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-dark relative font-sans text-slate-100 flex items-center justify-center p-4 overflow-hidden">
      {/* Background Layer */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(var(--color-secondary-rgb),0.1),transparent_70%)]"></div>
        <div className="absolute inset-0 bg-primary/40 backdrop-blur-[2px]"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex justify-end mb-6">
          <button
            onClick={toggleLanguage}
            className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-secondary hover:border-secondary transition-all flex items-center gap-2"
          >
            <Globe className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">
              {language === "en" ? "മലയാളം" : "English"}
            </span>
          </button>
        </div>

        {/* Header Logo */}
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-black rounded-full p-4 mb-4 border border-white/10 shadow-2xl">
            <img
              src={keralaLogo}
              alt="Logo"
              className="w-full h-full object-contain brightness-0 invert"
            />
          </div>
          <h2 className="text-xs font-bold tracking-widest text-secondary uppercase mb-1">
            Government of Kerala
          </h2>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            IntelResolve Portal
          </h1>
        </div>

        <div className="bg-primary/60 border border-white/10 rounded-[2rem] shadow-2xl p-6 md:p-8 backdrop-blur-2xl">
          <div className="text-center mb-8">
            <h2 className="text-lg font-black text-white uppercase tracking-tight">
              {isLogin ? t("citizenAccess") : t("joinRegistry")}
            </h2>
            <p className="text-slate-500 text-[10px] md:text-xs mt-1 font-medium leading-relaxed">
              {isLogin ? t("securePortalDesc") : t("unifiedIdentityDesc")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  {t("fullName")}
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-700"
                    placeholder="John Doe"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  {t("aadhaarNumber")}
                </label>
                <div className="relative">
                  <Fingerprint className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    name="aadhaarNumber"
                    value={formData.aadhaarNumber}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-700"
                    placeholder="1234 5678 9012"
                    maxLength={12}
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                {t("email")}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-700"
                  placeholder="citizen@gmail.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                {t("password") || "Secret Key"}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-700"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  {t("confirmPassword") || "Verify Secret Key"}
                </label>
                <div className="relative">
                  <Shield className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/5 rounded-xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-700"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between text-[10px] pt-1">
                <label className="flex items-center gap-2 text-slate-500 cursor-pointer font-bold uppercase tracking-widest">
                  <input
                    type="checkbox"
                    className="w-3.5 h-3.5 rounded border-white/10 bg-black/40 text-secondary focus:ring-0"
                  />
                  Stay Signed In
                </label>
                <button
                  type="button"
                  className="text-secondary hover:underline font-black uppercase tracking-widest"
                >
                  {t("forgotAccess")}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-secondary hover:bg-white text-primary-dark font-black uppercase tracking-[0.2em] rounded-xl shadow-lg transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-2 text-[11px] disabled:opacity-50"
            >
              {isLogin ? t("signInSecurely") : t("createAccount")}
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">
              {isLogin ? "New to the platform?" : "Already have an account?"}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-secondary font-black hover:underline"
              >
                {isLogin ? t("registerNow") : t("loginNow")}
              </button>
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="mt-8 flex items-center justify-center gap-2 text-slate-500 hover:text-white text-[11px] font-black uppercase tracking-[0.2em] transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          {t("backToHome")}
        </Link>
      </div>
    </div>
  );
}
