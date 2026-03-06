import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import {
  Search,
  MapPin,
  Calendar,
  AlertCircle,
  X,
  Eye,
  Download,
  Filter,
  Zap,
  Activity,
  ShieldCheck,
  ChevronRight,
  Navigation,
  MessageSquare,
  Tag,
  Lock,
} from "lucide-react";
import InteractiveMap from "../../components/InteractiveMap";
import api from "../../api";

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  // Modal states
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const user = JSON.parse(localStorage.getItem("user"));
  const assignedDistrict = user?.district || "District Command";

  const prevCountRef = useRef(null);
  const notificationSound = useRef(
    new Audio(
      "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
    ),
  );

  // Polling for "Real-time" effect
  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchComplaints = async () => {
    try {
      if (!user || !user.district) return;

      const res = await api.get(`/department/complaints/${user.district}`);
      const data = res.data;

      // Sound notification for new complaints
      if (prevCountRef.current !== null && data.length > prevCountRef.current) {
        notificationSound.current
          .play()
          .catch((e) => console.warn("Audio playback blocked:", e));
        toast.success("New incident intercepted!", {
          icon: "🔔",
          style: {
            borderRadius: "1rem",
            background: "#0f172a",
            color: "#fff",
            border: "1px solid rgba(59, 130, 246, 0.5)",
          },
        });
      }
      prevCountRef.current = data.length;

      setComplaints(data);
    } catch (err) {
      console.warn("Silent fetch failure (polling)", err.message);
    } finally {
      if (loading) setLoading(false);
    }
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "pending").length,
    inProgress: complaints.filter((c) => c.status === "in-progress").length,
    resolved: complaints.filter((c) => c.status === "resolved").length,
  };

  const handleOpenDetails = (complaint) => {
    setSelectedComplaint(complaint);
    setIsModalOpen(true);
  };

  // Filtering
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch = (c.complaintId + (c.citizenName || ""))
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    const matchesDate =
      !dateFilter ||
      new Date(c.createdAt).toISOString().split("T")[0] === dateFilter;
    const matchesLocation =
      !locationFilter ||
      (c.location?.address || c.district || "")
        .toLowerCase()
        .includes(locationFilter.toLowerCase());
    return matchesSearch && matchesStatus && matchesDate && matchesLocation;
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredComplaints.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage);

  const getStatusConf = (status) => {
    switch (status) {
      case "pending":
        return {
          color: "text-red-500 bg-red-500/10 border-red-500/20",
          label: "Urgent",
        };
      case "in-progress":
        return {
          color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
          label: "Active",
        };
      case "resolved":
        return {
          color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
          label: "Closed",
        };
      default:
        return {
          color: "text-slate-500 bg-slate-500/10 border-slate-500/20",
          label: "Unknown",
        };
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-[1700px] mx-auto space-y-10 min-h-screen">
      {/* Header Info - Common Detail */}
      <div className="bg-gradient-to-r from-blue-500/10 to-transparent p-8 rounded-[2.5rem] border border-blue-500/20 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
            Station Command: {assignedDistrict}
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Secure uplink active. Monitoring all incoming signals for the
            sector.
          </p>
        </div>
        <div className="flex gap-8 items-center">
          <div className="text-right border-r border-white/10 pr-8">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.4em]">
              Uplink Time
            </p>
            <p className="text-sm text-white font-mono">
              {new Date().toLocaleTimeString()}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.4em]">
              Link Status
            </p>
            <p className="text-sm text-emerald-400 font-black uppercase">
              Authenticated
            </p>
          </div>
        </div>
      </div>

      {/* Dynamic Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 border-b border-white/5 pb-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]"></span>
            <span className="text-[10px] uppercase font-black tracking-[0.4em] text-slate-500 font-mono">
              Operations Dashboard
            </span>
          </div>
          <h2 className="text-5xl font-black text-white uppercase tracking-tighter leading-none">
            {assignedDistrict} <span className="text-slate-700">/</span> Intel
          </h2>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-slate-500 max-w-lg text-sm font-medium">
              Real-time surveillance monitoring and incident response terminal
              for the district command.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-wrap gap-4 w-full lg:w-auto"
        >
          <div className="relative group w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search ID/Unit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900/60 border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-all shadow-inner"
            />
          </div>

          <div className="relative w-full sm:w-auto">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-48 bg-slate-900/60 border border-white/5 rounded-2xl pl-12 pr-10 py-4 text-sm text-slate-200 appearance-none font-bold uppercase tracking-widest cursor-pointer focus:outline-none focus:border-blue-500/50"
            >
              <option value="all">Global Status</option>
              <option value="pending">Urgent</option>
              <option value="in-progress">Active</option>
              <option value="resolved">Closed</option>
            </select>
          </div>
        </motion.div>
      </div>

      {/* Modern Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {[
          {
            label: "Total Intercepts",
            value: stats.total,
            color: "text-blue-500",
            icon: Zap,
          },
          {
            label: "Pending Response",
            value: stats.pending,
            color: "text-red-500",
            icon: AlertCircle,
          },
          {
            label: "Active Investigations",
            value: stats.inProgress,
            color: "text-amber-500",
            icon: Activity,
          },
          {
            label: "Resolved Units",
            value: stats.resolved,
            color: "text-emerald-500",
            icon: ShieldCheck,
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className="p-8 bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] shadow-xl group hover:border-white/10 transition-all relative overflow-hidden"
          >
            <div className="relative z-10">
              <div
                className={`p-3 w-fit rounded-2xl bg-white/5 ${item.color} mb-4 group-hover:scale-110 transition-transform`}
              >
                <item.icon className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                {item.label}
              </p>
              <p className="text-4xl font-black text-white">
                {loading ? "---" : item.value}
              </p>
            </div>
            <item.icon
              className={`absolute -bottom-6 -right-6 w-32 h-32 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity ${item.color}`}
            />
          </div>
        ))}
      </motion.div>

      {/* Results Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[3rem] shadow-2xl overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950/50 border-b border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                <th className="py-6 px-10">Reference Code</th>
                <th className="py-6 px-10">Reporting Unit</th>
                <th className="py-6 px-10 text-center">Protocol Level</th>
                <th className="py-6 px-10 text-right text-blue-500">
                  Action Link
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="py-32 text-center text-slate-600 font-mono text-xs uppercase animate-pulse"
                  >
                    Synchronizing tactical uplink...
                  </td>
                </tr>
              ) : currentItems.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-32 text-center">
                    <div className="flex flex-col items-center gap-4 text-slate-600">
                      <ShieldCheck className="w-16 h-16 opacity-10" />
                      <p className="text-xs font-black uppercase tracking-widest">
                        No active signals detected in assigned sector
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentItems.map((c, idx) => {
                  const conf = getStatusConf(c.status);
                  return (
                    <motion.tr
                      key={c._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-white/[0.02] transition-colors group cursor-pointer"
                      onClick={() => handleOpenDetails(c)}
                    >
                      <td className="py-7 px-10">
                        <span className="font-mono text-xs font-bold text-blue-500/80 group-hover:text-blue-400 transition-colors uppercase tracking-widest">
                          # {c.complaintId || c._id.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td className="py-7 px-10">
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-slate-200 group-hover:text-white uppercase transition-colors">
                            {c.citizenName || "ANONYMOUS UNIT"}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-tighter italic">
                            Verified Connection
                          </span>
                        </div>
                      </td>
                      <td className="py-7 px-10">
                        <div
                          className={`mx-auto w-fit px-4 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-lg ${conf.color}`}
                        >
                          {conf.label}
                        </div>
                      </td>
                      <td className="py-7 px-10 text-right">
                        <button className="p-3 bg-white/5 hover:bg-blue-600 text-slate-500 hover:text-white rounded-xl border border-white/5 hover:border-blue-500 transition-all shadow-xl group/btn">
                          <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Tactical Pagination */}
        {!loading && filteredComplaints.length > 0 && (
          <div className="px-10 py-6 bg-slate-950/30 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
              Feed Sector:{" "}
              <span className="text-blue-500">{indexOfFirstItem + 1}</span> -{" "}
              <span className="text-blue-500 font-bold">
                {Math.min(indexOfLastItem, filteredComplaints.length)}
              </span>{" "}
              of{" "}
              <span className="text-slate-400 font-bold">
                {filteredComplaints.length}
              </span>{" "}
              Intercepts
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-6 py-2.5 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg border text-[10px] font-black transition-all ${currentPage === i + 1 ? "bg-blue-600 border-blue-500 text-white shadow-lg" : "border-white/5 text-slate-600 hover:bg-white/5 hover:text-white"}`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="px-6 py-2.5 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Detail Command Modal */}
      <AnimatePresence>
        {isModalOpen && selectedComplaint && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotateX: 10 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.9, rotateX: 10 }}
              className="relative w-full max-w-5xl bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="h-1.5 w-full flex">
                <div className="flex-1 bg-red-600 animate-pulse"></div>
                <div className="flex-1 bg-blue-600 animate-pulse [animation-delay:0.3s]"></div>
              </div>

              <div className="px-12 py-10 bg-slate-800/40 border-b border-white/5 flex justify-between items-center">
                <div className="flex items-center gap-6">
                  <div className="p-4 bg-emerald-600/10 text-emerald-500 rounded-3xl border border-emerald-600/20 shadow-lg">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tighter">
                      INCIDENT FEED:{" "}
                      <span className="text-blue-500">
                        #
                        {selectedComplaint.complaintId ||
                          selectedComplaint._id.slice(-8).toUpperCase()}
                      </span>
                    </h3>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] font-mono mt-1">
                      Status: Open Terminal
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-4 bg-slate-800/50 hover:bg-red-600 text-slate-500 hover:text-white rounded-3xl transition-all border border-white/10 shadow-xl group"
                >
                  <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                </button>
              </div>

              <div className="p-12 overflow-y-auto max-h-[70vh] custom-scrollbar bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.05),transparent)]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                  <div className="lg:col-span-8 space-y-10">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase text-blue-500 tracking-[0.4em]">
                        <Tag className="w-4 h-4" /> Classification
                      </div>
                      <h4 className="text-4xl font-black text-white leading-tight capitalize">
                        {selectedComplaint.title}
                      </h4>
                    </div>

                    <div className="p-10 bg-slate-950/60 border border-white/5 rounded-[2.5rem] relative group overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-red-600"></div>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase text-red-600 tracking-[0.4em] mb-6">
                        <MessageSquare className="w-4 h-4" /> Intercepted
                        Statement
                      </div>
                      <p className="text-slate-300 leading-relaxed text-xl font-medium italic">
                        "{selectedComplaint.description}"
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="p-8 bg-slate-800/30 border border-white/5 rounded-[2rem]">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                          Origin Unit
                        </p>
                        <p className="text-xl font-black text-white uppercase">
                          {selectedComplaint.citizenName || "Anonymous"}
                        </p>
                      </div>
                      <div className="p-8 bg-slate-800/30 border border-white/5 rounded-[2rem]">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                          Sector
                        </p>
                        <p className="text-xl font-black text-white uppercase italic">
                          {selectedComplaint.category || "General"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-8">
                    <div className="p-8 bg-slate-950/50 border border-white/5 rounded-[2.5rem] space-y-6">
                      <div className="flex items-center gap-3">
                        <Navigation className="w-5 h-5 text-blue-500" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          Geolocation
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm italic font-medium">
                        {selectedComplaint.location?.address ||
                          "Satellite Locked"}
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
                                "Activity Zone",
                            }}
                          />
                        </div>
                      ) : (
                        <button
                          disabled
                          className="w-full flex items-center justify-center gap-3 py-5 bg-slate-800 text-slate-500 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-inner cursor-not-allowed"
                        >
                          Telemetry Missing
                        </button>
                      )}
                    </div>

                    <div className="p-8 bg-slate-800/20 border border-white/5 rounded-[2.5rem] space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Download className="w-5 h-5 text-emerald-500" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          Administrative Export
                        </span>
                      </div>
                      <button className="w-full py-4 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-600 hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                        Generate Official Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-12 py-6 bg-slate-950/80 border-t border-white/5 flex justify-between items-center">
                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                  <span className="w-2 h-2 rounded-full bg-blue-700 animate-pulse [animation-delay:0.3s]"></span>
                </div>
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.5em] font-mono">
                  DISTRICT COMMAND UPLINK • SECURE TERMINAL
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <div className="pt-10 flex justify-center opacity-30">
        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em] font-mono">
          Command Center Dashboard • Secure Connection Active
        </p>
      </div>
    </div>
  );
}
