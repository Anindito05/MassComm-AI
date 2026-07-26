// frontend/src/pages/Landing.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Landing() {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* --- NAVBAR --- */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="text-2xl font-extrabold text-blue-900 tracking-tight">
          MassComm<span className="text-blue-600">AI</span>
        </div>
        <div className="space-x-4">
          {currentUser ? (
            <Link
              to="/dashboard"
              className="text-blue-600 font-semibold hover:text-blue-800"
            >
              Go to Dashboard &rarr;
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-600 font-semibold hover:text-blue-600 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
              >
                Get Alerts
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <main className="max-w-7xl mx-auto px-8 pt-16 pb-24 flex flex-col lg:flex-row items-center">
        <div className="lg:w-1/2 lg:pr-12 text-center lg:text-left mb-12 lg:mb-0">
          <div className="inline-block bg-blue-100 text-blue-800 font-semibold px-4 py-1.5 rounded-full text-sm mb-6 border border-blue-200">
            🚀 Public Awareness Platform 2026
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Critical updates in <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              the language you speak.
            </span>
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto lg:mx-0">
            Stay informed with real-time alerts, educational campaigns, and
            emergency notifications from trusted organizations, seamlessly
            translated for you.
          </p>
          <div className="flex flex-col sm:flex-row justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-4">
            <Link
              to="/register"
              className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-500/30"
            >
              Join the Network
            </Link>
            <a
              href="#features"
              className="bg-white text-gray-800 border border-gray-300 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-50 transition"
            >
              Learn More
            </a>
          </div>
        </div>

        <div className="lg:w-1/2 relative">
          {/* Abstract UI representation for the Hero image */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-indigo-500 rounded-3xl transform rotate-3 scale-105 opacity-20 blur-xl"></div>
          <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold">
                  !
                </div>
                <div>
                  <p className="font-bold text-gray-800">
                    Severe Weather Alert
                  </p>
                  <p className="text-xs text-gray-500">
                    Government Disaster Management
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-gray-400">
                Just now
              </span>
            </div>
            <p className="text-gray-700 mb-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <span className="font-bold text-blue-600">English:</span> Heavy
              rainfall expected in your area over the next 24 hours. Please stay
              indoors.
            </p>
            <p className="text-gray-700 bg-blue-50 p-4 rounded-lg border border-blue-100">
              <span className="font-bold text-blue-600">Hindi:</span> अगले 24
              घंटों में आपके क्षेत्र में भारी बारिश की उम्मीद है। कृपया घर के
              अंदर रहें।
            </p>
          </div>
        </div>
      </main>

      {/* --- FEATURES SECTION --- */}
      <section
        id="features"
        className="bg-white py-20 border-t border-gray-100"
      >
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Empowering Communities
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our AI-driven platform ensures that no one is left behind during
              critical communication broadcasts.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-xl font-bold mb-4">
                🌍
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Native Language Delivery
              </h3>
              <p className="text-gray-600">
                Receive alerts automatically translated into your preferred
                regional language using state-of-the-art AI.
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center text-xl font-bold mb-4">
                📱
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Multi-Channel Access
              </h3>
              <p className="text-gray-600">
                Get notified wherever you are—via SMS, WhatsApp, Email, or
                directly through this web portal.
              </p>
            </div>
            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-xl font-bold mb-4">
                🛡️
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Trusted Sources
              </h3>
              <p className="text-gray-600">
                Only authorized government agencies, NGOs, and verified
                organizations can broadcast messages.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
