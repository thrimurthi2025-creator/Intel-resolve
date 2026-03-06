import { useState, useEffect } from "react";
import {
  Eye,
  Bell,
  Building2,
  Plus,
  Edit,
  Trash2,
  Shield,
  ArrowRight,
  Search,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function DepartmentTablePage() {
  const [departments, setDepartments] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [deptRes, compRes] = await Promise.all([
        api.get("/departments"),
        api.get("/complaints"),
      ]);
      setDepartments(deptRes.data);
      setComplaints(compRes.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load command data");
    } finally {
      setLoading(false);
    }
  };

  const getNotificationCount = (district) => {
    const normalize = (d) =>
      d
        ?.toLowerCase()
        .replace(/kasargod/g, "kasaragod")
        .replace(/\s+/g, "");

    const normDistrict = normalize(district);

    return complaints.filter(
      (c) => normalize(c.district) === normDistrict && c.status === "pending",
    ).length;
  };

  const handleViewClick = (dept) => {
    navigate(`/department/complaints/${dept.district}`);
  };

  const handleEdit = (dept) => {
    navigate(`/department/departments/edit/${dept._id}`);
  };

  const handleDelete = async (id) => {
    if (
      window.confirm("Authorize permanent removal of this department unit?")
    ) {
      try {
        await api.delete(`/departments/${id}`);
        toast.success("Unit decommissioned successfully");
        fetchData();
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.message || "Decommissioning failed");
      }
    }
  };

  // Apply search across all departments including the Common (All Complaints) module
  const filteredDepartments = departments.filter(
    (dept) =>
      dept.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.district?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <div className="absolute inset-0 border-4 border-red-600 border-b-transparent rounded-full animate-spin [animation-duration:1.5s]"></div>
        </div>
        <p className="text-blue-500 font-black text-xs uppercase tracking-widest animate-pulse">
          Syncing Department Hub...
        </p>
      </div>
    );

  return (
    <div className="space-y-8 p-6 md:p-10 max-w-[1700px] mx-auto min-h-screen">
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
              Administrative Control
            </span>
          </div>
          <h2 className="text-5xl font-black text-white uppercase tracking-tighter leading-none">
            Departments <span className="text-slate-700">/</span> Overview
          </h2>
          <p className="text-slate-500 max-w-lg text-sm font-medium leading-relaxed">
            Manage authorized department units and monitor their real-time
            investigation load across districts.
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
              placeholder="Filter by unit or district..."
              className="w-full bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-slate-200 text-sm focus:outline-none focus:border-blue-500/50 transition-all shadow-2xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Link
            to="/department/departments/new"
            className="flex items-center gap-3 bg-blue-700 hover:bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-[0_12px_24px_-12px_rgba(37,99,235,0.5)] group"
          >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            Add New Unit
          </Link>
        </motion.div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            label: "Station Units",
            value: filteredDepartments.length,
            color: "text-blue-500",
            icon: Building2,
          },
          {
            label: "Active Districts",
            value: [...new Set(filteredDepartments.map((d) => d.district))]
              .length,
            color: "text-red-500",
            icon: ShieldCheck,
          },
          {
            label: "Alert Latency",
            value: "8ms",
            color: "text-emerald-500",
            icon: Activity,
          },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-8 bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] shadow-xl group hover:border-blue-500/20 transition-all"
          >
            <div
              className={`p-3 w-fit rounded-2xl bg-white/5 ${stat.color} mb-4`}
            >
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
              {stat.label}
            </p>
            <p className="text-3xl font-black text-white mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Table Container */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="overflow-x-auto overflow-y-hidden custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-950/50 border-b border-white/5 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                <th className="py-6 px-10">Department Unit</th>
                <th className="py-6 px-10">District Sector</th>
                <th className="py-6 px-10">Communication Feed</th>
                <th className="py-6 px-10 text-center">Active Alerts</th>
                <th className="py-6 px-10 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredDepartments.map((dept, idx) => {
                const pendingCount = getNotificationCount(dept.district);
                return (
                  <motion.tr
                    key={dept._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="hover:bg-white/[0.02] transition-colors group"
                  >
                    <td className="py-7 px-10">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-slate-800 border border-white/5 flex items-center justify-center text-blue-500 shadow-inner group-hover:border-blue-500/30 transition-all">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-slate-200 group-hover:text-white transition-colors uppercase">
                            {dept.name}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                            Unit Logged
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-7 px-10">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-600/50 group-hover:bg-blue-600"></span>
                        <span className="text-sm font-black text-slate-400 group-hover:text-slate-200 uppercase tracking-tighter transition-colors">
                          {dept.district || "GLOBAL"}
                        </span>
                      </div>
                    </td>
                    <td className="py-7 px-10">
                      <div className="space-y-1">
                        <p className="text-sm text-slate-300 font-medium group-hover:text-blue-400 transition-colors">
                          {dept.email}
                        </p>
                        <p className="text-[10px] text-slate-600 font-mono">
                          {dept.contactNumber || "Secure Line"}
                        </p>
                      </div>
                    </td>
                    <td className="py-7 px-10 text-center">
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl border border-white/5 bg-slate-950 shadow-inner">
                        {pendingCount > 0 ? (
                          <>
                            <div className="w-2 h-2 rounded-full bg-red-600 animate-ping"></div>
                            <span className="text-xs font-black text-red-500 uppercase">
                              {pendingCount} Alerts
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-black text-slate-600 uppercase italic">
                            Silence
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-7 px-10 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleViewClick(dept)}
                          className="p-3 bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white rounded-xl border border-blue-500/20 transition-all group/btn shadow-lg"
                        >
                          <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        </button>
                        <button
                          onClick={() => handleEdit(dept)}
                          className="p-3 bg-emerald-600/10 text-emerald-500 hover:bg-emerald-600 hover:text-white rounded-xl border border-emerald-500/20 transition-all group/btn shadow-lg"
                        >
                          <Edit className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        </button>
                        <button
                          onClick={() => handleDelete(dept._id)}
                          className="p-3 bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white rounded-xl border border-red-500/20 transition-all group/btn shadow-lg"
                        >
                          <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              {filteredDepartments.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-32 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Shield className="w-16 h-16 text-slate-800" />
                      <p className="text-lg font-black text-slate-600 uppercase tracking-widest">
                        No Active Units Detected
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Tactical Bottom Bar */}
      <div className="pt-10 flex justify-between items-center border-t border-white/5 opacity-50">
        <div className="flex gap-4">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-700 animate-pulse [animation-delay:0.3s]"></span>
        </div>
        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.5em] font-mono">
          Command Database • Secure Channel Beta-4
        </p>
      </div>
    </div>
  );
}
