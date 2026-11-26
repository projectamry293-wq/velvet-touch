
import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError("Invalid email or password. Please try again.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else {
        setError("Unable to sign in. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F5EF] flex items-center justify-center p-4 sm:p-6">

      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-[28px] overflow-hidden shadow-2xl animate-[fadeIn_0.6s_ease]">

        {/* LEFT BRAND SECTION */}

        <section className="hidden md:flex flex-col justify-between bg-[#064E3B] text-white p-12 relative overflow-hidden">

          <div className="absolute w-80 h-80 rounded-full border border-white/10 -top-24 -right-24" />

          <div className="absolute w-64 h-64 rounded-full border border-white/10 bottom-[-80px] left-[-80px]" />

          <div className="relative z-10">

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D6B77A] text-[#064E3B] flex items-center justify-center text-2xl font-bold">
                B
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-wide">
                  VELVET _ Touch
                </h1>
                <p className="text-xs text-[#D6B77A] tracking-[3px]">
                  PREMIUM COSMETICS
                </p>
              </div>
            </div>

            <div className="mt-24">
              <p className="text-[#D6B77A] text-sm tracking-[4px] uppercase">
                Management Portal
              </p>

              <h2 className="text-4xl font-semibold leading-tight mt-5">
                VELVET _ Touch
                <br />
                with quality.
              </h2>

              <p className="text-white/70 mt-6 leading-7 max-w-sm">
                Manage your products, categories and customer orders
                through your secure store administration portal.
              </p>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/20 pt-6">
            <p className="text-sm text-white/60">
              Premium Store Management
            </p>
          </div>
        </section>

        {/* RIGHT LOGIN SECTION */}

        <section className="p-7 sm:p-12 md:p-14 flex flex-col justify-center">

          <div className="md:hidden text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#064E3B] text-[#D6B77A] flex items-center justify-center text-2xl font-bold">
              B
            </div>

            <h1 className="text-xl font-bold text-[#064E3B] mt-3">
             VELVET _ Touch
            </h1>

            <p className="text-xs text-gray-400 tracking-[3px]">
              PREMIUM COSMETICS
            </p>
          </div>

          <div className="mb-8">
            <p className="text-[#B08D50] text-xs font-bold tracking-[3px] uppercase">
              Welcome Back
            </p>

            <h2 className="text-3xl font-bold text-[#064E3B] mt-3">
              Admin Login
            </h2>

            <p className="text-gray-500 text-sm mt-3">
              Sign in to manage your online store.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            {/* EMAIL */}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                className="w-full bg-[#FAFAF8] border border-gray-200 rounded-xl px-4 py-4 text-sm outline-none transition focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/10"
              />
            </div>

            {/* PASSWORD */}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#FAFAF8] border border-gray-200 rounded-xl px-4 py-4 pr-20 text-sm outline-none transition focus:border-[#064E3B] focus:ring-2 focus:ring-[#064E3B]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#064E3B]"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* ERROR */}

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl"
              >
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#064E3B] hover:bg-[#04392C] text-white font-semibold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-[#064E3B]/15 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In to Dashboard"}
            </button>

          </form>

          <div className="mt-10 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              Authorized Admin Access Only
            </p>

            <p className="text-xs text-gray-400 mt-2">
              © 2026 VELVET _ Touch. All rights reserved.
            </p>
          </div>

        </section>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

    </main>
  );
}
