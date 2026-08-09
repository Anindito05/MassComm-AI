// frontend/src/pages/WorkspaceGateway.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "firebase/auth";

export default function WorkspaceGateway() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    organization: "",
  });
  const [message, setMessage] = useState({ text: "", isError: false });
  const { login, register } = useAuth();

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage({ text: "", isError: false });

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        const extraData = {
          requested_role: "campaign_manager",
          organization: formData.organization,
        };

        const credential = await register(
          formData.email,
          formData.password,
          formData.fullName,
          extraData,
        );

        await updateProfile(credential.user, {
          displayName: formData.fullName,
        });

        setMessage({
          text: "Registration synchronized! Waiting for structural approval.",
          isError: false,
        });
      }
    } catch (err) {
      setMessage({
        text: err.message || "Operation failed",
        isError: true,
      });
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020617] text-white">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute left-0 top-0 h-[450px] w-[450px] rounded-full bg-cyan-500/20 blur-[140px]" />
        <div className="absolute right-0 bottom-0 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[160px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_45%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:42px_42px]" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-[0_0_80px_rgba(59,130,246,0.15)] backdrop-blur-2xl">
          <div className="grid lg:grid-cols-2">
            {/* Left Side */}
            <div className="hidden lg:flex flex-col justify-between border-r border-white/10 p-12">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  ● AI Powered Platform
                </div>

                <h1 className="mt-8 text-5xl font-black leading-tight">
                  MassComm
                  <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    {" "}
                    AI
                  </span>
                </h1>

                <p className="mt-6 max-w-md text-slate-300 leading-8">
                  Secure campaign management platform for intelligent public
                  awareness, multilingual communication, analytics and
                  organizational collaboration.
                </p>

                <div className="mt-10 space-y-5">
                  {[
                    "AI Campaign Intelligence",
                    "Enterprise Authentication",
                    "Real-time Operations Dashboard",
                    "Secure Government-grade Workflow",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300">
                        ✓
                      </div>
                      <span className="text-slate-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                  Platform Status
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-3xl font-bold">Online</h3>
                    <p className="text-slate-400">
                      All AI services operational
                    </p>
                  </div>

                  <div className="h-4 w-4 rounded-full bg-emerald-400 shadow-[0_0_20px_#4ade80]" />
                </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center justify-center p-8 lg:p-12">
              <div className="w-full max-w-md">
                <div className="mb-8 text-center">
                  <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-500 to-blue-600 text-3xl shadow-xl shadow-cyan-500/30">
                    AI
                  </div>

                  <h2 className="text-3xl font-bold">
                    {isLogin ? "Welcome Back" : "Create Workspace Access"}
                  </h2>

                  <p className="mt-2 text-slate-400">
                    {isLogin
                      ? "Sign in to access your secure AI workspace."
                      : "Submit your authorization request to join the platform."}
                  </p>
                </div>

                {message.text && (
                  <div
                    className={`mb-6 rounded-2xl border px-5 py-4 text-sm ${
                      message.isError
                        ? "border-red-500/30 bg-red-500/10 text-red-300"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                <form onSubmit={handleAuth} className="space-y-5">
                  {!isLogin && (
                    <>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Full Name
                        </label>

                        <input
                          type="text"
                          required
                          placeholder="Officer Name"
                          value={formData.fullName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              fullName: e.target.value,
                            })
                          }
                          className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition-all focus:border-cyan-400 focus:bg-white/10"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-300">
                          Organization / Department
                        </label>

                        <input
                          type="text"
                          required
                          placeholder="Disaster Management Bureau"
                          value={formData.organization}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              organization: e.target.value,
                            })
                          }
                          className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition-all focus:border-cyan-400 focus:bg-white/10"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Work Email
                    </label>

                    <input
                      type="email"
                      required
                      placeholder="officer@agency.gov"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          email: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition-all focus:border-cyan-400 focus:bg-white/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Security Token / Password
                    </label>

                    <input
                      type="password"
                      required
                      placeholder="••••••••••"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          password: e.target.value,
                        })
                      }
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition-all focus:border-cyan-400 focus:bg-white/10"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group relative mt-2 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_35px_rgba(34,211,238,0.45)]"
                  >
                    <span className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-[100%]" />

                    <span className="relative">
                      {isLogin
                        ? "Access AI Workspace"
                        : "Request Authorization"}
                    </span>
                  </button>
                </form>

                <div className="mt-8 text-center text-sm text-slate-400">
                  {isLogin
                    ? "Need workspace access?"
                    : "Already have credentials?"}

                  <button
                    onClick={() => setIsLogin(!isLogin)}
                    className="ml-2 font-semibold text-cyan-400 transition hover:text-cyan-300"
                  >
                    {isLogin ? "Request Access" : "Sign In Instead"}
                  </button>
                </div>

                <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500">
                  <span>256-bit Encryption</span>
                  <span>•</span>
                  <span>Firebase Auth</span>
                  <span>•</span>
                  <span>AI Secure</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
