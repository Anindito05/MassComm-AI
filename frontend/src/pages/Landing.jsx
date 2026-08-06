import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">

      {/* ================= Background ================= */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-violet-600/20 blur-[140px]" />
    </div>

      {/* ================= Navbar ================= */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/70 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-5">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 flex items-center justify-center font-bold text-xl">
              AI
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight">
                MassComm
                <span className="text-blue-500">AI</span>
              </h1>

              <p className="text-xs text-slate-400">
                Public Communication Platform
              </p>
            </div>

          </div>

          <div className="flex items-center gap-4">

            <Link
              to="/login"
              className="text-slate-300 hover:text-white transition font-medium"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 font-semibold shadow-lg hover:scale-105 transition duration-300"
            >
              Get Started
            </Link>

          </div>
        </div>
      </nav>

      {/* ================= Hero ================= */}

      <section className="relative">

        <div className="max-w-7xl mx-auto px-8 py-24 grid lg:grid-cols-2 gap-20 items-center">

          {/* Left */}

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-5 py-2 text-sm text-blue-300 mb-8">

              🚀 AI Powered Government Communication

            </div>

            <h1 className="text-6xl lg:text-7xl font-black leading-tight">

              Smarter

              <br />

              Public

              <br />

              Communication

            </h1>

            <p className="text-slate-400 text-lg mt-8 max-w-xl leading-8">

              MassComm AI helps governments, NGOs and organizations broadcast
              multilingual emergency alerts, awareness campaigns and public
              announcements with AI-powered translation and intelligent
              distribution.

            </p>

            <div className="flex flex-wrap gap-5 mt-10">

              <Link
                to="/register"
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 font-bold shadow-2xl hover:scale-105 transition"
              >
                Join Network
              </Link>

              <a
                href="#features"
                className="px-8 py-4 rounded-2xl border border-slate-700 hover:bg-slate-800 transition font-semibold"
              >
                Explore Features
              </a>

            </div>

            {/* Stats */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-16">

              {[
                ["25+", "Languages"],
                ["500K+", "Users"],
                ["99.8%", "Accuracy"],
                ["24/7", "Monitoring"],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-5"
                >
                  <h2 className="text-3xl font-black text-blue-400">
                    {value}
                  </h2>

                  <p className="text-slate-400 mt-2">
                    {label}
                  </p>
                </div>
              ))}

            </div>

          </div>

          {/* Right */}

          <div className="relative">

            <div className="absolute inset-0 rounded-[40px] bg-gradient-to-tr from-blue-600 to-violet-600 blur-3xl opacity-20" />

            <div className="relative rounded-[35px] border border-slate-800 bg-slate-900 p-8 shadow-[0_30px_80px_rgba(0,0,0,.4)]">

              <div className="flex justify-between items-center">

                <div>

                  <h2 className="text-xl font-bold">
                    AI Translation Engine
                  </h2>

                  <p className="text-slate-400 text-sm mt-1">
                    Live multilingual emergency broadcast
                  </p>

                </div>

                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />

              </div>

              <div className="space-y-5 mt-10">

                <div className="rounded-2xl bg-slate-800 p-5">

                  <p className="text-xs uppercase tracking-wider text-blue-400 mb-2">
                    English
                  </p>

                  <p>
                    Heavy rainfall expected in your area within the next
                    24 hours. Stay indoors and avoid unnecessary travel.
                  </p>

                </div>

                <div className="rounded-2xl bg-blue-600/10 border border-blue-500/20 p-5">

                  <p className="text-xs uppercase tracking-wider text-blue-400 mb-2">
                    Hindi
                  </p>

                  <p>
                    अगले 24 घंटों में आपके क्षेत्र में भारी बारिश की संभावना
                    है। कृपया घर के अंदर रहें।
                  </p>

                </div>

                <div className="rounded-2xl bg-violet-600/10 border border-violet-500/20 p-5">

                  <p className="text-xs uppercase tracking-wider text-violet-400 mb-2">
                    Kannada
                  </p>

                  <p>
                    ಮುಂದಿನ 24 ಗಂಟೆಗಳಲ್ಲಿ ಭಾರೀ ಮಳೆಯ ಸಾಧ್ಯತೆ ಇದೆ. ದಯವಿಟ್ಟು
                    ಸುರಕ್ಷಿತವಾಗಿರಿ.
                  </p>

                </div>

              </div>

              <div className="grid grid-cols-3 gap-4 mt-8">

                <div className="rounded-xl bg-slate-800 p-4 text-center">

                  <p className="text-2xl font-bold text-blue-400">
                    99%
                  </p>

                  <p className="text-xs text-slate-400 mt-2">
                    Accuracy
                  </p>

                </div>

                <div className="rounded-xl bg-slate-800 p-4 text-center">

                  <p className="text-2xl font-bold text-green-400">
                    25
                  </p>

                  <p className="text-xs text-slate-400 mt-2">
                    Languages
                  </p>

                </div>

                <div className="rounded-xl bg-slate-800 p-4 text-center">

                  <p className="text-2xl font-bold text-violet-400">
                    Live
                  </p>

                  <p className="text-xs text-slate-400 mt-2">
                    Broadcast
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>
            {/* ================= FEATURES ================= */}

      <section
        id="features"
        className="py-24 border-t border-slate-800 bg-slate-900/40"
      >
        <div className="max-w-7xl mx-auto px-8">

          <div className="text-center mb-16">

            <span className="text-blue-400 font-semibold uppercase tracking-widest">
              Features
            </span>

            <h2 className="text-5xl font-black mt-4">
              Everything Needed For Modern
              <br />
              Public Communication
            </h2>

            <p className="text-slate-400 mt-6 max-w-2xl mx-auto text-lg">
              AI-driven communication built for governments, NGOs,
              institutions and emergency response teams.
            </p>

          </div>

          <div className="grid lg:grid-cols-3 gap-8">

            {[
              {
                icon: "🌍",
                title: "AI Translation",
                desc:
                  "Automatically translates every campaign into multiple regional languages in seconds.",
              },
              {
                icon: "📡",
                title: "Multi Channel Broadcast",
                desc:
                  "Send alerts through SMS, Email, WhatsApp and the MassComm portal.",
              },
              {
                icon: "📊",
                title: "Live Analytics",
                desc:
                  "Track deliveries, engagement and campaign performance in real time.",
              },
              {
                icon: "🛡️",
                title: "Verified Organizations",
                desc:
                  "Only trusted organizations can publish announcements.",
              },
              {
                icon: "⚡",
                title: "Instant Alerts",
                desc:
                  "Critical emergency alerts are delivered immediately to citizens.",
              },
              {
                icon: "🤖",
                title: "AI Powered",
                desc:
                  "Smart categorization, language detection and automated distribution.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-slate-800 bg-slate-900 hover:border-blue-500 transition duration-300 hover:-translate-y-2 p-8"
              >
                <div className="text-5xl mb-6">
                  {item.icon}
                </div>

                <h3 className="text-2xl font-bold mb-4">
                  {item.title}
                </h3>

                <p className="text-slate-400 leading-8">
                  {item.desc}
                </p>
              </div>
            ))}

          </div>

        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}

      <section className="py-24">

        <div className="max-w-7xl mx-auto px-8">

          <div className="text-center mb-16">

            <span className="text-violet-400 uppercase tracking-widest font-semibold">
              Workflow
            </span>

            <h2 className="text-5xl font-black mt-4">
              How MassComm AI Works
            </h2>

          </div>

          <div className="grid lg:grid-cols-4 gap-8">

            {[
              ["1", "Create Campaign"],
              ["2", "AI Translation"],
              ["3", "Broadcast"],
              ["4", "Monitor Analytics"],
            ].map(([num, title]) => (
              <div
                key={num}
                className="rounded-3xl bg-slate-900 border border-slate-800 p-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                  {num}
                </div>

                <h3 className="text-xl font-bold">
                  {title}
                </h3>
              </div>
            ))}

          </div>

        </div>

      </section>

      {/* ================= CTA ================= */}

      <section className="pb-24">

        <div className="max-w-6xl mx-auto px-8">

          <div className="rounded-[40px] bg-gradient-to-r from-blue-600 to-violet-700 p-14 text-center">

            <h2 className="text-5xl font-black">
              Ready to Reach Every Citizen?
            </h2>

            <p className="mt-6 text-blue-100 text-lg max-w-3xl mx-auto">
              Deliver multilingual public announcements,
              emergency alerts and awareness campaigns using AI.
            </p>

            <div className="flex flex-wrap justify-center gap-6 mt-10">

              <Link
                to="/register"
                className="px-8 py-4 rounded-2xl bg-white text-slate-900 font-bold hover:scale-105 transition"
              >
                Get Started
              </Link>

              <Link
                to="/login"
                className="px-8 py-4 rounded-2xl border border-white/40 hover:bg-white/10 transition"
              >
                Sign In
              </Link>

            </div>

          </div>

        </div>

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="border-t border-slate-800">

        <div className="max-w-7xl mx-auto px-8 py-10 flex flex-col lg:flex-row justify-between items-center gap-6">

          <div>

            <h2 className="text-3xl font-black">
              MassComm
              <span className="text-blue-500">AI</span>
            </h2>

            <p className="text-slate-500 mt-2">
              AI Powered Multilingual Public Communication Platform
            </p>

          </div>

          <div className="flex gap-8 text-slate-400">

            <a href="#features" className="hover:text-white transition">
              Features
            </a>

            <Link to="/login" className="hover:text-white transition">
              Login
            </Link>

            <Link to="/register" className="hover:text-white transition">
              Register
            </Link>

          </div>

        </div>

      </footer>

    </div>
  );
}