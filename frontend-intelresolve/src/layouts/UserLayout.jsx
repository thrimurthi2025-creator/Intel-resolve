import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  Bell,
  User,
  PlusCircle,
  List,
  ShieldCheck,
  ChevronRight,
  Zap,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import keralaLogo from "../assets/images.png";

export default function UserLayout() {
  const { language, t, toggleLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => {
    if (
      path === "/user/complaints" &&
      location.pathname.includes("/user/edit-complaint")
    )
      return true;
    if (
      path === "/user/tracking" &&
      location.pathname.includes("/user/tracking/")
    )
      return true;
    return location.pathname === path;
  };

  const navItems = [
    { path: "/user/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    {
      path: "/user/create-complaint",
      label: t("reportIncident"),
      icon: PlusCircle,
    },
    { path: "/user/complaints", label: t("myComplaints"), icon: List },
    { path: "/user/tracking", label: t("liveTracking"), icon: FileText },
    { path: "/user/profile", label: t("profile"), icon: User },
  ];

  return (
    <div className="flex h-screen bg-[#05080f] text-gray-100 font-sans selection:bg-secondary selection:text-[#0a0f1a] overflow-hidden">
      {/* Premium Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Base Dark Layer */}
        <div className="absolute inset-0 bg-[#05080f]"></div>

        {/* The Kerala Hero Image Background */}
        <img
          src="/kerala_hero.png"
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover opacity-10 blur-[2px] scale-110"
        />

        {/* Dynamic Overlays & Glows */}
        <div className="absolute top-0 right-0 w-[60vw] h-[60vh] bg-secondary/10 rounded-full blur-[150px] mix-blend-screen opacity-50 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[60vw] h-[60vh] bg-blue-600/10 rounded-full blur-[150px] mix-blend-screen opacity-50"></div>

        {/* Texture & Gradients */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#05080f] via-transparent to-[#05080f]/50"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] brightness-125 contrast-150"></div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Premium Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-[280px] bg-[#0a0f1a]/80 backdrop-blur-2xl border-r border-white/5 flex flex-col z-50 transition-transform duration-500 lg:relative lg:translate-x-0 ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="absolute inset-y-0 right-0 w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>

        {/* Brand Header */}
        <div className="h-24 flex items-center px-8 border-b border-white/5 gap-4 relative">
          <div className="absolute bottom-0 left-8 right-8 h-[1px] bg-gradient-to-r from-secondary/50 to-transparent"></div>
          <div className="relative">
            <div className="absolute inset-0 bg-secondary/20 blur-xl rounded-full"></div>
            <img
              src={keralaLogo}
              alt="Logo"
              className="h-12 w-12 object-contain relative z-10 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 tracking-tight">
              {t("portalName")}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <ShieldCheck className="w-3 h-3 text-secondary" />
              <span className="text-[9px] font-black text-secondary tracking-[0.2em] uppercase">
                {t("citizenNode")}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Core */}
        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto custom-scrollbar">
          <div className="px-4 mb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">
              {t("mainMenu")}
            </span>
          </div>

          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`group relative flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 overflow-hidden ${
                  active
                    ? "text-[#0a0f1a]"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-gradient-to-r from-secondary to-secondary/80"
                  ></motion.div>
                )}

                <div className="flex items-center gap-3 relative z-10">
                  <item.icon
                    className={`w-5 h-5 transition-transform duration-300 ${active ? "text-[#0a0f1a]" : "text-gray-500 group-hover:text-secondary group-hover:scale-110"}`}
                  />
                  <span className="tracking-wide">{item.label}</span>
                </div>

                {active && (
                  <ChevronRight className="w-4 h-4 text-[#0a0f1a] opacity-70 relative z-10" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* System Status / Logout Footer */}
        <div className="p-6 border-t border-white/5 space-y-4 bg-gradient-to-t from-black/20 to-transparent">
          <div className="px-4 py-3 bg-[#121927] rounded-xl border border-white/5 flex items-center justify-between group cursor-help">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-[pulse_2s_ease-in-out_infinite]"></div>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                {t("status")}
              </span>
            </div>
            <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">
              {t("online")}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="group relative flex items-center justify-center gap-3 w-full px-4 py-3.5 bg-red-500/10 hover:bg-red-500 rounded-2xl border border-red-500/20 text-red-400 hover:text-white transition-all duration-300 overflow-hidden"
          >
            <LogOut className="w-4 h-4 relative z-10 transition-transform group-hover:-translate-x-1" />
            <span className="text-xs font-black uppercase tracking-[0.2em] relative z-10">
              {t("logout")}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Arena */}
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-24 bg-transparent flex items-center justify-between px-6 md:px-10 relative z-20">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2.5 bg-white/5 rounded-xl border border-white/10 text-white"
            >
              <List className="w-5 h-5" />
            </button>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              {navItems.find((i) => isActive(i.path))?.label || t("workspace")}
            </h1>
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
              <Zap className="w-3.5 h-3.5 text-secondary" />
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                {t("fastTrack")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-4 py-2 bg-secondary/10 hover:bg-secondary/20 border border-secondary/30 rounded-full transition-all group"
            >
              <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em]">
                {language === "en" ? "മലയാളം" : "English"}
              </span>
            </button>

            <button className="relative p-2.5 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-colors group">
              <Bell className="w-5 h-5 text-gray-400 group-hover:text-white" />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-[#0a0f1a] shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
            </button>
            <div className="flex items-center gap-4 pl-3 md:pl-6 border-l border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white tracking-wide">
                  {user?.name === "System Administrator"
                    ? "Citizen"
                    : user?.name || "Citizen"}
                </p>
                <p className="text-[10px] font-black text-secondary tracking-[0.2em] uppercase">
                  {t("authorized")}
                </p>
              </div>
              <Link
                to="/user/profile"
                className="relative group cursor-pointer"
              >
                <div className="absolute inset-0 bg-secondary/20 rounded-2xl blur group-hover:bg-secondary/40 transition-colors"></div>
                <div className="w-11 h-11 rounded-2xl bg-[#121927] border border-secondary/30 flex items-center justify-center text-secondary relative z-10 shadow-xl">
                  <User className="w-5 h-5" />
                </div>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto px-6 md:px-10 pb-10 custom-scrollbar relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
