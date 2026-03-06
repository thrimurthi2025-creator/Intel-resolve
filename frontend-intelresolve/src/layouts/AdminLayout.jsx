import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Building2,
  FileText,
  Activity,
  LogOut,
  Bell,
  User,
  Settings,
  ChevronRight,
  Search,
  Globe,
  Plus,
} from "lucide-react";

const keralaLogo = "/government-of-kerala-seeklogo.png";

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/departments", label: "Departments", icon: Building2 },
    { path: "/admin/complaints", label: "Complaints", icon: FileText },
    { path: "/admin/tracking", label: "Tracking", icon: Activity },
    { path: "/admin/profile", label: "Settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-primary-dark text-slate-100 font-sans selection:bg-secondary selection:text-white overflow-hidden">
      {/* Simple Background Gradient */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20 bg-gradient-to-br from-secondary/10 via-transparent to-accent/5"></div>

      {/* Sidebar - Clean & Flat */}
      <aside className="w-72 bg-primary flex flex-col z-20 relative border-r border-white/5">
        <div className="h-24 flex items-center px-8 gap-4">
          <div className="h-10 w-10 bg-black rounded-full flex items-center justify-center p-2 border border-white/10 shrink-0">
            <img
              src={keralaLogo}
              alt="Logo"
              className="h-full w-full object-contain brightness-0 invert"
            />
          </div>
          <div className="flex flex-col truncate">
            <span className="text-sm font-bold text-white tracking-tight leading-none mb-1">
              IntelResolve
            </span>
            <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
              Admin Portal
            </span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all group ${
                isActive(item.path)
                  ? "bg-secondary text-white shadow-lg shadow-secondary/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 mx-4 mb-6">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-400 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-10 bg-primary/30 backdrop-blur-md border-b border-white/5">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-white">
              {navItems.find((i) => isActive(i.path))?.label || "Overview"}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-2 w-64 focus-within:border-secondary/50 transition-all">
              <Search className="w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search everything..."
                className="bg-transparent border-none focus:ring-0 text-xs text-white placeholder-slate-600 w-full ml-2"
              />
            </div>

            <div className="flex items-center gap-4 pl-6 border-l border-white/10">
              <button className="p-2 text-slate-400 hover:text-white transition-colors relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full border-2 border-primary"></span>
              </button>

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold text-white leading-none mb-1">
                    {user?.name || "Admin"}
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Super Admin
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden">
                  {user?.image ? (
                    <img
                      src={user.image}
                      alt="User"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
