import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Zap,
  ShieldCheck,
  ArrowRight,
  Activity,
  Users,
  ChevronRight,
  Building2,
  Lock,
  MessageSquare,
  ClipboardList,
  CheckCircle2,
  Globe,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const keralaLogo = "/government-of-kerala-seeklogo.png";

export default function LandingPage() {
  const { t, language, toggleLanguage } = useLanguage();

  const features = [
    {
      icon: Zap,
      title: t("instantAnalysis"),
      desc: t("instantAnalysisDesc"),
    },
    {
      icon: ShieldCheck,
      title: t("verifiedSecurity"),
      desc: t("verifiedSecurityDesc"),
    },
    {
      icon: Users,
      title: t("citizenFocused"),
      desc: t("citizenFocusedDesc"),
    },
  ];

  const workflow = [
    {
      icon: MessageSquare,
      title: t("submission"),
      desc: t("submissionDesc"),
    },
    {
      icon: Zap,
      title: t("processing"),
      desc: t("processingDesc"),
    },
    {
      icon: ClipboardList,
      title: t("verification"),
      desc: t("verificationDesc"),
    },
    {
      icon: CheckCircle2,
      title: t("resolution"),
      desc: t("resolutionDesc"),
    },
  ];

  return (
    <div className="min-h-screen bg-primary-dark text-slate-100 font-sans selection:bg-secondary selection:text-white overflow-x-hidden">
      {/* Background Intelligence */}
      <div className="fixed inset-0 z-0">
        <img
          src="/kerala_hero.png"
          alt="Kerala Hero"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-110 blur-sm"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent_70%)]"></div>
        <div className="absolute inset-0 bg-primary/60 backdrop-blur-[2px]"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Simple Nav */}
        <nav className="h-20 flex items-center border-b border-white/5 bg-primary/30 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto w-full px-4 md:px-6 flex justify-between items-center">
            <Link to="/" className="flex items-center gap-4">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center p-2 border border-white/10">
                <img
                  src={keralaLogo}
                  alt="Logo"
                  className="w-full h-full object-contain brightness-0 invert"
                />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xs font-bold text-white uppercase tracking-wider leading-none mb-0.5">
                  Government of Kerala
                </h1>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-[0.2em]">
                  IntelResolve
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-3 md:gap-6">
              <button
                onClick={toggleLanguage}
                className="p-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-secondary hover:border-secondary/50 transition-all flex items-center gap-2"
                title="Switch Language"
              >
                <Globe className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">
                  {language === "en" ? "മലയാളം" : "English"}
                </span>
              </button>
              <Link
                to="/login"
                className="text-[10px] md:text-xs font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-widest hidden sm:block"
              >
                {t("officialLogin")}
              </Link>
              <Link
                to="/login"
                className="px-4 md:px-5 py-2 md:py-2.5 bg-secondary text-primary-dark rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(var(--color-secondary),0.3)]"
              >
                {t("accessPortal")} <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="px-6 py-20 md:py-32 lg:py-40 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20">
              <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse"></div>
              <span className="text-[10px] text-secondary font-bold uppercase tracking-widest">
                {t("activeGovernance")}
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tighter leading-tight">
              {t("smarterWay")} <br />
              <span className="text-secondary">{t("citizenResolution")}</span>
            </h1>

            <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed px-4">
              {t("grievanceRedressal")}
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <Link
                to="/login"
                className="px-8 py-4 bg-secondary text-primary-dark rounded-2xl text-base font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white transition-all shadow-xl"
              >
                {t("lodgeComplaint")} <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-base font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
              >
                {t("trackProgress")}
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Features - Simplified Grid */}
        <section className="px-6 py-20 bg-primary/20 border-y border-white/5">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div
                key={i}
                className="p-8 bg-primary-light border border-white/5 rounded-[2.5rem] space-y-4 hover:border-secondary/30 transition-all group"
              >
                <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {f.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Process Section */}
        <section className="px-6 py-24 md:py-32 text-center">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-16 tracking-tight">
              {t("operationalWorkflow")}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
              {workflow.map((s, i) => (
                <div key={i} className="space-y-6 relative group">
                  <div className="w-16 h-16 bg-[#121927] border border-white/5 rounded-2xl mx-auto flex items-center justify-center text-slate-400 font-bold italic shadow-xl group-hover:border-secondary transition-colors">
                    {i + 1}
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-black text-white uppercase tracking-widest">
                      {s.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 px-6 font-medium leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <footer className="mt-auto py-12 border-t border-white/5 bg-primary/40">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center p-2 border border-white/10">
                <img
                  src={keralaLogo}
                  alt="Logo"
                  className="w-full h-full object-contain brightness-0 invert"
                />
              </div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                © 2026 Government of Kerala
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-6 md:gap-10">
              {["Identity Policy", "Terms of Use", "Help Desk"].map((link) => (
                <Link
                  key={link}
                  className="text-[10px] text-slate-500 hover:text-white uppercase font-black tracking-widest transition-colors"
                >
                  {link}
                </Link>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
