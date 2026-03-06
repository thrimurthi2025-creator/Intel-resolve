import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Navigation,
  ChevronRight,
  User,
  Shield,
  X,
  RefreshCw,
  Zap,
  Tag,
  MessageSquare,
  ShieldCheck,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import InteractiveMap from "../../components/InteractiveMap";
import { useLocation, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api";
import toast from "react-hot-toast";

export default function ComplaintListPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Use URL parameter for filter
  const user = JSON.parse(localStorage.getItem("user"));
  const { district } = useParams();
  const districtFilter = district || user?.district || "";

  const prevCountRef = useRef(null);
  const notificationSound = useRef(
    new Audio(
      "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
    ),
  );

  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 30000); // 30s tactical polling
    return () => clearInterval(interval);
  }, [districtFilter]);

  const fetchComplaints = async () => {
    try {
      if (!loading) setLoading(true);
      const isCommon =
        districtFilter && districtFilter.toLowerCase() === "common";

      // Ensure we don't pass literal "undefined" string to API
      const safeDistrict = districtFilter === "undefined" ? "" : districtFilter;

      const url =
        safeDistrict && !isCommon
          ? `/complaints/district/${safeDistrict}`
          : "/complaints";
      const res = await api.get(url);

      // Alert on new arrivals
      if (
        prevCountRef.current !== null &&
        res.data.length > prevCountRef.current
      ) {
        notificationSound.current.play().catch(() => {});
        toast.success("New incident reported in sector", {
          icon: "📡",
          style: {
            borderRadius: "1rem",
            background: "#0f172a",
            color: "#fff",
            border: "1px solid rgba(59, 130, 246, 0.5)",
          },
        });
      }
      prevCountRef.current = res.data.length;

      setComplaints(res.data);
    } catch (error) {
      console.error("List fetch error:", error);
      toast.error("Tactical link failure");
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    pending: {
      glow: "shadow-[0_0_15px_rgba(220,38,38,0.2)]",
      text: "text-red-500",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
      icon: Clock,
      label: "Pending",
    },
    "in-progress": {
      glow: "shadow-[0_0_15px_rgba(37,99,235,0.2)]",
      text: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      icon: Zap,
      label: "In Action",
    },
    resolved: {
      glow: "shadow-[0_0_15px_rgba(34,197,94,0.2)]",
      text: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      icon: CheckCircle2,
      label: "Closed",
    },
  };

  const filteredComplaints = complaints
    .filter((c) =>
      (c.complaintId + (c.citizenName || ""))
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const handleStatusUpdate = async (newStatus) => {
    if (selectedComplaint.status === newStatus) return;

    setIsUpdatingStatus(true);
    try {
      await api.put(`/complaints/${selectedComplaint._id}`, {
        status: newStatus,
      });
      toast.success(`Protocol updated to ${newStatus}`);
      setSelectedComplaint({ ...selectedComplaint, status: newStatus });
      fetchComplaints();
    } catch (error) {
      toast.error("Authority denial");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-[1700px] mx-auto space-y-8 min-h-screen bg-transparent">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 border-b border-white/5 pb-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse shadow-[0_0_10px_rgba(220,38,38,1)]"></span>
            <span className="text-[10px] uppercase font-black tracking-[0.4em] text-blue-500 font-mono">
              Live Surveillance Feed
            </span>
          </div>
          <h2 className="text-5xl font-black text-white uppercase tracking-tighter leading-none">
            {districtFilter || "Central"}{" "}
            <span className="text-slate-700">/</span> Command
          </h2>
          <p className="text-slate-500 max-w-lg text-sm font-medium leading-relaxed">
            Authorized portal for real-time investigation management, geospatial
            interception, and resolution logging.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto"
        >
          <div className="relative group w-full sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Filter by ref code or unit..."
              className="w-full bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-slate-200 text-sm focus:outline-none focus:border-blue-500/50 transition-all shadow-2xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={fetchComplaints}
            className="p-4 bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-2xl text-blue-500 hover:text-white hover:bg-blue-600 transition-all shadow-2xl group"
          >
            <RefreshCw
              className={`w-5 h-5 ${loading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"}`}
            />
          </button>
        </motion.div>
      </div>

      {/* Stats Quick View (Advance Level) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Active Investigations",
            value: filteredComplaints.filter((c) => c.status !== "resolved")
              .length,
            color: "text-red-500",
            icon: Activity,
          },
          {
            label: "Completion Rate",
            value: `${Math.round((filteredComplaints.filter((c) => c.status === "resolved").length / (filteredComplaints.length || 1)) * 100)}%`,
            color: "text-emerald-500",
            icon: ShieldCheck,
          },
          {
            label: "System Uptime",
            value: "99.9%",
            color: "text-blue-500",
            icon: Zap,
          },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[2rem] shadow-xl group hover:border-white/10 transition-all"
          >
            <div className="flex justify-between items-start">
              <div
                className={`p-3 rounded-2xl bg-white/5 ${stat.color} group-hover:scale-110 transition-transform`}
              >
                <stat.icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-700" />
            </div>
            <div className="mt-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                {stat.label}
              </p>
              <p className="text-3xl font-black text-white mt-1">
                {stat.value}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tactical List Table */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="overflow-x-auto overflow-y-hidden custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950/50 border-b border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                <th className="py-6 px-10">Unit Ref</th>
                <th className="py-6 px-10">Identity</th>
                <th className="py-6 px-10">Sector Code</th>
                <th className="py-6 px-10 text-center">Protocol Level</th>
                <th className="py-6 px-10 text-right text-blue-500">
                  Access Feed
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="py-32 text-center text-slate-600 font-mono text-xs uppercase animate-pulse"
                  >
                    Scanning encrypted sectors...
                  </td>
                </tr>
              ) : filteredComplaints.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="py-32 text-center text-slate-600 font-mono text-xs uppercase"
                  >
                    No active signals in this district.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c, idx) => {
                  const conf = statusConfig[c.status] || statusConfig.pending;
                  return (
                    <motion.tr
                      key={c._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-white/[0.02] transition-all cursor-pointer group"
                      onClick={() => {
                        setSelectedComplaint(c);
                        setIsDetailModalOpen(true);
                      }}
                    >
                      <td className="py-7 px-10">
                        <span className="font-mono text-xs font-bold text-blue-500/80 group-hover:text-blue-400 transition-colors">
                          # {c.complaintId || c._id.slice(-6).toUpperCase()}
                        </span>
                      </td>
                      <td className="py-7 px-10">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-white/5 flex items-center justify-center text-slate-300 group-hover:border-blue-500/30 transition-all shadow-inner relative">
                            <User className="w-4 h-4" />
                            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-blue-600 rounded-full border-2 border-slate-900 group-hover:animate-ping"></div>
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-200 group-hover:text-white transition-colors">
                              {c.citizenName || "ANONYMOUS"}
                            </p>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter italic">
                              Verified Unit
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-7 px-10 max-w-[300px] truncate">
                        <div className="flex items-center gap-3 text-slate-400 group-hover:text-slate-300 transition-colors">
                          <MapPin className="w-4 h-4 text-red-600/50 group-hover:text-red-600 transition-colors shrink-0" />
                          <span className="text-xs font-medium">
                            {c.location?.address || "Satellite Coordinates"}
                          </span>
                        </div>
                      </td>
                      <td className="py-7 px-10">
                        <div
                          className={`mx-auto w-fit flex items-center gap-2 px-4 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${conf.bg} ${conf.text} ${conf.border} ${conf.glow}`}
                        >
                          <conf.icon className="w-3.5 h-3.5" />
                          {conf.label}
                        </div>
                      </td>
                      <td className="py-7 px-10 text-right">
                        <button className="p-3 bg-white/5 group-hover:bg-blue-600 transition-all text-slate-500 group-hover:text-white rounded-xl border border-white/5 group-hover:border-blue-500 group-hover:shadow-[0_0_20px_rgba(37,99,235,0.3)]">
                          <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Advanced Command Modal (Minimal & Tactical) */}
      <AnimatePresence>
        {isDetailModalOpen && selectedComplaint && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailModalOpen(false)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotateX: 10 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.9, rotateX: 10 }}
              className="relative w-full max-w-5xl bg-slate-900 border border-white/10 rounded-[3rem] shadow-[0_0_100px_rgba(37,99,235,0.15)] overflow-hidden"
            >
              {/* Emergency Accent */}
              <div className="h-1.5 w-full flex">
                <div className="flex-1 bg-red-600 animate-pulse"></div>
                <div className="flex-1 bg-blue-600 animate-pulse [animation-delay:0.3s]"></div>
              </div>

              {/* Modal Header */}
              <div className="px-12 py-10 bg-slate-800/40 border-b border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-6">
                  <div className="p-4 bg-blue-600/10 text-blue-500 rounded-3xl border border-blue-600/20 shadow-lg">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter">
                      Case Log:{" "}
                      <span className="text-blue-500">
                        #
                        {selectedComplaint.complaintId ||
                          selectedComplaint._id.slice(-6).toUpperCase()}
                      </span>
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] font-mono">
                        Status: Secure Line
                      </span>
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,1)]"></div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsDetailModalOpen(false)}
                  className="p-4 bg-slate-800/50 hover:bg-red-600 text-slate-500 hover:text-white rounded-3xl transition-all border border-white/10 shadow-xl group"
                >
                  <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-12 overflow-y-auto max-h-[70vh] custom-scrollbar bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.05),transparent)]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                  {/* Left Column: Context */}
                  <div className="lg:col-span-8 space-y-10">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase text-blue-500 tracking-[0.4em]">
                        <Tag className="w-4 h-4" /> Incident Subject
                      </div>
                      <h4 className="text-4xl font-black text-white leading-tight capitalize">
                        {selectedComplaint.title}
                      </h4>
                    </div>

                    <div className="p-10 bg-slate-950/60 border border-white/5 rounded-[2.5rem] relative group overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase text-red-600 tracking-[0.4em] mb-6">
                        <MessageSquare className="w-4 h-4" /> Full Statement
                      </div>
                      <p className="text-slate-300 leading-relaxed text-xl font-medium italic">
                        "{selectedComplaint.description}"
                      </p>
                      <Zap className="absolute -bottom-6 -right-6 w-32 h-32 text-white/[0.02]" />
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="p-8 bg-slate-800/30 border border-white/5 rounded-[2rem]">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                          Unit Orgin
                        </p>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-blue-600/10 flex items-center justify-center text-blue-500 font-black">
                            {selectedComplaint.citizenName?.charAt(0) || "U"}
                          </div>
                          <p className="text-xl font-black text-white">
                            {selectedComplaint.citizenName || "Unknown Site"}
                          </p>
                        </div>
                      </div>
                      <div className="p-8 bg-slate-800/30 border border-white/5 rounded-[2rem]">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                          Deployment
                        </p>
                        <p className="text-xl font-black text-white uppercase italic">
                          {selectedComplaint.category || "Standard"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="lg:col-span-4 space-y-8">
                    {/* Geospatial Intercept */}
                    <div className="p-8 bg-slate-950/50 border border-blue-500/10 rounded-[2.5rem] space-y-6">
                      <div className="flex items-center gap-3">
                        <Navigation className="w-5 h-5 text-blue-500" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          Intercept Point
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm leading-relaxed font-medium line-clamp-2 italic">
                        {selectedComplaint.location?.address ||
                          "Geolocation Encoded"}
                      </p>
                      {selectedComplaint.location?.latitude &&
                      selectedComplaint.location?.longitude ? (
                        <div className="w-full mt-4 h-48 border border-white/10 rounded-2xl overflow-hidden shadow-[0_10px_20px_-10px_rgba(37,99,235,0.5)]">
                          <InteractiveMap
                            config={{
                              default_center: [
                                selectedComplaint.location.latitude,
                                selectedComplaint.location.longitude,
                              ],
                              default_zoom: 15,
                              min_zoom: 3,
                              max_zoom: 18,
                              scroll_wheel_zoom: false,
                            }}
                            user_interaction={{
                              click_to_add_marker: false,
                              drag_marker: false,
                              show_coordinates: false,
                            }}
                            marker={{
                              popup_template:
                                selectedComplaint.location.address ||
                                "Intercept Point",
                            }}
                          />
                        </div>
                      ) : (
                        <button
                          disabled
                          className="w-full flex items-center justify-center gap-3 py-5 bg-slate-800 text-slate-500 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-inner cursor-not-allowed"
                        >
                          <Shield className="w-4 h-4" /> Telemetry Missing
                        </button>
                      )}
                    </div>

                    {/* Protocol Overrides */}
                    <div className="p-8 bg-slate-900/50 border border-white/5 rounded-[2.5rem] space-y-6">
                      <div className="flex items-center gap-3">
                        <Activity className="w-5 h-5 text-red-600" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          Protocol Sync
                        </span>
                      </div>

                      <div className="flex flex-col gap-3">
                        {["pending", "in-progress", "resolved"].map((st) => {
                          const active = selectedComplaint.status === st;
                          const conf = statusConfig[st];
                          return (
                            <button
                              key={st}
                              disabled={isUpdatingStatus}
                              onClick={() => handleStatusUpdate(st)}
                              className={`flex items-center justify-between px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border-2 transition-all group ${
                                active
                                  ? st === "pending"
                                    ? "bg-red-600 border-red-500 text-white shadow-lg"
                                    : st === "resolved"
                                      ? "bg-emerald-600 border-emerald-500 text-white shadow-lg"
                                      : "bg-blue-700 border-blue-600 text-white shadow-lg"
                                  : "bg-white/5 border-white/5 text-slate-500 hover:border-white/10 hover:text-white"
                              }`}
                            >
                              {isUpdatingStatus && active ? "Syncing..." : st}
                              {active ? (
                                <ShieldCheck className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tactical Footer */}
              <div className="px-12 py-6 bg-slate-950/80 border-t border-white/5 flex justify-between items-center">
                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
                  <span className="w-2 h-2 rounded-full bg-blue-700 animate-ping [animation-delay:0.3s]"></span>
                </div>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.5em] font-mono">
                  SECURE DISTRICT PORTAL • INTERFACE v2.4.9
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
