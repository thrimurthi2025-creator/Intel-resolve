import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Bell,
  User,
  Building2,
  FileText,
} from "lucide-react";
import keralaLogo from "../assets/images.png";

export default function DepartmentLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const navItems = [
    {
      path: "/department/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      path: "/department/complaints",
      label: "Complaints",
      icon: FileText,
    },
    {
      path: "/department/departments",
      label: "Departments",
      icon: Building2,
    },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white overflow-hidden">
      {/* Background with Subtle Accents */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.05),transparent)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(220,38,38,0.03),transparent)]"></div>
      </div>

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/60 backdrop-blur-3xl border-r border-white/5 flex flex-col z-10 relative shadow-2xl">
        <div className="h-20 flex items-center px-6 border-b border-white/5 gap-3">
          <div className="relative">
            <img
              src={keralaLogo}
              alt="Logo"
              className="h-10 w-10 object-contain"
            />
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.8)]"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white uppercase tracking-tighter">
              INTEL<span className="text-blue-500">RESOLVE</span>
            </span>
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
              District Unit
            </span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-500 group ${
                isActive(item.path)
                  ? "bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-[0_0_20px_rgba(37,99,235,0.1)]"
                  : "text-slate-500 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <item.icon
                className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive(item.path) ? "text-blue-500" : ""}`}
              />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 bg-slate-950/40">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-500/70 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all text-xs font-black uppercase tracking-widest group"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Abort Session
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {/* Navbar */}
        <header className="h-20 bg-slate-900/40 backdrop-blur-3xl border-b border-white/5 flex items-center justify-between px-8 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="flex gap-1">
              <div className="w-1.5 h-3.5 bg-red-600 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-3.5 bg-blue-600 rounded-full animate-pulse [animation-delay:0.2s]"></div>
            </div>
            <h1 className="text-xl font-black text-white uppercase tracking-tighter">
              {navItems.find((i) => isActive(i.path))?.label || "Terminal"}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative text-slate-500 hover:text-blue-400 transition-colors group">
              <Bell className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-600 rounded-full border-2 border-slate-900 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.5)]"></span>
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-white/5">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-blue-500 border border-white/5 shadow-inner">
                <User className="w-5 h-5" />
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-white">
                  {user?.name || "Department User"}
                </p>
                <p className="text-xs text-violet-400 uppercase tracking-wider">
                  {user?.department || "Department"}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
