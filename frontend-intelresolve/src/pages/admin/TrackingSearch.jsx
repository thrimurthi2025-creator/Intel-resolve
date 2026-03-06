import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Activity } from "lucide-react";

export default function TrackingSearch() {
  const [complaintId, setComplaintId] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (complaintId.trim()) {
      navigate(`/admin/tracking/${complaintId.trim()}`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] space-y-8 animate-fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-block p-4 bg-secondary/10 rounded-full border border-secondary/20 mb-2">
          <Activity className="w-12 h-12 text-secondary" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-white tracking-wide">
          Track a Complaint
        </h2>
        <p className="text-gray-400 max-w-md mx-auto">
          Enter the unique complaint ID to view its current status, timeline,
          and take action.
        </p>
      </div>

      <form onSubmit={handleSearch} className="w-full max-w-md relative">
        <input
          type="text"
          placeholder="Enter Complaint ID (e.g., 65d4...)"
          value={complaintId}
          onChange={(e) => setComplaintId(e.target.value)}
          className="w-full px-6 py-4 bg-primary/40 backdrop-blur-xl border border-white/10 rounded-full focus:ring-2 focus:ring-secondary focus:border-secondary text-white placeholder-gray-500 transition-all outline-none pl-14 shadow-xl"
        />
        <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
        <button
          type="submit"
          disabled={!complaintId.trim()}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-secondary text-primary-dark px-6 py-2 rounded-full font-bold hover:bg-secondary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Track
        </button>
      </form>
    </div>
  );
}
