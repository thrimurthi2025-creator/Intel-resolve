import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "../../context/LanguageContext";

export default function UserTrackingSearch() {
  const { t } = useLanguage();
  const [complaintId, setComplaintId] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (complaintId.trim()) {
      navigate(`/user/tracking/${complaintId.trim()}`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] relative overflow-hidden px-4">
      {/* Abstract Background Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full md:w-[40rem] h-full md:h-[40rem] bg-secondary/5 rounded-full blur-[100px] pointer-events-none"></div>

      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="text-center space-y-6 relative z-10 w-full max-w-2xl"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring" }}
          className="inline-flex p-5 bg-[#0a0f1a]/80 backdrop-blur-xl rounded-[2rem] border border-white/10 shadow-2xl relative group"
        >
          <div className="absolute inset-0 bg-secondary/20 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <Activity
            className="w-10 h-10 md:w-14 md:h-14 text-secondary relative z-10"
            strokeWidth={1.5}
          />
        </motion.div>

        <div className="space-y-4">
          <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/40 tracking-tight">
            {t("trackYourComplaint")}
          </h2>
          <p className="text-sm md:text-lg text-gray-400 max-w-md mx-auto font-medium">
            {t("enterTrackingId")}
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="w-full relative mt-8 md:mt-12 group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-secondary/50 to-blue-500/50 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex flex-col md:flex-row items-center bg-[#0a0f1a]/90 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-2 shadow-2xl gap-2">
            <div className="flex items-center w-full">
              <div className="pl-6 hidden md:block">
                <Search className="text-gray-500 w-6 h-6 group-focus-within:text-secondary transition-colors" />
              </div>
              <input
                type="text"
                placeholder={t("trackingId")}
                value={complaintId}
                onChange={(e) => setComplaintId(e.target.value)}
                className="w-full px-6 py-4 md:py-5 bg-transparent text-white placeholder-gray-600 outline-none font-mono text-base md:text-lg tracking-wider"
              />
            </div>
            <button
              type="submit"
              disabled={!complaintId.trim()}
              className="w-full md:w-auto bg-secondary text-[#0a0f1a] px-10 py-4 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-sm hover:bg-white hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 disabled:hover:bg-secondary shrink-0 shadow-[0_0_20px_rgba(var(--color-secondary),0.4)]"
            >
              {t("track")}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
