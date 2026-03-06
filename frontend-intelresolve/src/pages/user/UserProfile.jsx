import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Shield,
  Lock,
  Key,
  CheckCircle2,
  Settings,
  Zap,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import api from "../../api";
import toast from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

export default function UserProfile() {
  const { t } = useLanguage();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    currentPassword: "",
    newPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put("/auth/profile", formData);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
      setIsEditing(false);
      toast.success(t("profileUpdated") || "Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-5xl mx-auto space-y-8 px-4 md:px-0 pb-10"
    >
      {/* Profile Header */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden bg-[#0a0f1a]/60 backdrop-blur-2xl rounded-[3rem] p-8 md:p-12 border border-white/5 shadow-2xl group"
      >
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-secondary/5 rounded-full blur-[100px] pointer-events-none -mt-40 -mr-40 group-hover:bg-secondary/10 transition-colors duration-700"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10 text-center md:text-left">
          <div className="relative">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-[2.5rem] bg-gradient-to-br from-secondary/20 to-blue-500/20 border-4 border-[#0a0f1a] shadow-2xl flex items-center justify-center relative overflow-hidden group/avatar">
              <span className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/40">
                {user?.name?.charAt(0) || "U"}
              </span>
              <div className="absolute inset-0 bg-secondary/10 opacity-0 group-hover/avatar:opacity-100 transition-opacity"></div>
            </div>
            <div className="absolute -bottom-2 -right-2 p-3 bg-secondary rounded-2xl shadow-xl border-4 border-[#0a0f1a] transform hover:scale-110 transition-transform cursor-pointer">
              <Shield className="w-5 h-5 text-primary-dark" />
            </div>
          </div>

          <div className="flex-1 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter">
                  {user?.name === "System Administrator"
                    ? "Citizen"
                    : user?.name || "Citizen"}
                </h2>
                <div className="px-4 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] font-black uppercase text-green-500 tracking-widest">
                    {t("authorized")}
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm md:text-lg font-medium max-w-xl">
                Registered citizen of Kerala. Contributing to a transparent and
                efficient resolution ecosystem.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <div className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-2 text-xs font-bold text-gray-300">
                <Mail className="w-4 h-4 text-secondary/70" /> {user?.email}
              </div>
              <div className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-2 text-xs font-bold text-gray-300">
                <Phone className="w-4 h-4 text-secondary/70" />{" "}
                {user?.phone || "N/A"}
              </div>
              <div className="px-5 py-2.5 bg-secondary/10 border border-secondary/20 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase text-secondary tracking-widest">
                <Zap className="w-3.5 h-3.5" /> {t("fastTrack")}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Information Controls */}
        <motion.div
          variants={itemVariants}
          className="bg-[#0a0f1a]/60 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-8 md:p-10 shadow-2xl space-y-8"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-secondary/10 rounded-2xl group-hover:scale-110 transition-transform">
                <Settings className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {t("basicInfo")}
                </h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                  Manage core credentials
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-5 py-2.5 bg-white/5 hover:bg-white text-gray-400 hover:text-primary-dark rounded-xl text-xs font-black uppercase tracking-widest transition-all border border-white/5 hover:border-white shadow-xl"
            >
              {isEditing ? t("cancel") : t("edit") || "Modify"}
            </button>
          </div>

          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="relative group">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-secondary transition-colors" />
              <input
                type="text"
                disabled={!isEditing}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full pl-14 pr-6 py-4 bg-black/40 border border-white/10 rounded-[1.5rem] focus:ring-1 focus:ring-secondary focus:border-secondary transition-all outline-none text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed group-hover:border-white/20"
                placeholder="Full Name"
              />
              <label className="absolute -top-2.5 left-5 px-3 bg-[#0a0f1a] text-[10px] font-black text-secondary/60 uppercase tracking-[0.2em]">
                {t("fullName") || "Full Identity"}
              </label>
            </div>

            <div className="relative group">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
              <input
                type="email"
                disabled={true}
                value={formData.email}
                className="w-full pl-14 pr-6 py-4 bg-black/40 border border-white/10 rounded-[1.5rem] text-gray-500 font-medium opacity-50 cursor-not-allowed"
                placeholder="Email Address"
              />
              <label className="absolute -top-2.5 left-5 px-3 bg-[#0a0f1a] text-[10px] font-black text-gray-500/60 uppercase tracking-[0.2em]">
                {t("email") || "System Endpoint"}
              </label>
            </div>

            <div className="relative group">
              <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-secondary transition-colors" />
              <input
                type="text"
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full pl-14 pr-6 py-4 bg-black/40 border border-white/10 rounded-[1.5rem] focus:ring-1 focus:ring-secondary focus:border-secondary transition-all outline-none text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed group-hover:border-white/20"
                placeholder="Phone Number"
              />
              <label className="absolute -top-2.5 left-5 px-3 bg-[#0a0f1a] text-[10px] font-black text-secondary/60 uppercase tracking-[0.2em]">
                {t("phone") || "Verified Link"}
              </label>
            </div>

            {isEditing && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                type="submit"
                disabled={loading}
                className="w-full py-4.5 bg-secondary text-primary-dark rounded-[1.5rem] font-black uppercase tracking-widest text-xs hover:scale-[1.02] transition-all shadow-[0_15px_30px_-5px_var(--color-secondary-op)] disabled:opacity-50 flex items-center justify-center gap-3 mt-8 h-14"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
                {t("saveChanges")}
              </motion.button>
            )}
          </form>
        </motion.div>

        {/* Security / Password Module */}
        <motion.div
          variants={itemVariants}
          className="bg-[#0a0f1a]/60 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-8 md:p-10 shadow-2xl space-y-8"
        >
          <div className="flex items-center gap-4 border-b border-white/10 pb-6">
            <div className="p-3 bg-red-500/10 rounded-2xl group-hover:scale-110 transition-transform">
              <Lock className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                {t("secSecurity") || "Security Protocols"}
              </h3>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                Manage access keys
              </p>
            </div>
          </div>

          <form className="space-y-6">
            <div className="relative group">
              <Key className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-red-400 transition-colors" />
              <input
                type="password"
                className="w-full pl-14 pr-6 py-4 bg-black/40 border border-white/10 rounded-[1.5rem] focus:ring-1 focus:ring-red-400 transition-all outline-none text-white font-medium group-hover:border-white/20"
                placeholder="Current Access Key"
              />
              <label className="absolute -top-2.5 left-5 px-3 bg-[#0a0f1a] text-[10px] font-black text-red-400/60 uppercase tracking-[0.2em]">
                {t("currPass") || "Current Key"}
              </label>
            </div>

            <div className="relative group">
              <Key className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-focus-within:text-green-400 transition-colors" />
              <input
                type="password"
                className="w-full pl-14 pr-6 py-4 bg-black/40 border border-white/10 rounded-[1.5rem] focus:ring-1 focus:ring-green-400 transition-all outline-none text-white font-medium group-hover:border-white/20"
                placeholder="New Access Key"
              />
              <label className="absolute -top-2.5 left-5 px-3 bg-[#0a0f1a] text-[10px] font-black text-green-400/60 uppercase tracking-[0.2em]">
                {t("newPass") || "Next-Gen Key"}
              </label>
            </div>

            <button
              type="button"
              className="w-full py-4.5 bg-white/5 border border-white/10 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-[10px] hover:bg-white hover:text-primary-dark transition-all shadow-xl flex items-center justify-center gap-3 mt-8 h-14"
            >
              {t("updatePassword")}
            </button>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
}
