import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email, password);
    } catch (err) {
      setError("Invalid email or password. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex overflow-hidden">

      {/* ================= Left Branding ================= */}

      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden border-r border-slate-800">

        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-violet-950"></div>

        <div className="absolute -top-24 -left-20 w-80 h-80 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-violet-600/20 blur-[150px]" />

        <div className="relative z-10 flex flex-col justify-between p-14 w-full">

          <div>

            <Link
              to="/"
              className="text-4xl font-black tracking-tight"
            >
              MassComm
              <span className="text-blue-500">AI</span>
            </Link>

            <p className="text-slate-400 mt-3">
              AI Powered Public Communication
            </p>

          </div>

          <div>

            <div className="inline-flex items-center rounded-full bg-blue-500/10 border border-blue-500/30 px-5 py-2 text-sm text-blue-300 mb-8">
              🚀 Secure Citizen Portal
            </div>

            <h1 className="text-6xl font-black leading-tight">

              Welcome

              <br />

              Back.

            </h1>

            <p className="mt-8 text-slate-300 text-lg leading-8 max-w-md">

              Access multilingual alerts,
              emergency broadcasts,
              campaign updates and your
              personalized notification dashboard.

            </p>

            <div className="grid grid-cols-3 gap-5 mt-12">

              <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5">

                <h3 className="text-3xl font-black text-blue-400">
                  25+
                </h3>

                <p className="text-sm text-slate-400 mt-2">
                  Languages
                </p>

              </div>

              <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5">

                <h3 className="text-3xl font-black text-green-400">
                  99%
                </h3>

                <p className="text-sm text-slate-400 mt-2">
                  Delivery
                </p>

              </div>

              <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5">

                <h3 className="text-3xl font-black text-violet-400">
                  AI
                </h3>

                <p className="text-sm text-slate-400 mt-2">
                  Powered
                </p>

              </div>

            </div>

          </div>

          <div className="text-slate-500 text-sm">
            © 2026 MassComm AI
          </div>

        </div>

      </div>

      {/* ================= Right Panel ================= */}

      <div className="flex-1 flex items-center justify-center p-10 bg-slate-950">

        <div className="w-full max-w-md">

          <div className="lg:hidden mb-10 text-center">

            <Link
              to="/"
              className="text-4xl font-black"
            >
              MassComm
              <span className="text-blue-500">AI</span>
            </Link>

          </div>

          <div className="mb-10">

            <span className="inline-block rounded-full bg-blue-500/10 border border-blue-500/30 px-4 py-2 text-sm text-blue-300 mb-6">
              Secure Login
            </span>

            <h2 className="text-5xl font-black">
              Sign In
            </h2>

            <p className="text-slate-400 mt-4 text-lg">
              Continue to your personalized dashboard.
            </p>

          </div>

                    {error && (
            <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>

              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition duration-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              />

            </div>

            <div>

              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition duration-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              />

            </div>

            <div className="flex items-center justify-between text-sm">

              <label className="flex items-center gap-2 text-slate-400">

                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-600"
                />

                Remember Me

              </label>

              <a
                href="#"
                className="text-blue-400 hover:text-blue-300 transition"
              >
                Forgot Password?
              </a>

            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 py-4 text-lg font-bold text-white shadow-2xl shadow-blue-900/40 transition duration-300 hover:scale-[1.02] hover:shadow-blue-700/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>

          </form>

          <div className="relative my-8">

            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>

            <div className="relative flex justify-center text-sm">
              <span className="bg-slate-950 px-4 text-slate-500">
                OR
              </span>
            </div>

          </div>

          <button
            className="w-full rounded-2xl border border-slate-700 bg-slate-900 py-4 font-semibold text-slate-300 transition hover:bg-slate-800"
          >
            Continue with Google
          </button>

          <p className="mt-10 text-center text-slate-400">

            Don't have an account?

            <Link
              to="/register"
              className="ml-2 font-semibold text-blue-400 hover:text-blue-300 transition"
            >
              Create Account
            </Link>

          </p>

          <div className="mt-10 text-center text-xs text-slate-600">

            Protected by AI-assisted authentication and secure encryption.

          </div>

        </div>

      </div>

    </div>
  );
}