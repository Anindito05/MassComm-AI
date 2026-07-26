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
    city: "", // NEW: Required by backend for managers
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
          city: formData.city, // NEW: Passing to backend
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
          text: "Registration synchronized! Waiting for Admin clearance.",
          isError: false,
        });
      }
    } catch (err) {
      setMessage({ text: err.message || "Operation failed", isError: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-6 text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
        <h2 className="text-2xl font-black text-center mb-2 tracking-tight text-blue-500">
          MassComm AI Workspace
        </h2>
        <p className="text-center text-sm text-slate-400 mb-6">
          Internal Operations & Campaign Administration Platform
        </p>

        {message.text && (
          <div
            className={`p-4 mb-4 rounded-lg text-sm border ${message.isError ? "bg-red-950/50 border-red-800 text-red-400" : "bg-emerald-950/50 border-emerald-800 text-emerald-400"}`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 outline-none focus:border-blue-500 text-slate-100"
                  placeholder="Officer Name"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Organization
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 outline-none focus:border-blue-500 text-slate-100"
                    placeholder="e.g. FEMA"
                    value={formData.organization}
                    onChange={(e) =>
                      setFormData({ ...formData, organization: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Operating City
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 outline-none focus:border-blue-500 text-slate-100"
                    placeholder="e.g. Kolkata"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                  />
                </div>
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Work Email
            </label>
            <input
              type="email"
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 outline-none focus:border-blue-500 text-slate-100"
              placeholder="officer@agency.gov"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Security Token / Password
            </label>
            <input
              type="password"
              required
              minLength="6"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 outline-none focus:border-blue-500 text-slate-100"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-all mt-4"
          >
            {isLogin ? "Access Workspace" : "Request Authorization"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          {isLogin ? "New personnel?" : "Already registered?"}{" "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            type="button"
            className="text-blue-400 font-bold hover:underline"
          >
            {isLogin ? "Request Access Credentials" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}
