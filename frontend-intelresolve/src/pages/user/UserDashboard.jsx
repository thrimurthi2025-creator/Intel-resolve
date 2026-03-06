import { useState, useEffect } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Shield,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api";
import { motion } from "framer-motion";

import { useLanguage } from "../../context/LanguageContext";

export default function UserDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
    rejected: 0,
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/complaints");
        const complaints = res.data;

        setStats({
          total: complaints.length,
          pending: complaints.filter((c) => c.status === "pending").length,
          resolved: complaints.filter((c) => c.status === "resolved").length,
          rejected: complaints.filter((c) => c.status === "rejected").length,
        });

        setRecentComplaints(complaints.slice(0, 5));
        setLoading(false);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      label: t("totalComplaints"),
      value: stats.total,
      icon: FileText,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
      border: "hover:border-blue-400/50",
    },
    {
      label: t("pending"),
      value: stats.pending,
      icon: Clock,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10",
      border: "hover:border-yellow-400/50",
    },
    {
      label: t("resolved"),
      value: stats.resolved,
      icon: CheckCircle,
      color: "text-green-400",
      bg: "bg-green-400/10",
      border: "hover:border-green-400/50",
    },
    {
      label: t("rejected"),
      value: stats.rejected,
      icon: AlertCircle,
      color: "text-red-400",
      bg: "bg-red-400/10",
      border: "hover:border-red-400/50",
    },
  ];

  const user = JSON.parse(localStorage.getItem("user"));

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
      {/* Premium Kerala Hero Section */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden rounded-[2.5rem] md:rounded-[3rem] bg-[#0a0f1a] border border-white/5 shadow-2xl group min-h-[350px] md:min-h-[400px] flex items-center"
      >
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/kerala_hero.png"
            alt="Kerala Landscapes"
            className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-[20s] ease-linear"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f1a] via-[#0a0f1a]/80 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1a] via-transparent to-transparent"></div>
        </div>

        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[40rem] h-[40rem] bg-secondary/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 p-6 md:p-16 flex flex-col lg:flex-row justify-between items-center w-full gap-8 md:gap-12">
          <div className="space-y-4 md:space-y-6 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/10 border border-secondary/20 rounded-full mx-auto lg:mx-0">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              <span className="text-[10px] font-black uppercase text-secondary tracking-[0.2em]">
                {t("secChannel")}
              </span>
            </div>
            <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-none">
              {t("namaskaram")}, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-blue-400">
                {user?.name === "System Administrator"
                  ? "Citizen"
                  : user?.name || "Citizen"}
              </span>
            </h1>
            <p className="text-sm md:text-lg text-gray-300 font-medium leading-relaxed">
              {t("dashboardDesc")}
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 md:pt-4">
              <Link
                to="/user/create-complaint"
                className="px-6 md:px-8 py-3 md:py-4 bg-white text-primary-dark rounded-2xl font-black uppercase tracking-widest text-[10px] md:text-xs hover:scale-105 transition-all shadow-xl"
              >
                {t("reportIncident")}
              </Link>
              <Link
                to="/user/complaints"
                className="px-6 md:px-8 py-3 md:py-4 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl font-black uppercase tracking-widest text-[10px] md:text-xs text-white transition-all"
              >
                {t("mySubmissions")}
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4 w-full sm:w-auto min-w-[280px]">
            <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-3xl border border-white/10 shadow-2xl space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">
                    {t("secToken")}
                  </p>
                  <p className="text-lg text-white font-mono font-bold tracking-wider uppercase">
                    {user?.id?.slice(-8) || "KS-8392"}
                  </p>
                </div>
                <div className="p-2 bg-secondary/20 rounded-lg">
                  <Shield className="w-4 h-4 text-secondary" />
                </div>
              </div>
              <div className="h-[1px] bg-white/10 w-full"></div>
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-500 uppercase font-black tracking-[0.2em]">
                    {t("sysTime")}
                  </p>
                  <p className="text-xl text-white font-mono font-bold">
                    {new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2 pb-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <p className="text-[9px] text-green-400 font-black uppercase tracking-widest">
                    {t("online")}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 rounded-2xl border border-white/5 bg-gradient-to-r from-blue-500/10 to-transparent flex items-center justify-between group/tip">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">
                {t("urgentAssistance")}
              </p>
              <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            variants={itemVariants}
            key={index}
            className={`relative overflow-hidden bg-[#0d1321]/60 backdrop-blur-xl rounded-[2rem] p-6 md:p-8 border border-white/5 shadow-xl transition-all duration-500 group ${stat.border}`}
          >
            <div
              className={`absolute top-0 right-0 w-32 h-32 ${stat.bg} rounded-bl-[100px] -mr-8 -mt-8 opacity-50 group-hover:scale-110 group-hover:opacity-100 transition-all duration-500`}
            ></div>

            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <div
                  className={`p-3 md:p-4 rounded-2xl ${stat.bg} ${stat.color} backdrop-blur-xl shrink-0`}
                >
                  <stat.icon
                    className="w-6 h-6 md:w-7 md:h-7"
                    strokeWidth={2.5}
                  />
                </div>
                <span className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 tracking-tighter">
                  {stat.value}
                </span>
              </div>
              <h3 className="text-gray-400 text-xs md:text-sm font-bold uppercase tracking-[0.15em]">
                {stat.label}
              </h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity Table */}
      <motion.div
        variants={itemVariants}
        className="bg-[#0a0f1a]/60 backdrop-blur-2xl rounded-[2.5rem] p-6 md:p-8 border border-white/5 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-b from-transparent via-white/[0.02] to-transparent pointer-events-none"></div>

        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-secondary/10 rounded-xl">
              <TrendingUp className="w-5 h-5 text-secondary" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              {t("recentComplaints")}
            </h2>
          </div>
          <Link
            to="/user/complaints"
            className="group flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs sm:text-sm font-bold text-gray-300 hover:text-white transition-all duration-300 border border-white/5 hover:border-white/10"
          >
            {t("viewAll")}{" "}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/5">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#121927]">
              <tr>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
                  {t("subject")}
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
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-[#0a0f1a]">
              {recentComplaints.length > 0 ? (
                recentComplaints.map((complaint) => (
                  <tr
                    key={complaint._id}
                    className="hover:bg-white/[0.02] transition-colors group cursor-pointer"
                  >
                    <td className="px-6 py-5 font-medium text-white group-hover:text-secondary transition-colors">
                      <Link
                        to={`/user/tracking/${complaint._id}`}
                        className="flex items-center gap-2"
                      >
                        {complaint.title}
                      </Link>
                    </td>
                    <td className="px-6 py-5 text-gray-400 font-medium">
                      {complaint.department}
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em]
                        ${
                          complaint.status === "resolved"
                            ? "bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_10px_rgba(74,222,128,0.1)]"
                            : complaint.status === "rejected"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_10px_rgba(248,113,113,0.1)]"
                              : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shadow-[0_0_10px_rgba(250,204,21,0.1)]"
                        }`}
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
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="p-4 rounded-full bg-white/5">
                        <FileText className="w-6 h-6 text-gray-500" />
                      </div>
                      <p className="text-gray-500 font-medium">
                        {t("noComplaints")}
                      </p>
                      <Link
                        to="/user/create-complaint"
                        className="text-secondary hover:text-white font-bold tracking-wide transition-colors uppercase text-sm"
                      >
                        {t("createNow")}
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}
