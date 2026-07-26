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
    organization: "",
    state: "",
    city: "",
    language: "English",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const extraData = {
        requested_role: "audience",
        phone_number: formData.phone,
        organization: formData.organization, // NEW: Passing to backend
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
      setError(err.message || "Failed to create an account. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      {/* Left Panel - Public Branding */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-indigo-900 via-blue-900 to-blue-800 p-12 text-white flex-col justify-between">
        <div>
          <Link
            to="/"
            className="text-3xl font-bold tracking-tight hover:text-blue-200 transition"
          >
            MassComm AI
          </Link>
        </div>
        <div>
          <h2 className="text-4xl font-extrabold mb-4 leading-tight">
            Stay Safe. <br /> Stay Informed.
          </h2>
          <ul className="space-y-4 text-blue-200 text-lg mt-8">
            <li className="flex items-center">
              <span className="bg-blue-500/20 p-2 rounded-full mr-3">✓</span>{" "}
              Receive critical local alerts
            </li>
            <li className="flex items-center">
              <span className="bg-blue-500/20 p-2 rounded-full mr-3">✓</span>{" "}
              Messages in your native language
            </li>
            <li className="flex items-center">
              <span className="bg-blue-500/20 p-2 rounded-full mr-3">✓</span>{" "}
              Direct from verified authorities
            </li>
          </ul>
        </div>
        <div className="text-sm text-blue-300">Public Citizen Portal</div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-8 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-lg">
          <div className="mb-8 lg:hidden">
            <h1 className="text-3xl font-bold tracking-tight text-blue-900">
              MassComm AI
            </h1>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Join the Network
          </h2>
          <p className="text-gray-500 mb-8">
            Register to receive important updates in your area.
          </p>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Phone Number (For SMS)
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Community / Organization
                </label>
                <input
                  type="text"
                  name="organization"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g., Green Valley Society"
                  value={formData.organization}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="West Bengal"
                  value={formData.state}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  City / District
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Kolkata"
                  value={formData.city}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Preferred Language
                </label>
                <select
                  name="language"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={formData.language}
                  onChange={handleChange}
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Tamil">Tamil</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  minLength="6"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-lg shadow-blue-500/30 disabled:opacity-70 mt-4"
            >
              {isSubmitting ? "Registering..." : "Sign Up for Alerts"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            Already registered?{" "}
            <Link
              to="/login"
              className="text-blue-600 hover:text-blue-800 font-semibold"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
