import { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Building2,
  Save,
  X,
  Search,
  Mail,
  MapPin,
  Upload,
  ArrowLeft,
  ChevronRight,
  Shield,
  Layers,
  Info,
  CheckCircle2,
  Clock,
} from "lucide-react";
import api from "../../api";
import toast from "react-hot-toast";

const KERALA_DISTRICTS = [
  "Kasaragod",
  "Kannur",
  "Wayanad",
  "Kozhikode",
  "Malappuram",
  "Palakkad",
  "Thrissur",
  "Ernakulam",
  "Idukki",
  "Kottayam",
  "Alappuzha",
  "Pathanamthitta",
  "Kollam",
  "Thiruvananthapuram",
];

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [selectedMainDept, setSelectedMainDept] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    district: "",
    logo: null,
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data);
    } catch (error) {
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormState({
      ...formState,
      [name]: files ? files[0] : value,
    });
  };

  const resetForm = () => {
    setFormState({ name: "", email: "", district: "", logo: null });
    setIsEditing(false);
    setEditId(null);
    setShowForm(false);
  };

  const openMainDeptForm = () => {
    setFormState({
      name: "",
      email: "",
      district: "HEADQUARTERS",
      logo: null,
    });
    setIsEditing(false);
    setEditId(null);
    setShowForm(true);
  };

  const openDistrictUnitForm = (districtName = "") => {
    setFormState({
      name: selectedMainDept,
      email: "",
      district: districtName,
      logo: null,
    });
    setIsEditing(false);
    setEditId(null);
    setShowForm(true);
  };

  const startEdit = (dept) => {
    setFormState({
      name: dept.name,
      email: dept.email,
      district: dept.district || "",
      logo: null,
    });
    setEditId(dept._id);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loadingToast = toast.loading(
      isEditing ? "Updating record..." : "Initializing authority...",
    );
    try {
      const formData = new FormData();
      formData.append("name", formState.name);
      formData.append("email", formState.email);
      formData.append("district", formState.district);
      if (formState.logo instanceof File) {
        formData.append("logo", formState.logo);
      }

      if (isEditing) {
        await api.put(`/departments/${editId}`, formData);
        toast.success("Record updated", { id: loadingToast });
      } else {
        await api.post("/departments", formData);
        toast.success("New authority registered", { id: loadingToast });
      }

      await fetchDepartments();
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed", {
        id: loadingToast,
      });
    }
  };

  const deleteDept = async (id) => {
    if (
      window.confirm(
        "Purge this authority record? All associated credentials will be permanently revoked.",
      )
    ) {
      try {
        await api.delete(`/departments/${id}`);
        toast.success("Record purged");
        const updated = departments.filter((d) => d._id !== id);
        setDepartments(updated);

        if (selectedMainDept) {
          const hasRemaining = updated.some((d) => d.name === selectedMainDept);
          if (!hasRemaining) setSelectedMainDept(null);
        }
      } catch (error) {
        toast.error("Failed to delete");
      }
    }
  };

  // Group departments by name
  const mainDepartments = [...new Set(departments.map((d) => d.name))].map(
    (name) => {
      const units = departments.filter((d) => d.name === name);
      return {
        name,
        unitCount: units.length,
        logo: units[0].logo,
      };
    },
  );

  const districtUnits = selectedMainDept
    ? departments.filter((d) => d.name === selectedMainDept)
    : [];

  const isDistrictRegistered = (dName) =>
    districtUnits.some((u) => u.district.toUpperCase() === dName.toUpperCase());

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-secondary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          {selectedMainDept && (
            <button
              onClick={() => {
                setSelectedMainDept(null);
                setShowForm(false);
              }}
              className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all text-slate-400"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {selectedMainDept ? selectedMainDept : "Authority Management"}
            </h2>
            <p className="text-slate-500 text-sm">
              {selectedMainDept
                ? `Unified control dashboard for ${selectedMainDept} branches.`
                : "Manage main departments and their statewide district units."}
            </p>
          </div>
        </div>

        {!selectedMainDept && !showForm && (
          <button
            onClick={openMainDeptForm}
            className="px-6 py-3 bg-secondary text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:scale-[1.02] shadow-xl shadow-secondary/10 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Department
          </button>
        )}
      </div>

      {/* Modern Registration Form */}
      {showForm && (
        <div className="bg-primary-light border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="flex justify-between items-center mb-10 border-b border-white/5 pb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-3 italic">
              <Shield className="w-5 h-5 text-secondary" />
              {isEditing
                ? "Modify Authority"
                : `Initialize ${selectedMainDept || "Department"}`}
            </h3>
            <button
              onClick={resetForm}
              className="p-2.5 bg-white/5 rounded-full text-slate-500 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10"
          >
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">
                  Department Identifier
                </label>
                <input
                  name="name"
                  value={formState.name}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3.5 bg-primary-dark border border-white/10 rounded-2xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-800 disabled:opacity-50"
                  placeholder="e.g. Police, MVD, Excise"
                  disabled={!!selectedMainDept & !isEditing}
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">
                  Branch Unit / District
                </label>
                <select
                  name="district"
                  value={formState.district}
                  onChange={handleInputChange}
                  className="w-full px-5 py-3.5 bg-primary-dark border border-white/10 rounded-2xl text-sm text-white focus:border-secondary outline-none transition-all"
                  required
                >
                  <option value="HEADQUARTERS">STATE HEADQUARTERS</option>
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d.toUpperCase()}>
                      {d.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">
                  Secure Communication Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    name="email"
                    type="email"
                    value={formState.email}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-5 py-3.5 bg-primary-dark border border-white/10 rounded-2xl text-sm text-white focus:border-secondary outline-none transition-all placeholder:text-slate-800"
                    placeholder="admin.hq@gov.in"
                    disabled={isEditing}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-3 ml-1">
                Official Seal (Transparent PNG)
              </label>
              <label className="flex flex-col items-center justify-center h-full min-h-[200px] border-2 border-white/5 border-dashed rounded-3xl bg-primary-dark hover:bg-white/[0.03] transition-all cursor-pointer group text-center p-8">
                {formState.logo ? (
                  <div className="space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-secondary mx-auto" />
                    <p className="text-xs text-white font-bold">
                      {formState.logo.name}
                    </p>
                    <p className="text-[10px] text-slate-500">Tap to replace</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Upload className="w-8 h-8 text-slate-700 group-hover:text-secondary group-hover:scale-110 transition-all" />
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                      Push to upload <br /> official emblem
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  name="logo"
                  onChange={handleInputChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="lg:col-span-2 flex justify-end gap-3 mt-4 pt-6 border-t border-white/5">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 text-slate-500 text-xs font-bold uppercase hover:text-white transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-secondary text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-secondary-dark shadow-xl shadow-secondary/10 transition-all active:scale-95"
              >
                <Save className="w-4 h-4" />
                {isEditing ? "Save Adjustments" : "Commit Registration"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Content Views */}
      {!selectedMainDept ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {mainDepartments.map((dept, idx) => (
            <div
              key={idx}
              className="bg-primary-light border border-white/5 rounded-3xl p-8 group hover:border-secondary/30 transition-all flex flex-col hover:shadow-2xl hover:shadow-secondary/5"
            >
              <div className="flex items-center gap-5 mb-10">
                <div className="w-16 h-16 bg-primary-dark rounded-2xl flex items-center justify-center p-3 border border-white/10 group-hover:border-secondary/20 transition-all overflow-hidden">
                  {dept.logo ? (
                    <img
                      src={`http://localhost:5000/${dept.logo.replace(/\\/g, "/")}`}
                      className="w-full h-full object-contain brightness-90 group-hover:brightness-100"
                      alt="logo"
                    />
                  ) : (
                    <Building2 className="w-8 h-8 text-slate-700 group-hover:text-secondary" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-secondary transition-colors leading-tight mb-1">
                    {dept.name}
                  </h3>
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-md border border-white/5">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                      {dept.unitCount}{" "}
                      {dept.unitCount === 1 ? "ACTIVE UNIT" : "ACTIVE UNITS"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedMainDept(dept.name)}
                className="mt-auto w-full py-4 bg-primary-dark border border-white/5 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:bg-secondary hover:text-white hover:border-secondary transition-all flex items-center justify-center gap-2"
              >
                Manage Authorities <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}

          {mainDepartments.length === 0 && (
            <div className="col-span-full py-32 text-center bg-primary-light/30 border-2 border-dashed border-white/5 rounded-3xl">
              <Layers className="w-12 h-12 text-slate-800 mx-auto mb-4" />
              <p className="text-slate-600 font-bold uppercase tracking-[0.2em] text-xs">
                Registry Empty. Initial Registration Required.
              </p>
              <button
                onClick={openMainDeptForm}
                className="mt-4 text-secondary text-xs font-bold uppercase hover:underline"
              >
                Register Root Authority
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Detailed Grid View of Districts */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Districts Grid */}
          {KERALA_DISTRICTS.map((dName) => {
            const isRegistered = isDistrictRegistered(dName);
            const unit = districtUnits.find(
              (u) => u.district.toUpperCase() === dName.toUpperCase(),
            );

            return (
              <div
                key={dName}
                className={`bg-primary-light border ${isRegistered ? "border-secondary/20 bg-secondary/[0.02]" : "border-white/5"} rounded-2xl p-6 flex flex-col justify-between group transition-all`}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xs border ${isRegistered ? "bg-secondary text-white border-secondary shadow-lg shadow-secondary/20" : "bg-primary-dark text-slate-500 border-white/5"}`}
                  >
                    {dName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4
                      className={`text-sm font-bold uppercase tracking-tight ${isRegistered ? "text-white" : "text-slate-500"}`}
                    >
                      {dName} {selectedMainDept}
                    </h4>
                    <p className="text-[10px] font-medium text-slate-600 uppercase tracking-widest mt-0.5">
                      {isRegistered ? "Operational" : "Pending Deployment"}
                    </p>
                  </div>
                </div>

                {isRegistered ? (
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <span className="text-[10px] text-slate-500 flex items-center gap-1.5 truncate pr-4">
                      <Mail className="w-3.5 h-3.5 text-slate-700" />{" "}
                      {unit.email}
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startEdit(unit)}
                        className="p-2 text-slate-600 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteDept(unit._id)}
                        className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-400/5 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => openDistrictUnitForm(dName.toUpperCase())}
                    className="w-full py-3 bg-white/5 hover:bg-secondary hover:text-white border border-white/10 hover:border-secondary rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-500 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Unlock Unit
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
