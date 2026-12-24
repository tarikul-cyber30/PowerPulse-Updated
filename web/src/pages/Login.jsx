import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Zap,
  User,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  UserPlus,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
} from "lucide-react";

export const Login = ({ initialMode = "login" }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  // Mode: 'login' or 'register'
  const isRegisterRoute =
    location.pathname === "/register" || initialMode === "register";
  const [mode, setMode] = useState(isRegisterRoute ? "register" : "login");

  // Keep mode in sync if user navigates via browser back/forward
  useEffect(() => {
    if (location.pathname === "/register") {
      setMode("register");
    } else if (location.pathname === "/login") {
      setMode("login");
    }
  }, [location.pathname]);

  // --- Login State ---
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // --- Registration State ---
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regLocationId, setRegLocationId] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [locations, setLocations] = useState([]);

  // Shared state
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // 👇 নতুন যোগ করা Forgot Password এর স্টেট 👇
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  // Fetch municipal locations for registration dropdown
  useEffect(() => {
    api
      .get("/locations")
      .then((res) => {
        const locs = res.data.locations || [];
        setLocations(locs);
        if (locs.length > 0 && !regLocationId) {
          setRegLocationId(locs[0].location_id);
        }
      })
      .catch((err) => console.error("Error fetching locations:", err));
  }, []);

  // Switch between Sign In and Create Account tabs
  const handleTabSwitch = (newMode) => {
    setMode(newMode);
    setError("");
    setSuccessMsg("");
    if (newMode === "register") {
      navigate("/register", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  };

  const handleConfigServerIp = () => {
    const current = localStorage.getItem("powerpulse_server_ip") || "cloud";
    const newIp = window.prompt(
      'PowerPulse Server Connection:\n\n• Type "cloud" for Global Live Cloud (works anywhere on 4G/5G/Wi-Fi)\n• Or enter Laptop IP (e.g. 192.168.137.1 for Hotspot):',
      current,
    );
    if (newIp && newIp.trim()) {
      const val = newIp.trim();
      if (val.toLowerCase() === "cloud") {
        localStorage.setItem(
          "powerpulse_server_ip",
          "https://powerpulse-api-j8oc.onrender.com/api",
        );
      } else {
        localStorage.setItem("powerpulse_server_ip", val);
      }
      window.location.reload();
    }
  };

  // Handle Login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(loginEmail, loginPassword);
      if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "technician") {
        navigate("/tech");
      } else {
        navigate("/consumer");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Invalid email or password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle Register submission
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (regPassword !== regConfirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    if (regPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        name: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim() || null,
        password: regPassword,
        location_id: regLocationId || 1,
      });

      setSuccessMsg("Account created successfully! Logging you in...");

      // Automatically log the newly registered consumer in
      await login(regEmail.trim(), regPassword);
      navigate("/consumer");
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Registration failed. Please check your details.",
      );
    } finally {
      setLoading(false);
    }
  };

  // 👇 নতুন যোগ করা Forgot Password সাবমিট ফাংশন 👇
  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setForgotSuccess("");
    // এখানে ব্যাকএন্ডে রিকোয়েস্ট পাঠানোর ভান করা হচ্ছে (Simulation)
    setTimeout(() => {
      setForgotSuccess(`A password reset link has been sent to ${forgotEmail}`);
      setForgotEmail("");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full my-6">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-sky-500/20 text-sky-400 rounded-2xl mb-3 border border-sky-500/30 shadow-lg shadow-sky-500/10">
            <Zap className="w-8 h-8 fill-sky-400" />
          </div>

          <h1 className="text-2xl font-bold text-white tracking-tight">
            PowerPulse
          </h1>

          <p className="text-xs text-slate-400 mt-1">
            Smart Electricity Outage Intelligence & Grid Management
          </p>
          <span className="inline-block mt-2 px-3 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/80 text-sky-400 border border-slate-700/80">
            Official Utility & Consumer Access Portal
          </span>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200">
          {/* Segmented Mode Switcher (Sign In vs Create Account) */}
          <div className="flex p-1 bg-slate-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => handleTabSwitch("login")}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === "login"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch("register")}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === "register"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ========================================= */}
          {/* TAB 1: SIGN IN FORM                       */}
          {/* ========================================= */}
          {mode === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. tanvir@gmail.com"
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1"
                    title={
                      showLoginPassword ? "Hide password" : "Show password"
                    }
                    tabIndex={-1}
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* 👇 Forgot Password বাটনটি এখানে যোগ করা হয়েছে 👇 */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs text-sky-600 hover:text-sky-800 font-semibold transition cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 mt-2 cursor-pointer"
              >
                <span>{loading ? "Signing In..." : "Sign In to Portal"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => handleTabSwitch("register")}
                  className="text-xs text-slate-500 hover:text-slate-800 transition cursor-pointer"
                >
                  Don't have an account yet?{" "}
                  <span className="text-sky-600 font-semibold underline">
                    Create one now
                  </span>
                </button>
              </div>
            </form>
          ) : (
            /* ========================================= */
            /* TAB 2: CREATE CITIZEN ACCOUNT FORM        */
            /* ========================================= */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. tanvir@gmail.com"
                    className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="017xxxxxxxx"
                      className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Municipal Zone *
                  </label>
                  <select
                    required
                    value={regLocationId}
                    onChange={(e) => setRegLocationId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition bg-white"
                  >
                    {locations.map((loc) => (
                      <option key={loc.location_id} value={loc.location_id}>
                        {loc.area} ({loc.district})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showRegPassword ? "text" : "password"}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-9 pr-8 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition p-1"
                      tabIndex={-1}
                    >
                      {showRegPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showRegPassword ? "text" : "password"}
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 mt-1 cursor-pointer"
              >
                <span>
                  {loading ? "Registering..." : "Complete Citizen Registration"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => handleTabSwitch("login")}
                  className="text-xs text-slate-500 hover:text-slate-800 transition cursor-pointer"
                >
                  Already have an account?{" "}
                  <span className="text-sky-600 font-semibold underline">
                    Sign In
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-slate-500 mt-6">
          Authorized Municipal & Consumer Grid Access • PowerPulse Utility
          Operations
        </p>
        <p className="text-center mt-2">
          <button
            type="button"
            onClick={handleConfigServerIp}
            className="text-[10px] text-slate-500 hover:text-sky-400 transition underline cursor-pointer"
          >
            Server:{" "}
            {localStorage.getItem("powerpulse_server_ip")
              ? localStorage
                  .getItem("powerpulse_server_ip")
                  .includes("onrender.com")
                ? "🌐 Live Cloud"
                : localStorage.getItem("powerpulse_server_ip")
              : "🌐 Live Cloud (Auto-detect)"}{" "}
            (tap to change)
          </button>
        </p>
      </div>

      {/* ========================================= */}
      {/* 👇 FORGOT PASSWORD MODAL (POP-UP) 👇      */}
      {/* ========================================= */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-slate-200 relative">
            {/* Close Button */}
            <button
              onClick={() => {
                setShowForgotModal(false);
                setForgotSuccess("");
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 transition font-bold text-lg"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-2">
              Reset Password
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Enter your registered email address. We will send you a link to
              reset your password.
            </p>

            {forgotSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm text-center">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                {forgotSuccess}
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm shadow-md transition"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
