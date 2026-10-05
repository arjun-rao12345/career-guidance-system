import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, Sparkles, User, UserCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../services/AppContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, signup, loginWithProvider, showToast } = useAppContext();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("demo@example.com");
  const [password, setPassword] = useState("password123");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const onSubmit = (event) => {
    event.preventDefault();
    const ok = mode === "signin"
      ? login(email, password)
      : signup({ name, email, password, confirmPassword });

    if (ok) {
      navigate("/app/dashboard");
    }
  };

  const handleFillDemo = () => {
    setMode("signin");
    setEmail("demo@example.com");
    setPassword("password123");
    showToast("Demo credentials filled!");
  };

  return (
    <section className="mx-auto grid min-h-[calc(100vh-140px)] max-w-[1320px] place-items-center px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brandBlue to-[#564be6] text-white shadow-md">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-center text-2xl sm:text-3xl font-extrabold text-slate-900">
          {mode === "signin" ? "Welcome Back" : "Create Account"}
        </h2>
        <p className="mt-1 text-center text-xs sm:text-sm text-slate-500">
          {mode === "signin"
            ? "Sign in to access your placement dashboard"
            : "Register to unlock AI resume analyzer & jobs"}
        </p>

        {/* Tab Switcher */}
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-bold">
          <button
            type="button"
            className={`rounded-lg py-2 transition ${
              mode === "signin" ? "bg-white text-brandBlue shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
            onClick={() => setMode("signin")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`rounded-lg py-2 transition ${
              mode === "signup" ? "bg-white text-brandBlue shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
            onClick={() => setMode("signup")}
          >
            Create ID
          </button>
        </div>

        <form className="mt-5 space-y-3.5" onSubmit={onSubmit}>
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Alex Johnson"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@vtu.edu.in"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-10 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-10 text-sm outline-none focus:border-brandBlue focus:ring-2 focus:ring-blue-100"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === "signin" && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-brandBlue" />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="font-semibold text-brandBlue hover:underline"
                onClick={() => showToast("Password reset instructions sent to your email")}
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-brandBlue text-sm font-bold text-white shadow-md hover:bg-[#3f52c7] transition"
          >
            {mode === "signin" ? "Sign In to Workspace" : "Create My Account"}
          </button>
        </form>

        {/* Demo Fast Login Box */}
        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5 text-center">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="text-left">
              <p className="font-bold text-slate-800">Demo Student Account</p>
              <p className="text-slate-500 font-mono text-[11px]">demo@example.com / password123</p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="inline-flex items-center gap-1 rounded-lg bg-white border border-blue-200 px-2.5 py-1 text-xs font-bold text-brandBlue shadow-2xs hover:bg-blue-50"
            >
              <Sparkles className="h-3 w-3" /> Auto Fill
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <div className="h-px flex-1 bg-slate-200"></div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Or continue with</span>
          <div className="h-px flex-1 bg-slate-200"></div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold text-slate-700">
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 hover:bg-slate-50 transition"
            onClick={() => {
              const ok = loginWithProvider("Google");
              if (ok) navigate("/app/dashboard");
            }}
          >
            <span>Google</span>
          </button>
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 hover:bg-slate-50 transition"
            onClick={() => {
              const ok = loginWithProvider("LinkedIn");
              if (ok) navigate("/app/dashboard");
            }}
          >
            <span>LinkedIn</span>
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          {mode === "signin" ? "Don't have an account yet?" : "Already registered?"}{" "}
          <button
            type="button"
            className="font-bold text-brandBlue hover:underline"
            onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
          >
            {mode === "signin" ? "Create Free ID" : "Sign in here"}
          </button>
        </p>
      </div>
    </section>
  );
}

