import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Building2,
  User,
  Activity,
  Calendar,
  Layers,
  CheckCircle2,
  CircleDashed,
} from "lucide-react";
import { motion } from "framer-motion";
import InteractiveMap from "../../components/InteractiveMap";
import { useLanguage } from "../../context/LanguageContext";

export default function UserComplaintTracking() {
  const { t } = useLanguage();
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const res = await api.get(`/complaints/${id}`);
        const c = res.data;

        setComplaint({
          id: c.complaintId || c._id,
          subject: c.title,
          description: c.description,
          dept: c.department,
          status: c.status.charAt(0).toUpperCase() + c.status.slice(1),
          date: new Date(c.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          location: c.location || null,
          citizen: t("citizen") + ": " + c.user,
          contact: "N/A",
        });

        // Mock timeline based on status
        setTimeline([
          {
            id: 1,
            title: t("complaintRegistered"),
            description: t("complaintReceived"),
            date: new Date(c.createdAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            }),
            status: "completed",
          },
          ...(c.department === "Unassigned"
            ? [
                {
                  id: 2.5,
                  title: t("pendingDeptAssign"),
                  description: t("adminReviewing"),
                  date: t("inProgress"),
                  status: "current",
                },
              ]
            : [
                {
                  id: 2,
                  title:
                    t("currentStatusLabel") + ": " + c.status.toUpperCase(),
                  description: t("complaintIsCurrently") + " " + c.status,
                  date: new Date().toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  status: "current",
                },
              ]),
          ...(c.status === "pending" || c.status === "in-progress"
            ? [
                {
                  id: 3,
                  title: t("resolutionLabel"),
                  description: t("pendingFinalRes"),
                  date: t("upcoming"),
                  status: "upcoming",
                },
              ]
            : []),
        ]);
      } catch (error) {
        console.error("Fetch error", error);
        toast.error(
          t("failedLoadComplaints") || "Failed to load complaint details",
        );
      }
    };

    if (id) fetchComplaint();
  }, [id]);

  if (!complaint)
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 rounded-full border-t-2 border-secondary animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-r-2 border-white/30 animate-[spin_1.5s_reverse_infinite]"></div>
          <p className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-xs font-black text-secondary tracking-[0.2em] uppercase">
            {t("trackingLoading")}
          </p>
        </div>
      </div>
    );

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

  const statusColor = (status) => {
    if (status.toLowerCase() === "resolved")
      return "bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(74,222,128,0.1)]";
    if (status.toLowerCase() === "rejected")
      return "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(248,113,113,0.1)]";
    if (status.toLowerCase() === "in-progress")
      return "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_10px_rgba(96,165,250,0.1)]";
    return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-[0_0_10px_rgba(250,204,21,0.1)]";
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-10"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row items-center md:items-end gap-6 pb-6 border-b border-white/10 text-center md:text-left"
      >
        <Link
          to="/user/complaints"
          className="p-4 bg-[#121927] rounded-2xl hover:bg-white text-gray-400 hover:text-[#0a0f1a] transition-all duration-300 border border-white/5 hover:scale-105 shadow-xl shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h2 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 tracking-tight leading-none">
            {t("livePursuit")}
          </h2>
          <p className="text-xs md:text-sm font-black text-secondary uppercase tracking-[0.2em] mt-3">
            {t("trackingId")}:{" "}
            <span className="text-white font-mono">{complaint.id}</span>
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Details & Map */}
        <div className="lg:col-span-8 space-y-8">
          {/* Main Info Card */}
          <motion.div
            variants={itemVariants}
            className="bg-[#0a0f1a]/60 backdrop-blur-2xl rounded-[2.5rem] p-6 md:p-10 border border-white/5 shadow-2xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-secondary/5 rounded-full blur-[80px] -mr-40 -mt-40 group-hover:bg-secondary/10 transition-colors duration-1000 pointer-events-none"></div>

            <div className="relative z-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
                  {complaint.subject}
                </h3>
                <span
                  className={`px-4 py-2 text-[10px] font-black rounded-full uppercase tracking-[0.2em] border ${statusColor(complaint.status)} shrink-0`}
                >
                  {complaint.status}
                </span>
              </div>

              <div className="bg-[#121927]/50 border border-white/5 rounded-[2rem] p-6 md:p-8 mb-8 relative">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] mb-4">
                  <Activity className="w-4 h-4 text-secondary/70" />{" "}
                  {t("description")}
                </div>
                <p className="text-gray-300 text-sm md:text-base leading-relaxed font-medium">
                  {complaint.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-4 bg-[#121927]/50 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                  <div className="p-3 bg-white/5 rounded-xl text-secondary">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">
                      {t("department")}
                    </p>
                    <p className="text-white font-bold text-xs md:text-sm tracking-wide">
                      {complaint.dept}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-[#121927]/50 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                  <div className="p-3 bg-white/5 rounded-xl text-secondary">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">
                      {t("filedOn")}
                    </p>
                    <p className="text-white font-bold text-xs md:text-sm tracking-wide">
                      {complaint.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-[#121927]/50 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                  <div className="p-3 bg-white/5 rounded-xl text-secondary">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">
                      {t("citizen")}
                    </p>
                    <p className="text-white font-bold text-xs md:text-sm tracking-wide">
                      {complaint.citizen}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-[#121927]/50 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors">
                  <div className="p-3 bg-white/5 rounded-xl text-secondary">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">
                      {t("trackingId")}
                    </p>
                    <p className="text-white font-mono font-bold text-[10px] md:text-xs">
                      {complaint.id.toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map View */}
          <motion.div
            variants={itemVariants}
            className="bg-[#0a0f1a]/60 backdrop-blur-2xl rounded-[2.5rem] p-6 border border-white/5 shadow-2xl relative"
          >
            <div className="flex items-center gap-3 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] mb-6 px-4">
              <MapPin className="w-4 h-4 text-secondary" />{" "}
              {t("incidentLocation")}
            </div>

            {complaint.location?.latitude && complaint.location?.longitude ? (
              <div className="border border-white/10 rounded-[2rem] overflow-hidden shadow-inner h-80 z-0 relative group">
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0a0f1a] to-transparent z-10 pointer-events-none"></div>
                <div className="absolute bottom-4 left-4 right-4 z-20 bg-[#121927]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl">
                  <p className="text-[9px] font-black text-secondary uppercase tracking-[0.2em] mb-1">
                    {t("pinnedAddress") || "Pinned Address"}
                  </p>
                  <p className="text-white font-medium text-xs truncate">
                    {complaint.location.address || t("reportedLocation")}
                  </p>
                </div>
                <InteractiveMap
                  config={{
                    default_center: [
                      complaint.location.latitude,
                      complaint.location.longitude,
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
                    popup_template: t("reportedLocation"),
                  }}
                />
              </div>
            ) : (
              <div className="border border-white/5 rounded-[2rem] bg-[#121927] h-80 flex flex-col items-center justify-center gap-4 text-gray-600 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.02)_0%,transparent_70%)]"></div>
                <MapPin className="w-16 h-16 opacity-10" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">
                  {t("gpsUnavailable")}
                </p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column: Timeline */}
        <div className="lg:col-span-4">
          <motion.div
            variants={itemVariants}
            className="bg-[#0a0f1a] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl sticky top-8 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-full h-32 bg-gradient-to-b from-secondary/5 to-transparent pointer-events-none"></div>

            <h3 className="text-lg font-black text-white mb-10 flex items-center gap-3 uppercase tracking-widest relative z-10">
              <div className="p-2 bg-secondary/10 rounded-lg text-secondary border border-secondary/20">
                <Clock className="w-5 h-5" />
              </div>
              {t("chronicle")}
            </h3>

            <div className="relative pl-6 space-y-10 z-10">
              {/* Timeline Line */}
              <div className="absolute top-2 bottom-6 left-[11px] w-[2px] bg-white/5 rounded-full">
                <div className="w-full bg-gradient-to-b from-secondary to-transparent h-1/2 rounded-full"></div>
              </div>

              {timeline.map((event, index) => (
                <div key={event.id} className="relative group">
                  {/* Timeline Node */}
                  <div className="absolute -left-[33px] top-1">
                    {event.status === "completed" ? (
                      <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shadow-[0_0_15px_rgba(var(--color-secondary),0.4)]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0a0f1a]" />
                      </div>
                    ) : event.status === "current" ? (
                      <div className="w-6 h-6 rounded-full bg-[#121927] border-2 border-secondary flex items-center justify-center relative">
                        <div className="w-2 h-2 rounded-full bg-secondary animate-ping absolute"></div>
                        <div className="w-2 h-2 rounded-full bg-secondary relative z-10"></div>
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-[#121927] border border-white/20 flex items-center justify-center">
                        <CircleDashed className="w-3.5 h-3.5 text-gray-600" />
                      </div>
                    )}
                  </div>

                  <div
                    className={`transition-all duration-300 ${event.status === "upcoming" ? "opacity-50" : "group-hover:translate-x-1"}`}
                  >
                    <span className="text-[9px] text-secondary/80 font-black uppercase tracking-[0.2em] block mb-1">
                      {event.date}
                    </span>
                    <h4 className="text-sm font-bold text-white mb-2 leading-tight">
                      {event.title}
                    </h4>
                    <p className="text-xs text-gray-400 font-medium leading-relaxed bg-[#121927] p-3 rounded-xl border border-white/5">
                      {event.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
