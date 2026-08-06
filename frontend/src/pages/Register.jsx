import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { updateProfile } from "firebase/auth";

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    state: "",
    city: "",
    language: "English",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const extraData = {
        requested_role: "audience",
        phone_number: formData.phone,
        state: formData.state,
        city: formData.city,
        language_pref: formData.language,
      };

      const userCredential = await register(
        formData.email,
        formData.password,
        formData.fullName,
        extraData,
      );

      await updateProfile(userCredential.user, {
        displayName: formData.fullName,
      });
    } catch (err) {
      setError(err.message || "Failed to create account.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex overflow-hidden">

      {/* LEFT PANEL */}

      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden">

        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-violet-950"></div>

        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-violet-600/20 blur-[150px]" />

        <div className="relative z-10 flex flex-col justify-between w-full p-14">

          <div>

            <Link
              to="/"
              className="text-4xl font-black text-white"
            >
              MassComm
              <span className="text-blue-500">
                AI
              </span>
            </Link>

            <p className="text-slate-400 mt-3">
              AI Powered Public Communication
            </p>

          </div>

          <div>

            <div className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-sm text-blue-300 mb-8">
              🌍 Join India's AI Communication Network
            </div>

            <h1 className="text-6xl font-black text-white leading-tight">

              Stay Safe.

              <br />

              Stay Informed.

            </h1>

            <p className="text-slate-300 mt-8 text-lg leading-8 max-w-md">

              Register once and receive multilingual
              government alerts, emergency notifications
              and awareness campaigns instantly.

            </p>

            <div className="grid grid-cols-3 gap-5 mt-12">

              <div className="rounded-2xl bg-slate-900/70 border border-slate-700 p-5">

                <h2 className="text-3xl font-black text-blue-400">
                  25+
                </h2>

                <p className="text-slate-400 mt-2 text-sm">
                  Languages
                </p>

              </div>

              <div className="rounded-2xl bg-slate-900/70 border border-slate-700 p-5">

                <h2 className="text-3xl font-black text-green-400">
                  500K+
                </h2>

                <p className="text-slate-400 mt-2 text-sm">
                  Citizens
                </p>

              </div>

              <div className="rounded-2xl bg-slate-900/70 border border-slate-700 p-5">

                <h2 className="text-3xl font-black text-violet-400">
                  99%
                </h2>

                <p className="text-slate-400 mt-2 text-sm">
                  Delivery
                </p>

              </div>

            </div>

          </div>

          <p className="text-slate-600 text-sm">
            © 2026 MassComm AI
          </p>

        </div>

      </div>

      {/* RIGHT PANEL */}

      <div className="flex-1 flex items-center justify-center p-8 bg-slate-950 overflow-y-auto">

        <div className="w-full max-w-xl">

          <div className="lg:hidden mb-10 text-center">

            <Link
              to="/"
              className="text-4xl font-black text-white"
            >
              MassComm
              <span className="text-blue-500">
                AI
              </span>
            </Link>

          </div>

          <div className="mb-10">

            <span className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-blue-300 text-sm mb-6">
              Create Account
            </span>

            <h2 className="text-5xl font-black text-white">
              Join The Network
            </h2>

            <p className="text-slate-400 mt-4 text-lg">
              Register to receive personalized multilingual alerts.
            </p>

          </div>

                    {error && (
            <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="grid md:grid-cols-2 gap-5">

              <div>

                <label className="block mb-2 text-sm text-slate-300">
                  Full Name
                </label>

                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                />

              </div>

              <div>

                <label className="block mb-2 text-sm text-slate-300">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                />

              </div>

            </div>

            <div>

              <label className="block mb-2 text-sm text-slate-300">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
              />

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              <div>

                <label className="block mb-2 text-sm text-slate-300">
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Karnataka"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                />

              </div>

              <div>

                <label className="block mb-2 text-sm text-slate-300">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                />

              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              <div>

                <label className="block mb-2 text-sm text-slate-300">
                  Preferred Language
                </label>

                <select
                  name="language"
                  value={formData.language}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Bengali</option>
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Kannada</option>
                  <option>Malayalam</option>
                </select>

              </div>

              <div>

                <label className="block mb-2 text-sm text-slate-300">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
                />

              </div>

            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-violet-600 py-4 font-bold text-lg text-white transition duration-300 hover:scale-[1.02] shadow-2xl shadow-blue-900/40 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="relative my-8">

            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>

            <div className="relative flex justify-center">

              <span className="bg-slate-950 px-4 text-sm text-slate-500">
                OR
              </span>

            </div>

          </div>

          <button className="w-full rounded-2xl border border-slate-700 bg-slate-900 py-4 text-slate-300 font-semibold hover:bg-slate-800 transition">
            Continue with Google
          </button>

          <p className="mt-10 text-center text-slate-400">

            Already have an account?

            <Link
              to="/login"
              className="ml-2 font-semibold text-blue-400 hover:text-blue-300 transition"
            >
              Sign In
            </Link>

          </p>

          <div className="mt-8 text-center text-xs text-slate-600">
            By creating an account you agree to receive verified public alerts
            and emergency notifications.
          </div>

        </div>

      </div>

    </div>
  );
}