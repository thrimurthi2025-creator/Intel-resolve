import { useState, useEffect } from "react";
import api from "../../api";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Building2,
  FileText,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalDepts: 0,
    totalComplaints: 0,
    pending: 0,
    resolved: 0,
  });

  const [recentComplaints, setRecentComplaints] = useState([]);
  const [departmentStatus, setDepartmentStatus] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/complaints");
        const allComplaints = res.data;

        const pending = allComplaints.filter(
          (c) => c.status === "pending",
        ).length;
        const resolved = allComplaints.filter(
          (c) => c.status === "resolved",
        ).length;
        const total = allComplaints.length;
        const depts = new Set(allComplaints.map((c) => c.department));

        setStats({
          totalDepts: depts.size,
          totalComplaints: total,
          pending: pending,
          resolved: resolved,
        });

        const deptMap = {};
        allComplaints.forEach((c) => {
          if (!deptMap[c.department]) {
            deptMap[c.department] = { total: 0, resolved: 0 };
          }
          deptMap[c.department].total++;
          if (c.status === "resolved") {
            deptMap[c.department].resolved++;
          }
        });

        const deptPerformance = Object.keys(deptMap)
          .map((name, index) => ({
            name,
            efficiency: Math.round(
              (deptMap[name].resolved / deptMap[name].total) * 100,
            ),
            color: [
              "bg-secondary",
              "bg-indigo-500",
              "bg-accent",
              "bg-blue-400",
            ][index % 4],
          }))
          .sort((a, b) => b.efficiency - a.efficiency)
          .slice(0, 4);

        setDepartmentStatus(deptPerformance);

        const recent = allComplaints
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5)
          .map((c) => ({
            id: c._id,
            subject: c.title,
            dept: c.department,
            status: c.status.charAt(0).toUpperCase() + c.status.slice(1),
            time: new Date(c.createdAt).toLocaleDateString(),
          }));

        setRecentComplaints(recent);
      } catch (error) {
        console.error("Dashboard fetch error", error);
      }
    };

    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="bg-primary-light p-6 rounded-2xl border border-white/5 flex flex-col group transition-all hover:border-secondary/20">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClass} bg-opacity-10`}>
          <Icon className={`w-5 h-5 ${colorClass.replace("bg-", "text-")}`} />
        </div>
        <div className="text-[10px] font-bold text-accent px-2 py-0.5 rounded bg-accent/10">
          +4%
        </div>
      </div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
        {title}
      </p>
      <h3 className="text-3xl font-bold text-white">{value}</h3>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      {/* Overview Head */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Welcome back, {user?.name || "Admin"}
          </h2>
          <p className="text-slate-400 text-sm">
            System is running smooth. You have {stats.pending} pending tasks.
          </p>
        </div>
        <button className="px-5 py-2.5 bg-secondary text-white rounded-xl text-sm font-bold shadow-lg shadow-secondary/20 hover:scale-[1.02] transition-all">
          Generate Report
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Departments"
          value={stats.totalDepts}
          icon={Building2}
          colorClass="bg-blue-500"
        />
        <StatCard
          title="Total Complaints"
          value={stats.totalComplaints}
          icon={FileText}
          colorClass="bg-indigo-500"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          colorClass="bg-amber-500"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle}
          colorClass="bg-accent"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Recent Complaints</h3>
            <Link
              to="/admin/complaints"
              className="text-xs font-bold text-secondary hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="bg-primary-light border border-white/5 rounded-2xl divide-y divide-white/5 overflow-hidden">
            {recentComplaints.map((c) => (
              <Link
                key={c.id}
                to={`/admin/tracking/${c.id}`}
                className="flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-400">
                    #{c.id.slice(-3)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white leading-none mb-1">
                      {c.subject}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-medium uppercase">
                      {c.dept} • {c.time}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-md ${
                      c.status === "Resolved"
                        ? "bg-accent/10 text-accent"
                        : "bg-amber-500/10 text-amber-500"
                    }`}
                  >
                    {c.status}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-600" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Agency Performance */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Performance</h3>
          <div className="bg-primary-light border border-white/5 rounded-2xl p-6 space-y-6">
            {departmentStatus.map((dept, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">{dept.name}</span>
                  <span className="text-white">{dept.efficiency}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${dept.color}`}
                    style={{ width: `${dept.efficiency}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
