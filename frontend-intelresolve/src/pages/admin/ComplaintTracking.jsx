import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Clock,
  MapPin,
  CheckCircle,
  AlertCircle,
  FileText,
  User,
  Activity,
  Building2,
} from "lucide-react";
import InteractiveMap from "../../components/InteractiveMap";

export default function AdminTracking() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await api.get(`/complaints/${id}`);
      const c = res.data;

      setComplaint({
        id: c._id,
        subject: c.title,
        description: c.description,
        dept: c.department,
        status: c.status,
        date: new Date(c.createdAt).toLocaleDateString(),
        location: c.location || null,
        citizen: "User " + c.user,
        contact: "N/A",
      });
      setStatus(c.status);

      // Mock timeline based on status
      setTimeline([
        {
          id: 1,
          title: "Complaint Registered",
          description: "Complaint received.",
          date: new Date(c.createdAt).toLocaleString(),
          status: "completed",
        },
        {
          id: 2,
          title: "Current Status: " + c.status.toUpperCase(),
          description: "Complaint is currently " + c.status,
          date: new Date().toLocaleString(),
          status: "current",
        },
      ]);
    } catch (error) {
      console.error("Fetch error", error);
      toast.error("Failed to load complaint details");
    }
  };

  const updateStatus = async (newStatus) => {
    try {
      setLoading(true);
      await api.put(`/complaints/${id}`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchComplaint(); // Refresh data
    } catch (error) {
      console.error("Update error", error);
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  if (!complaint)
    return (
      <div className="p-8 text-center text-gray-400">
        Loading complaint details...
      </div>
    );

  return (
    <div className="space-y-6 animate-fade-in-down">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          to="/admin/complaints"
          className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-serif font-bold text-white tracking-wide">
            Complaint Tracking
          </h2>
          <p className="text-sm text-gray-400">
            Viewing details for{" "}
            <span className="font-mono text-secondary">{complaint.id}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info Card */}
          <div className="bg-primary/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-white">
                {complaint.subject}
              </h3>
              <span
                className={`px-3 py-1 text-xs font-bold rounded-full uppercase border ${
                  complaint.status === "resolved"
                    ? "bg-green-500/10 text-green-400 border-green-500/20"
                    : complaint.status === "rejected"
                      ? "bg-red-500/10 text-red-400 border-red-500/20"
                      : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                }`}
              >
                {complaint.status}
              </span>
            </div>

            <p className="text-gray-300 mb-6 leading-relaxed">
              {complaint.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-3 text-gray-400">
                <Building2 className="w-4 h-4 text-secondary" />
                <span>
                  Department:{" "}
                  <span className="text-white">{complaint.dept}</span>
                </span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <Clock className="w-4 h-4 text-secondary" />
                <span>
                  Filed On: <span className="text-white">{complaint.date}</span>
                </span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <MapPin className="w-4 h-4 text-secondary" />
                <span>
                  Location:{" "}
                  <span className="text-white block mt-1">
                    {complaint.location?.address || "Not specified"}
                  </span>
                </span>
              </div>

              {complaint.location?.latitude &&
                complaint.location?.longitude && (
                  <div className="col-span-1 md:col-span-2 mt-4 h-64 border border-white/10 rounded-2xl overflow-hidden shadow-inner">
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
                    />
                  </div>
                )}
              <div className="flex items-center gap-3 text-gray-400">
                <User className="w-4 h-4 text-secondary" />
                <span>
                  Citizen:{" "}
                  <span className="text-white">{complaint.citizen}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Timeline & Actions */}
        <div className="space-y-6">
          {/* Actions */}
          <div className="bg-primary/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-serif font-bold text-white mb-4">
              Update Status
            </h3>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => updateStatus("pending")}
                disabled={loading || status === "pending"}
                className={`w-full py-2 rounded-lg font-bold transition-all ${status === "pending" ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/50" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
              >
                Pending
              </button>
              <button
                onClick={() => updateStatus("in-progress")}
                disabled={loading || status === "in-progress"}
                className={`w-full py-2 rounded-lg font-bold transition-all ${status === "in-progress" ? "bg-blue-500/20 text-blue-400 border border-blue-500/50" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
              >
                In Progress
              </button>
              <button
                onClick={() => updateStatus("resolved")}
                disabled={loading || status === "resolved"}
                className={`w-full py-2 rounded-lg font-bold transition-all ${status === "resolved" ? "bg-green-500/20 text-green-400 border border-green-500/50" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
              >
                Resolved
              </button>
              <button
                onClick={() => updateStatus("rejected")}
                disabled={loading || status === "rejected"}
                className={`w-full py-2 rounded-lg font-bold transition-all ${status === "rejected" ? "bg-red-500/20 text-red-400 border border-red-500/50" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}
              >
                Rejected
              </button>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-primary/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg h-fit">
            <h3 className="text-lg font-serif font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-secondary" />
              Status History
            </h3>

            <div className="relative pl-4 border-l-2 border-white/10 space-y-8">
              {timeline.map((event, index) => (
                <div key={event.id} className="relative">
                  {/* Timeline Dot */}
                  <div
                    className={`absolute -left-[21px] top-1 w-4 h-4 rounded-full border-2 ${
                      event.status === "completed"
                        ? "bg-secondary border-secondary"
                        : event.status === "current"
                          ? "bg-primary border-secondary animate-pulse"
                          : "bg-primary border-gray-600"
                    }`}
                  ></div>

                  <h4
                    className={`text-sm font-bold ${
                      event.status === "upcoming"
                        ? "text-gray-500"
                        : "text-white"
                    }`}
                  >
                    {event.title}
                  </h4>
                  <p className="text-xs text-gray-400 mt-1">
                    {event.description}
                  </p>
                  <span className="text-[10px] text-gray-500 block mt-2 font-mono uppercase tracking-wider">
                    {event.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
