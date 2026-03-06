import { useState, useEffect } from "react";
import api from "../../api";
import toast from "react-hot-toast";
import {
  Search,
  Filter,
  ExternalLink,
  Calendar,
  Building2,
  ChevronDown,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchComplaints();
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/departments");
      // Filter to get unique department names, preferring HEADQUARTERS or STATE level entries if they exist
      const allDepts = res.data;
      const uniqueNames = Array.from(new Set(allDepts.map((d) => d.name)));
      const unique = uniqueNames.map((name) => {
        const copies = allDepts.filter((d) => d.name === name);
        // Look for a "main" version
        const main = copies.find((d) => {
          const dist = (d.district || "").toUpperCase();
          const type = (d.type || "").toUpperCase();
          const dName = (d.name || "").toUpperCase();
          return (
            dist === "HEADQUARTERS" ||
            dist === "COMMON" ||
            dist === "STATE" ||
            type === "HEADQUARTERS" ||
            dName.includes("HEADQUARTERS") ||
            dName.includes("STATE")
          );
        });
        return main || copies[0];
      });
      setDepartments(unique);
    } catch (error) {
      console.error("Failed to load departments");
    }
  };

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/complaints");
      setComplaints(res.data);
    } catch (error) {
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.put(`/complaints/${id}`, { status: newStatus });
      toast.success("Status updated");
      fetchComplaints();
    } catch (error) {
      toast.error("Status update failed");
    }
  };

  const handleDepartmentUpdate = async (id, deptId) => {
    try {
      const deptObj = departments.find((d) => d._id === deptId);
      if (!deptObj) return;

      const payload = {
        department: deptObj.name,
        // district: deptObj.district, // We preserve original district for unit isolation
      };

      await api.put(`/complaints/${id}`, payload);
      toast.success(`Assigned to ${deptObj.name}`);
      fetchComplaints();
    } catch (error) {
      toast.error("Assignment failed");
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.department?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "resolved":
        return "bg-accent/10 text-accent border-accent/20";
      case "pending":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="space-y-6 pb-10">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Complaint Registry</h2>
          <p className="text-slate-400 text-sm">
            Review and manage all citizen grievances.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search registry..."
              className="w-full pl-10 pr-4 py-2 bg-primary-light border border-white/5 rounded-xl text-sm text-white focus:border-secondary outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="px-4 py-2 bg-primary-light border border-white/5 rounded-xl text-sm text-white outline-none focus:border-secondary cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table Layer */}
      <div className="bg-primary-light border border-white/5 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                <th className="px-6 py-4">Complaint ID</th>
                <th className="px-6 py-4">Subject & Dept</th>
                <th className="px-6 py-4">Submitted On</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredComplaints.map((c) => (
                <tr
                  key={c._id}
                  className="hover:bg-white/[0.01] transition-colors group"
                >
                  <td className="px-6 py-5 align-middle">
                    <span className="text-sm font-bold text-slate-400">
                      #{c._id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-5 align-middle">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white group-hover:text-secondary transition-colors line-clamp-1">
                        {c.title}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                        <Building2 className="w-3.5 h-3.5 text-secondary" />
                        {c.department === "Unassigned" ? (
                          <div className="relative group/select">
                            <select
                              className="appearance-none bg-secondary/10 text-secondary border border-secondary/20 rounded-md px-2 py-1 pr-6 cursor-pointer focus:outline-none focus:ring-1 focus:ring-secondary/50 animate-pulse hover:animate-none transition-all"
                              onChange={(e) =>
                                handleDepartmentUpdate(c._id, e.target.value)
                              }
                              value="Unassigned"
                            >
                              <option value="Unassigned" disabled>
                                Assign Department...
                              </option>
                              {departments.map((dept) => (
                                <option key={dept._id} value={dept._id}>
                                  {dept.name}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-secondary pointer-events-none" />
                          </div>
                        ) : (
                          <span className="bg-white/5 px-2 py-0.5 rounded border border-white/5">
                            {c.department}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 align-middle">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Calendar className="w-3.5 h-3.5 opacity-50" />
                      {new Date(c.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-5 align-middle">
                    <div className="relative inline-block">
                      <select
                        onChange={(e) =>
                          handleStatusUpdate(c._id, e.target.value)
                        }
                        value={c.status}
                        className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border appearance-none cursor-pointer outline-none transition-all ${getStatusStyle(c.status)}`}
                      >
                        <option value="pending" className="bg-primary-dark">
                          Pending
                        </option>
                        <option value="resolved" className="bg-primary-dark">
                          Resolved
                        </option>
                        <option value="rejected" className="bg-primary-dark">
                          Rejected
                        </option>
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none opacity-50" />
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right align-middle">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        to={`/admin/tracking/${c._id}`}
                        className="p-2 text-slate-400 hover:text-secondary transition-colors"
                        title="View Details"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredComplaints.length === 0 && (
          <div className="p-20 text-center border-t border-white/5 uppercase">
            <p className="text-slate-500 font-bold text-xs tracking-widest">
              No matching registry found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
