import { useState, useEffect } from "react";
import { User, Mail, Lock, Save, Loader2, Shield } from "lucide-react";
import api from "../../api";
import toast from "react-hot-toast";

export default function AdminProfile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    role: "",
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch latest user data
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser({
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
        });
      } catch (error) {
        console.error("Failed to fetch user profile", error);
        toast.error("Failed to load profile");
      }
    };
    fetchUser();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put("/auth/profile", {
        name: user.name,
        email: user.email,
      });

      // Update local storage
      const localUser = JSON.parse(localStorage.getItem("user"));
      localStorage.setItem(
        "user",
        JSON.stringify({
          ...localUser,
          name: res.data.name,
          email: res.data.email,
          token: res.data.token, // Update token as well
        }),
      );

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (passwords.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      // Note: Backend currently doesn't verify old password in the simple updateProfile
      // But we send it anyway if we wanted to enhance backend later.
      // For now, we trust the session.

      await api.put("/auth/profile", {
        password: passwords.newPassword,
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      toast.success("Password updated successfully");
    } catch (error) {
      console.error(error);
      toast.error("Password update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
      <div>
        <h2 className="text-2xl font-serif font-bold text-white tracking-wide">
          Admin Profile
        </h2>
        <p className="text-sm text-gray-400">
          Manage your account settings and security
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Details Card */}
        <div className="bg-primary/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/10">
            <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Personal Information
              </h3>
              <p className="text-xs text-gray-400">
                Update your public profile details
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div>
              <label className="block text-xs font-medium text-secondary uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={user.name}
                  onChange={(e) => setUser({ ...user, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-1 focus:ring-secondary focus:border-secondary text-white placeholder-gray-500 transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={user.email}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-1 focus:ring-secondary focus:border-secondary text-white placeholder-gray-500 transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary uppercase tracking-wider mb-2">
                Role
              </label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={user.role}
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/5 rounded-lg text-gray-400 cursor-not-allowed uppercase"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-secondary text-primary-dark px-4 py-3 rounded-lg font-bold hover:bg-secondary-light transition-all shadow-lg shadow-secondary/20"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-primary/40 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/10">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Security</h3>
              <p className="text-xs text-gray-400">
                Change your account password
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordUpdate} className="space-y-6">
            <div>
              <label className="block text-xs font-medium text-secondary uppercase tracking-wider mb-2">
                New Password
              </label>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, newPassword: e.target.value })
                }
                className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-1 focus:ring-secondary focus:border-secondary text-white placeholder-gray-500 transition-all outline-none"
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary uppercase tracking-wider mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    confirmPassword: e.target.value,
                  })
                }
                className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-1 focus:ring-secondary focus:border-secondary text-white placeholder-gray-500 transition-all outline-none"
                placeholder="Confirm new password"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 px-4 py-3 rounded-lg font-bold hover:bg-red-500/20 transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
