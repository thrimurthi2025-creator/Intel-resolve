import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import InteractiveMap from "../../components/InteractiveMap";

const renderHighlightedText = (text, highlight) => {
  if (!highlight || highlight.length < 2) return text;
  const parts = text.split(new RegExp(`(${highlight})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === highlight.toLowerCase() ? (
      <strong key={i} className="text-blue-500">
        {part}
      </strong>
    ) : (
      part
    ),
  );
};
import {
  Save,
  MapPin,
  Search as SearchIcon,
  ArrowLeft,
  Shield,
  Zap,
  Globe,
  Navigation,
  Activity,
  Target,
  Building2,
  ChevronRight,
} from "lucide-react";
import api from "../../api";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function AddDepartmentPage() {
  const authUser = JSON.parse(localStorage.getItem("user")) || {};
  const defaultName = authUser.department || authUser.name || "";

  const { id } = useParams();
  const navigate = useNavigate();

  const [formState, setFormState] = useState({
    name: defaultName,
    district: "",
    email: "",
    contactNumber: "",
    address: "",
    latitude: "",
    longitude: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [searchCache, setSearchCache] = useState({});

  // Kerala District Hubs for Quick Suggestion
  const districtHubs = {
    Thiruvananthapuram: [
      "Collectorate Kudappanakunnu",
      "Museum Police Station",
      "Trivandrum City Commissioner Office",
      "Medical College Trivandrum",
    ],
    Kollam: [
      "Kollam Collectorate",
      "Kollam East Police Station",
      "Chathannoor RTO Office",
      "Kollam General Hospital",
    ],
    Pathanamthitta: [
      "Collectorate Pathanamthitta",
      "Pathanamthitta Police Station",
      "Adoor RTO",
      "Thiruvalla Police Station",
    ],
    Alappuzha: [
      "Collectorate Alappuzha",
      "Alappuzha North Police Station",
      "Kayamkulam Police Station",
      "Alappuzha Beach Post Office",
    ],
    Kottayam: [
      "Kottayam Collectorate",
      "Kottayam West Police Station",
      "Pala Police Station",
      "Kottayam Medical College",
    ],
    Idukki: [
      "Collectorate Painavu",
      "Idukki Police Station",
      "Munnar Police Station",
      "Thodupuzha KSEB Office",
    ],
    Ernakulam: [
      "Civil Station Kakkanad",
      "Kochi City Police Commissioner",
      "Ernakulam Town South Station",
      "Aluva RTO Office",
    ],
    Thrissur: [
      "Collectorate Thrissur",
      "Thrissur Town East Station",
      "Guruvayur Police Station",
      "Thrissur Medical College",
    ],
    Palakkad: [
      "District Collectorate Palakkad",
      "Palakkad Town North Station",
      "Ottapalam RTO",
      "Palakkad KSEB Div",
    ],
    Malappuram: [
      "Collectorate Malappuram",
      "Malappuram Town Station",
      "Perinthalmanna Police Station",
      "Kottakkal Police",
    ],
    Kozhikode: [
      "Civil Station Kozhikode",
      "Kozhikode Town Station",
      "Vadakara RTO Office",
      "Kozhikode Medical College",
    ],
    Wayanad: [
      "Collectorate Kalpetta",
      "Kalpetta Police Station",
      "Mananthavady Station",
      "Sulthan Bathery Station",
    ],
    Kannur: [
      "Collectorate Kannur",
      "Kannur Town Station",
      "Thalassery RTO Office",
      "Kannur District HQ Hospital",
    ],
    Kasaragod: [
      "District Collectorate Kasaragod",
      "Kasaragod Town Police Station",
      "Vidyanagar Police Station",
      "Kanhangad RTO",
    ],
  };

  useEffect(() => {
    if (id) {
      fetchDepartmentDetails();
    }
  }, [id]);

  const fetchDepartmentDetails = async () => {
    setFetching(true);
    try {
      const { data } = await api.get(`/departments/single/${id}`);
      setFormState({
        name: data.name,
        district: data.district,
        email: data.email,
        contactNumber: data.contactNumber,
        address: data.location?.address || "",
        latitude: data.location?.latitude || "",
        longitude: data.location?.longitude || "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Sector link failure");
    } finally {
      setFetching(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState({ ...formState, [name]: value });
  };

  const [inputSearchTerm, setInputSearchTerm] = useState("");
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (inputSearchTerm.length >= 2) {
        handleSearch(inputSearchTerm);
      } else {
        setSearchResults([]);
        setHighlightedIndex(-1);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [inputSearchTerm]);

  const handleSearch = async (query) => {
    if (!query || query.length < 2) return;

    const cacheKey = query.toLowerCase();
    if (searchCache[cacheKey]) {
      setSearchResults(searchCache[cacheKey]);
      return;
    }

    setSearching(true);
    try {
      let enhancedQuery = query;

      const replacements = {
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
      };

      Object.keys(replacements).forEach((key) => {
        const regex = new RegExp(`\\b${key}\\b`, "gi");
        enhancedQuery = enhancedQuery.replace(regex, replacements[key]);
      });

      const districtFlag = formState.district ? `${formState.district}, ` : "";
      if (!enhancedQuery.toLowerCase().includes("kerala")) {
        enhancedQuery = `${enhancedQuery}, ${districtFlag}Kerala, India`;
      }

      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(enhancedQuery)}&limit=15&addressdetails=1&countrycodes=in`,
      );
      let data = await resp.json();

      const filterTypes = ["city", "town", "village", "suburb", "hamlet"];
      const sortPriority = {
        city: 1,
        town: 2,
        village: 3,
        suburb: 4,
        hamlet: 5,
      };

      data.sort((a, b) => {
        const typeA = a.type || a.class;
        const typeB = b.type || b.class;
        const isFilterA = filterTypes.includes(typeA);
        const isFilterB = filterTypes.includes(typeB);
        if (isFilterA && !isFilterB) return -1;
        if (!isFilterA && isFilterB) return 1;
        const pA = sortPriority[typeA] || 99;
        const pB = sortPriority[typeB] || 99;
        return pA - pB;
      });

      const finalData = data.slice(0, 5);

      setSearchCache((prev) => {
        const newCache = { ...prev, [cacheKey]: finalData };
        if (Object.keys(newCache).length > 50) {
          delete newCache[Object.keys(newCache)[0]];
        }
        return newCache;
      });

      setSearchResults(finalData);
      setHighlightedIndex(-1);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setSearching(false);
    }
  };

  const selectLocation = (result) => {
    setFormState((prev) => ({
      ...prev,
      latitude: result.lat,
      longitude: result.lon,
      address: result.display_name,
    }));
    setSearchResults([]);
    toast.success("Coordinates Locked");
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormState((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          toast.success("GPS Lock Established");
        },
        () => {
          toast.error("Satellite link failure");
        },
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formState.name,
        email: formState.email,
        contactNumber: formState.contactNumber,
        district: formState.district,
        location: {
          address: formState.address,
          latitude: parseFloat(formState.latitude) || 0,
          longitude: parseFloat(formState.longitude) || 0,
        },
      };

      if (id) {
        await api.put(`/departments/${id}`, payload);
        toast.success("Operational Intel Updated");
        navigate("/department/departments");
      } else {
        await api.post("/departments/create", payload);
        toast.success("New Unit Logged Successfully");
        navigate("/department/departments");
      }
    } catch (error) {
      console.error(error);
      const message =
        error.response?.data?.message || "Unit registration denied";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-10 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-white/5 pb-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 hover:text-blue-500 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Cancel Deployment
          </button>
          <h2 className="text-4xl font-black text-white uppercase tracking-tighter">
            {id ? "Override" : "Initialize"}{" "}
            <span className="text-blue-500">Unit</span>
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-2">
            Configure operational parameters and geospatial coordinates for the
            department station.
          </p>
        </motion.div>
        <div className="flex gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse [animation-delay:0.3s]"></span>
        </div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        {/* Core Config */}
        <div className="lg:col-span-12">
          <div className="bg-slate-900/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] p-10 shadow-2xl space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                  Department Unit
                </label>
                <input
                  type="text"
                  name="name"
                  value={formState.name}
                  readOnly
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-slate-400 font-bold focus:outline-none cursor-not-allowed shadow-inner"
                  placeholder="Official Unit Name"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                  Geospatial Sector (District)
                </label>
                <select
                  name="district"
                  value={formState.district}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-slate-200 font-bold focus:outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
                >
                  <option value="" disabled>
                    Initialize Sector
                  </option>
                  {Object.keys(districtHubs).map((d) => (
                    <option
                      key={d}
                      value={d}
                      className="bg-slate-900 font-bold"
                    >
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                  Communications (Email)
                </label>
                <input
                  type="email"
                  name="email"
                  value={formState.email}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-slate-200 font-bold focus:outline-none focus:border-blue-500/50 transition-all shadow-inner"
                  placeholder="secure@unit.gov"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                  Direct Line (Contact)
                </label>
                <input
                  type="text"
                  name="contactNumber"
                  value={formState.contactNumber}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-950 border border-white/5 rounded-2xl px-6 py-4 text-slate-200 font-bold focus:outline-none focus:border-blue-500/50 transition-all shadow-inner"
                  placeholder="+91..."
                />
              </div>
            </div>

            {/* Smart Suggestions & Search */}
            <div className="pt-10 border-t border-white/5 space-y-10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">
                  <Target className="w-5 h-5" /> Intelligence Targeting
                </div>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-600 hover:text-red-500 transition-colors"
                >
                  <Navigation className="w-4 h-4" /> Real-time Satellite Sync
                </button>
              </div>

              {/* Sector Hub Suggestions */}
              <AnimatePresence>
                {formState.district && districtHubs[formState.district] && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                      Authorized Sector Hubs for {formState.district}:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {districtHubs[formState.district].map((hub, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSearch(hub)}
                          className="px-4 py-2 bg-slate-950 border border-white/5 rounded-xl text-[10px] font-black text-slate-400 hover:text-blue-500 hover:border-blue-500/50 transition-all uppercase tracking-tighter"
                        >
                          {hub}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative group">
                <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Intercept specific station address or landmark..."
                  className="w-full bg-slate-950 border border-white/5 rounded-[2.5rem] pl-16 pr-8 py-6 text-slate-200 font-bold focus:outline-none focus:border-blue-500/50 transition-all shadow-2xl placeholder:text-slate-800"
                  value={inputSearchTerm}
                  onChange={(e) => {
                    setInputSearchTerm(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (searchResults.length === 0) return;
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setHighlightedIndex((prev) =>
                        prev < searchResults.length - 1 ? prev + 1 : prev,
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      if (
                        highlightedIndex >= 0 &&
                        highlightedIndex < searchResults.length
                      ) {
                        selectLocation(searchResults[highlightedIndex]);
                      } else {
                        handleSearch(inputSearchTerm);
                      }
                    } else if (e.key === "Escape") {
                      setSearchResults([]);
                      setHighlightedIndex(-1);
                    }
                  }}
                />

                <AnimatePresence>
                  {searchResults.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="absolute z-50 w-full mt-4 bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.7)] overflow-hidden divide-y divide-white/5"
                    >
                      {searchResults.map((result, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => selectLocation(result)}
                          className={`w-full text-left px-8 py-5 flex items-center gap-4 transition-all group ${highlightedIndex === idx ? "bg-blue-600/20" : "hover:bg-blue-600/10"}`}
                        >
                          <div
                            className={`h-10 w-10 rounded-xl bg-slate-950 flex items-center justify-center text-blue-500 border border-white/5 transition-all ${highlightedIndex === idx ? "border-blue-500/50" : "group-hover:border-blue-500/50"}`}
                          >
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-black text-white truncate uppercase">
                              {renderHighlightedText(
                                result.display_name.split(",")[0],
                                inputSearchTerm,
                              )}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate italic">
                              {result.display_name}
                            </p>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 ${highlightedIndex === idx ? "text-blue-500" : "text-slate-700"}`}
                          />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {searching && (
                  <div className="absolute right-8 top-6">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent"></div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
                    Target Intercept Area (Map View)
                  </p>
                  <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest animate-pulse">
                    Live Signal Feed Active
                  </p>
                </div>
                <div className="rounded-[3rem] overflow-hidden border border-white/5 shadow-inner bg-slate-950 h-[450px] relative z-0">
                  <InteractiveMap
                    config={{
                      default_center: [
                        formState.latitude || 10.8505,
                        formState.longitude || 76.2711,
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
                        formState.address || "Target Sector Intercept",
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-slate-950 rounded-3xl border border-white/5 space-y-3 group hover:border-blue-500/20 transition-all">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-600">
                      Locked Latitude
                    </p>
                    <Zap className="w-3 h-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="font-mono text-lg font-black text-blue-500 tracking-wider h-7">
                    {formState.latitude || "---"}
                  </p>
                </div>
                <div className="p-6 bg-slate-950 rounded-3xl border border-white/5 space-y-3 group hover:border-red-500/20 transition-all">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-600">
                      Locked Longitude
                    </p>
                    <Zap className="w-3 h-3 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="font-mono text-lg font-black text-red-600 tracking-wider h-7">
                    {formState.longitude || "---"}
                  </p>
                </div>
              </div>

              <div className="p-8 bg-blue-600/5 border border-blue-500/10 rounded-3xl space-y-3">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-blue-500" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Verified Deployment Address
                  </p>
                </div>
                <p className="text-lg font-bold text-white leading-relaxed italic">
                  {formState.address ||
                    "Initialize location search to verify deployment address..."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="lg:col-span-12 pt-10">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-4 bg-blue-700 hover:bg-blue-600 text-white px-10 py-7 rounded-[3rem] font-black text-xs uppercase tracking-[0.4em] transition-all shadow-[0_20px_40px_-10px_rgba(37,99,235,0.6)] group disabled:opacity-50"
          >
            {loading ? (
              <Activity className="animate-spin w-6 h-6" />
            ) : (
              <>
                <Zap className="w-6 h-6 group-hover:scale-125 transition-transform" />
                {id
                  ? "Override Command Records"
                  : "Authorize Station Deployment"}
              </>
            )}
          </button>
        </div>
      </motion.form>

      <div className="pt-20 flex justify-center opacity-30">
        <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.6em] font-mono">
          District Data Interlink • Authorization Required
        </p>
      </div>
    </div>
  );
}
