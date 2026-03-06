import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  X,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Search,
  Navigation,
  Zap,
  ChevronRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import InteractiveMap from "../../components/InteractiveMap";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api";
import toast from "react-hot-toast";
import { useLanguage } from "../../context/LanguageContext";

/* Highlight matched text in suggestions */
const renderHighlightedText = (text, highlight) => {
  if (!highlight || highlight.length < 2) return text;
  const parts = text.split(new RegExp(`(${highlight})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === highlight.toLowerCase() ? (
      <strong key={i} className="text-secondary tracking-wide">
        {part}
      </strong>
    ) : (
      part
    ),
  );
};

/* Keyword expansions for smarter search */
const KEYWORD_MAP = {
  mvd: "Motor Vehicles Department",
  kseb: "KSEB Office",
  klseb: "KSEB Office",
  police: "Police Station",
  hospital: "General Hospital",
  village: "Village Office",
  panchayat: "Panchayat Office",
  akshaya: "Akshaya Centre",
  collectorate: "District Collectorate",
  krishi: "Krishi Bhavan",
  pwd: "Public Works Department",
  rto: "Regional Transport Office",
  fire: "Fire and Rescue",
  taluk: "Taluk Office",
  post: "Post Office",
};

export default function ComplaintForm() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    department: "",
    image: null,
  });
  const [isUnknownDepartment, setIsUnknownDepartment] = useState(false);

  /* Location state */
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchCache, setSearchCache] = useState({});
  const [selectedLocation, setSelectedLocation] = useState(null);

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditing);

  /* Framer Motion Variants */
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  /* ── Fetch departments on mount ── */
  useEffect(() => {
    (async () => {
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
      } catch {
        toast.error("Failed to load departments");
      }
    })();

    if (isEditing) {
      (async () => {
        try {
          const res = await api.get(`/complaints/${id}`);
          const c = res.data;
          setFormData({
            title: c.title,
            description: c.description,
            department: c.department,
            image: null,
          });
          setIsUnknownDepartment(c.department === "Unassigned");
          if (c.location) {
            setSelectedLocation({
              address: c.location.address || "",
              latitude: c.location.latitude || null,
              longitude: c.location.longitude || null,
              district: c.district || "",
            });
            setSearchTerm(c.location.address || "");
          }
          setInitialLoading(false);
        } catch {
          toast.error("Failed to load complaint details");
          navigate("/user/complaints");
        }
      })();
    }
  }, [id, isEditing, navigate]);

  const handleSearch = useCallback(
    async (query) => {
      if (!query || query.length < 2) return;

      const cacheKey = query.toLowerCase();
      if (searchCache[cacheKey]) {
        setSearchResults(searchCache[cacheKey]);
        return;
      }

      setSearching(true);
      try {
        let enhanced = query;
        Object.keys(KEYWORD_MAP).forEach((key) => {
          enhanced = enhanced.replace(
            new RegExp(`\\b${key}\\b`, "gi"),
            KEYWORD_MAP[key],
          );
        });
        if (!enhanced.toLowerCase().includes("kerala")) {
          enhanced += ", Kerala, India";
        }

        const resp = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(enhanced)}&limit=15&addressdetails=1&countrycodes=in`,
        );
        let data = await resp.json();

        const results = data.slice(0, 5);
        setSearchCache((prev) => ({ ...prev, [cacheKey]: results }));
        setSearchResults(results);
        setHighlightedIndex(-1);
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setSearching(false);
      }
    },
    [searchCache],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.length >= 2) handleSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, handleSearch]);

  const extractDistrict = (addrDetails = {}) => {
    const raw =
      addrDetails.state_district ||
      addrDetails.county ||
      addrDetails.district ||
      "";
    return raw;
  };

  const selectLocation = (result) => {
    const district = extractDistrict(result.address || {});
    setSelectedLocation({
      address: result.display_name,
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      district: district.toUpperCase(),
    });
    setSearchTerm(result.display_name);
    setSearchResults([]);
    toast.success(t("locationLocked") || "Location locked successfully!");
  };

  const handleChange = (e) => {
    if (e.target.name === "image") {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.title ||
      !formData.description ||
      (!formData.department && !isUnknownDepartment) ||
      !selectedLocation
    ) {
      toast.error("Please fill all fields and select location");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("department", formData.department);
      data.append("latitude", selectedLocation.latitude);
      data.append("longitude", selectedLocation.longitude);
      data.append("address", selectedLocation.address);
      data.append("district", selectedLocation.district || "KERALA");

      if (formData.image) data.append("image", formData.image);

      if (isEditing) {
        await api.put(`/complaints/${id}`, data);
        toast.success(t("successUpdate") || "Successfully updated");
      } else {
        await api.post("/complaints", data);
        toast.success(t("successSubmit") || "Successfully submitted");
      }
      navigate("/user/complaints");
    } catch (error) {
      toast.error("Submission failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    "w-full px-5 py-4 bg-black/40 border border-white/10 rounded-2xl focus:ring-1 focus:ring-secondary text-white outline-none";
  const labelClasses =
    "absolute -top-2.5 left-5 px-3 bg-[#0a0f1a] text-[10px] font-black text-secondary/60 uppercase tracking-[0.2em]";

  if (initialLoading)
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="animate-spin text-secondary" />
      </div>
    );

  return (
    <div className="max-w-[1200px] mx-auto pb-20 px-4 md:px-0">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full h-40 md:h-64 rounded-[2.5rem] overflow-hidden relative mb-12 border border-white/5 shadow-2xl"
      >
        <img
          src="/kerala_banner.png"
          alt="Banner"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1a] to-transparent"></div>
        <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
          <p className="text-[10px] font-black uppercase text-secondary tracking-widest mb-2">
            {t("godsOwnCountry")}
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-white italic">
            {t("preservingKerala")}
          </h3>
        </div>
      </motion.div>

      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-6 border-b border-white/10 pb-8">
        <div className="text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/10 border border-secondary/20 rounded-full mb-3">
            <Zap className="w-3 h-3 text-secondary" />
            <span className="text-[10px] font-black text-secondary uppercase tracking-widest">
              {t("secChannel")}
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white">
            {isEditing ? t("incReport") : t("reportIncident")}
          </h1>
        </div>
        <button
          onClick={() => navigate("/user/complaints")}
          className="px-6 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-black uppercase text-gray-400 hover:text-white transition-all"
        >
          {t("cancel")}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-[#0a0f1a]/60 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-6 md:p-8 space-y-8 shadow-2xl">
            <div className="relative">
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={inputClasses}
                placeholder={t("incidentHeading")}
              />
              <label className={labelClasses}>{t("subject")}</label>
            </div>

            <div className="relative">
              <select
                name="department"
                value={isUnknownDepartment ? "Unassigned" : formData.department}
                onChange={handleChange}
                disabled={isUnknownDepartment}
                className={`${inputClasses} appearance-none cursor-pointer ${isUnknownDepartment ? "opacity-50" : ""}`}
              >
                <option value="" disabled>
                  {t("selectDept")}
                </option>
                {departments.map((d) => (
                  <option key={d._id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
              <label className={labelClasses}>{t("department")}</label>
              <label className="flex items-center gap-2 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUnknownDepartment}
                  onChange={(e) => {
                    setIsUnknownDepartment(e.target.checked);
                    setFormData({
                      ...formData,
                      department: e.target.checked ? "Unassigned" : "",
                    });
                  }}
                  className="accent-secondary"
                />
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                  {t("unknownDept")}
                </span>
              </label>
            </div>

            <div className="relative">
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                className={`${inputClasses} resize-none`}
                placeholder={t("detailedContext")}
              ></textarea>
              <label className={labelClasses}>{t("description")}</label>
            </div>
          </div>

          <div className="bg-[#0a0f1a]/60 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-6 md:p-8 shadow-2xl">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">
              {t("evidence")}
            </h3>
            <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-white/10 rounded-2xl hover:border-secondary transition-all cursor-pointer bg-black/20">
              <ImageIcon className="w-8 h-8 text-gray-500 mb-2" />
              <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                {formData.image ? formData.image.name : t("uploadEvidence")}
              </span>
              <input
                type="file"
                name="image"
                onChange={handleChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="bg-[#0a0f1a]/60 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-6 md:p-8 shadow-2xl">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">
              {t("location")}
            </h3>
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white outline-none"
                placeholder={t("locateOnMap")}
              />
              <AnimatePresence>
                {searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-[#1a2333]/95 backdrop-blur-xl border border-white/10 rounded-xl z-50 overflow-hidden shadow-2xl"
                  >
                    {searchResults.map((r, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => selectLocation(r)}
                        className="w-full text-left px-4 py-3 hover:bg-white/5 text-xs text-gray-300 border-b border-white/5 last:border-0"
                      >
                        {r.display_name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="h-64 rounded-2xl overflow-hidden border border-white/10">
              <InteractiveMap
                config={{
                  default_center: [
                    selectedLocation?.latitude || 10.8505,
                    selectedLocation?.longitude || 76.2711,
                  ],
                  default_zoom: 12,
                }}
                marker={
                  selectedLocation
                    ? { popup_template: selectedLocation.address }
                    : null
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-secondary text-primary-dark rounded-[2rem] font-black uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin w-5 h-5" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
            {isEditing ? t("saveChanges") : t("submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
