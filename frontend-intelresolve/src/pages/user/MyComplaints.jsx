import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Edit2,
  Trash2,
  Search,
  Filter,
  ArrowRight,
  Loader2,
  Eye,
  X,
  MapPin,
  Navigation,
  Tag,
  MessageSquare,
  Building2,
  Calendar,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import InteractiveMap from "../../components/InteractiveMap";
import api from "../../api";
import toast from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

export default function MyComplaints() {
  const { t } = useLanguage();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/complaints");
      setComplaints(res.data);
    } catch (error) {
      toast.error(t("failedLoadComplaints") || "Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t("confirmDelete"))) {
      try {
        await api.delete(`/complaints/${id}`);
        setComplaints(complaints.filter((c) => c._id !== id));
        if (selectedComplaint?._id === id) setIsModalOpen(false);
        toast.success(t("deleteSuccess"));
      } catch (error) {
        console.error("Failed to delete complaint", error);
        toast.error("Failed to delete complaint");
      }
    }
  };

  const handleOpenModal = (complaint) => {
    setSelectedComplaint(complaint);
    setIsModalOpen(true);
  };

  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success(t("trackIdCopied"));
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredComplaints = complaints.filter(
    (c) =>
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.complaintId &&
        c.complaintId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c._id.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-t-2 border-secondary animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-r-2 border-white/30 animate-[spin_1.5s_reverse_infinite]"></div>
        </div>
      </div>
    );
  }

  const statusColor = (status) => {
    if (status === "resolved")
      return "bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(74,222,128,0.1)]";
    if (status === "rejected")
      return "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(248,113,113,0.1)]";
    if (status === "in-progress")
      return "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_10px_rgba(96,165,250,0.1)]";
    return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-[0_0_10px_rgba(250,204,21,0.1)]";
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
      className="space-y-8"
    >
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-white/10 text-center md:text-left"
      >
        <div>
          <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 tracking-tight">
            {t("myComplaints")}
          </h2>
          <p className="text-gray-400 mt-2 font-medium tracking-wide">
            {t("manageComplaints")}
          </p>
        </div>

        <Link
          to="/user/create-complaint"
          className="group relative inline-flex items-center gap-2 bg-secondary text-primary-dark px-8 py-3.5 rounded-full font-black uppercase tracking-widest hover:bg-white transition-all duration-300 shadow-[0_0_30px_-5px_var(--color-secondary)] overflow-hidden lg:shrink-0"
        >
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
          <span className="relative z-10 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />{" "}
            {t("newComplaint")}
          </span>
        </Link>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-[#0a0f1a]/60 backdrop-blur-2xl rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-secondary/5 rounded-full blur-[80px] -mr-40 -mt-40 pointer-events-none"></div>

        <div className="relative z-10 p-8">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
            <div className="flex items-center gap-3 bg-[#121927] p-2 rounded-2xl border border-white/5 flex-1 w-full shadow-inner focus-within:border-secondary/50 focus-within:ring-1 focus-within:ring-secondary/50 transition-all">
              <div className="p-2 bg-white/5 rounded-xl">
                <Search className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none text-white placeholder-gray-600 focus:outline-none flex-1 text-sm font-medium w-full"
              />
            </div>
            <button className="flex items-center gap-2 px-6 py-4 bg-[#121927] hover:bg-white/5 rounded-2xl border border-white/5 transition-all text-gray-400 hover:text-white font-bold tracking-widest uppercase text-xs">
              <Filter className="w-4 h-4" /> {t("filter")}
            </button>
          </div>

          {/* List */}
          <div className="overflow-x-auto rounded-2xl border border-white/5 bg-[#0a0f1a]/50">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#121927]">
                <tr>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    {t("incReport")}
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    {t("department")}
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    {t("status")}
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                    {t("date")}
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 text-right">
                    {t("actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((complaint) => (
                    <tr
                      key={complaint._id}
                      className="hover:bg-white/[0.02] transition-colors group cursor-pointer"
                      onClick={() => handleOpenModal(complaint)}
                    >
                      <td className="px-6 py-5">
                        <div className="space-y-1">
                          <p className="font-bold text-white tracking-wide group-hover:text-secondary transition-colors">
                            {complaint.title}
                          </p>
                          <p className="text-xs text-gray-500 truncate max-w-xs font-medium">
                            {complaint.description}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border ${
                            complaint.department === "Unassigned"
                              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                              : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                          }`}
                        >
                          {complaint.department === "Unassigned"
                            ? t("pendingAssignment")
                            : complaint.department}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border ${statusColor(complaint.status)}`}
                        >
                          {complaint.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-gray-500 text-sm font-medium">
                        {new Date(complaint.createdAt).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <div
                          className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleOpenModal(complaint)}
                            className="p-2.5 bg-[#121927] hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-white/5 transition-all"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <Link
                            to={`/user/edit-complaint/${complaint._id}`}
                            className="p-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-xl transition-all"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(complaint._id)}
                            className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-all"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-4">
                        <div className="p-5 rounded-full bg-white/5 border border-white/10">
                          <Search className="w-8 h-8 text-gray-500" />
                        </div>
                        <div>
                          <p className="text-gray-400 font-medium mb-1">
                            {t("noComplaintsFound")}
                          </p>
                          {searchTerm === "" && (
                            <Link
                              to="/user/create-complaint"
                              className="text-secondary hover:text-white text-sm font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 mt-4"
                            >
                              {t("createFirstComplaint")}{" "}
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Detail Modal with Map */}
      <AnimatePresence>
        {isModalOpen && selectedComplaint && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-5xl bg-[#0a0f1a] border outline outline-white/5 outline-offset-4 border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              {/* Top ambient glow */}
              <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-secondary/10 to-transparent pointer-events-none"></div>

              {/* Modal Header */}
              <div className="relative px-10 pt-10 pb-6 flex justify-between items-start gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="px-3 py-1 bg-secondary/10 border border-secondary/20 rounded-full flex items-center gap-2">
                      <Tag className="w-3.5 h-3.5 text-secondary" />
                      <span className="text-[10px] font-black text-secondary uppercase tracking-widest">
                        {t("complaintDetail")}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white tracking-tight leading-tight">
                    {selectedComplaint.title}
                  </h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-3 bg-[#121927] hover:bg-white text-gray-400 hover:text-[#0a0f1a] rounded-full border border-white/10 transition-all group shrink-0"
                >
                  <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="px-10 pb-10 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left: Info Grid */}
                  <div className="lg:col-span-7 space-y-6">
                    {/* Description */}
                    <div className="bg-[#121927] border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full blur-[50px] pointer-events-none group-hover:bg-secondary/10 transition-colors"></div>
                      <div className="flex items-center gap-3 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] mb-4">
                        <MessageSquare className="w-4 h-4 text-secondary/70" />{" "}
                        {t("description")}
                      </div>
                      <p className="text-gray-300 leading-relaxed text-sm font-medium">
                        {selectedComplaint.description}
                      </p>
                    </div>

                    {/* Meta Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#121927] border border-white/5 rounded-[2rem] p-6 hover:border-white/10 transition-colors">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">
                          {t("department")}
                        </p>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white/5 rounded-xl">
                            <Building2 className="w-4 h-4 text-secondary" />
                          </div>
                          <p className="text-white font-bold text-sm">
                            {selectedComplaint.department}
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#121927] border border-white/5 rounded-[2rem] p-6 hover:border-white/10 transition-colors">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">
                          {t("currentStatus")}
                        </p>
                        <span
                          className={`inline-flex px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border ${statusColor(selectedComplaint.status)}`}
                        >
                          {selectedComplaint.status}
                        </span>
                      </div>

                      <div className="bg-[#121927] border border-white/5 rounded-[2rem] p-6 hover:border-white/10 transition-colors">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">
                          {t("filedOnLabel")}
                        </p>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white/5 rounded-xl">
                            <Calendar className="w-4 h-4 text-secondary" />
                          </div>
                          <p className="text-white font-bold text-sm">
                            {new Date(
                              selectedComplaint.createdAt,
                            ).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#121927] border border-white/5 rounded-[2rem] p-6 hover:border-secondary/20 transition-colors group relative">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">
                          {t("trackRef")}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-secondary font-mono text-sm font-black truncate max-w-[150px]">
                            {selectedComplaint.complaintId ||
                              selectedComplaint._id}
                          </p>
                          <button
                            onClick={() =>
                              handleCopyId(
                                selectedComplaint.complaintId ||
                                  selectedComplaint._id,
                              )
                            }
                            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-gray-400 hover:text-white ml-auto"
                            title="Copy Tracking ID"
                          >
                            {copiedId ===
                            (selectedComplaint.complaintId ||
                              selectedComplaint._id) ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Map & Actions */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="bg-[#121927] border border-white/5 rounded-3xl p-6">
                      <div className="flex items-center gap-3 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] mb-4">
                        <Navigation className="w-4 h-4 text-secondary" />{" "}
                        {t("locationLabel")}
                      </div>
                      <p className="text-gray-400 text-sm font-medium leading-relaxed mb-6">
                        {selectedComplaint.location?.address || t("noAddress")}
                      </p>

                      <div className="w-full h-56 border border-white/10 rounded-2xl overflow-hidden relative group">
                        <div className="absolute inset-0 bg-secondary/10 group-hover:bg-transparent transition-colors z-10 pointer-events-none"></div>
                        {selectedComplaint.location?.latitude &&
                        selectedComplaint.location?.longitude ? (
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
                                "Reported Location",
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-[#0a0f1a] flex flex-col items-center justify-center gap-4 text-gray-600">
                            <MapPin className="w-12 h-12 opacity-20" />
                            <p className="text-[10px] font-black uppercase tracking-[0.2em]">
                              {t("coordUnavailable")}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons Hub */}
                    <div className="grid grid-cols-2 gap-3">
                      <Link
                        to={`/user/tracking/${selectedComplaint._id}`}
                        onClick={() => setIsModalOpen(false)}
                        className="col-span-2 flex items-center justify-center gap-3 py-4 bg-secondary text-[#0a0f1a] hover:bg-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all shadow-[0_0_20px_rgba(var(--color-secondary),0.3)] transform hover:-translate-y-1"
                      >
                        <Eye className="w-4 h-4" /> {t("trackStatusLive")}
                      </Link>

                      <Link
                        to={`/user/edit-complaint/${selectedComplaint._id}`}
                        onClick={() => setIsModalOpen(false)}
                        className="flex items-center justify-center gap-2 py-4 bg-[#121927] hover:bg-[#1a2333] text-blue-400 border border-white/5 hover:border-blue-500/30 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                      >
                        <Edit2 className="w-4 h-4" /> {t("edit")}
                      </Link>

                      <button
                        onClick={() => handleDelete(selectedComplaint._id)}
                        className="flex items-center justify-center gap-2 py-4 bg-[#121927] hover:bg-red-500/10 text-red-500 border border-white/5 hover:border-red-500/30 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                      >
                        <Trash2 className="w-4 h-4" /> {t("delete")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
