import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function ManagerDashboard() {
  const { currentUser, logout } = useAuth();

  const [templates, setTemplates] = useState([]);
  const [filters, setFilters] = useState({ states: [], cities: [] });

  const [selectedTemplate, setSelectedTemplate] = useState("custom");
  const [campaignData, setCampaignData] = useState({
    title: "",
    content: "",
    target_state: "all",
    target_city: "all",
    channels: ["in_app"], // Default mandatory channel
  });

  const [aiForm, setAiForm] = useState({
    location: "",
    event: "",
    severity: "Moderate",
    details: "",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await currentUser.getIdToken();
        const headers = { headers: { Authorization: `Bearer ${token}` } };

        const [tplRes, filterRes] = await Promise.all([
          axios.get("http://127.0.0.1:8000/templates/", headers),
          axios.get("http://127.0.0.1:8000/campaigns/filters", headers),
        ]);

        setTemplates(tplRes.data);
        setFilters(filterRes.data);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      }
    };
    if (currentUser) fetchData();
  }, [currentUser]);

  const handleChannelToggle = (channel) => {
    if (channel === "in_app") return; // In-app is mandatory

    setCampaignData((prev) => {
      const exists = prev.channels.includes(channel);
      const updatedChannels = exists
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel];

      return { ...prev, channels: updatedChannels };
    });
  };

  const handleGenerateAI = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setStatusMsg({ text: "", type: "" });

    try {
      const token = await currentUser.getIdToken();
      const response = await axios.post(
        "http://127.0.0.1:8000/ai/generate",
        aiForm,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const generatedData = response.data.data;

      setCampaignData((prev) => ({
        ...prev,
        title: generatedData.title,
        content: generatedData,
      }));
      setSelectedTemplate("custom");

      setStatusMsg({
        text: "AI Content Generated and Translated into 12 Languages!",
        type: "success",
      });
    } catch (err) {
      setStatusMsg({
        text: err.response?.data?.detail || "AI Generation failed.",
        type: "error",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendCampaign = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setStatusMsg({ text: "", type: "" });

    try {
      const token = await currentUser.getIdToken();
      const payload = {
        ...campaignData,
        template_id:
          selectedTemplate === "custom" ? null : parseInt(selectedTemplate),
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/campaigns/dispatch",
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setStatusMsg({ text: response.data.message, type: "success" });
      setCampaignData({
        title: "",
        content: "",
        target_state: "all",
        target_city: "all",
        channels: ["in_app"],
      });
      setSelectedTemplate("custom");
    } catch (err) {
      setStatusMsg({
        text: err.response?.data?.detail || "Failed to dispatch campaign.",
        type: "error",
      });
    } finally {
      setIsSending(false);
      setTimeout(() => setStatusMsg({ text: "", type: "" }), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <nav className="bg-blue-900 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-black tracking-tight">MassComm AI</h1>
          <span className="bg-blue-800 px-3 py-1 rounded text-xs font-semibold uppercase">
            Manager Console
          </span>
        </div>
        <button
          onClick={logout}
          className="border border-blue-400 hover:bg-blue-800 text-white font-bold px-4 py-2 rounded text-sm transition-all"
        >
          Sign Out
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-3xl font-extrabold text-slate-900 mb-6">
          Broadcast Studio
        </h2>

        {statusMsg.text && (
          <div
            className={`p-4 mb-6 rounded-lg font-bold ${statusMsg.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
          >
            {statusMsg.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT: AI Copilot Section */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-black text-purple-700 mb-4 flex items-center">
              <span className="mr-2">✨</span> AI Content Copilot
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Describe the emergency. The AI will generate a compliant alert and
              translate it into 12 Indian languages.
            </p>

            <form onSubmit={handleGenerateAI} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={aiForm.location}
                    onChange={(e) =>
                      setAiForm({ ...aiForm, location: e.target.value })
                    }
                    className="w-full p-2.5 border rounded outline-none text-sm"
                    placeholder="e.g., Howrah"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Event
                  </label>
                  <input
                    type="text"
                    required
                    value={aiForm.event}
                    onChange={(e) =>
                      setAiForm({ ...aiForm, event: e.target.value })
                    }
                    className="w-full p-2.5 border rounded outline-none text-sm"
                    placeholder="e.g., Flood"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Severity
                </label>
                <select
                  value={aiForm.severity}
                  onChange={(e) =>
                    setAiForm({ ...aiForm, severity: e.target.value })
                  }
                  className="w-full p-2.5 border rounded outline-none text-sm bg-white"
                >
                  <option value="Low">Low (Advisory)</option>
                  <option value="Moderate">Moderate (Warning)</option>
                  <option value="High">High (Critical/Evacuation)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Additional Details
                </label>
                <textarea
                  required
                  value={aiForm.details}
                  onChange={(e) =>
                    setAiForm({ ...aiForm, details: e.target.value })
                  }
                  className="w-full p-3 border rounded outline-none h-24 text-sm"
                  placeholder="e.g., River water entering ground floor homes."
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition-all disabled:opacity-70 flex justify-center items-center"
              >
                {isGenerating
                  ? "🧠 AI is Thinking & Translating..."
                  : "Generate Multilingual Alert"}
              </button>
            </form>
          </div>

          {/* RIGHT: Campaign Dispatch Section */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-black text-blue-900 mb-4">
              Manual Override & Dispatch
            </h3>

            <form onSubmit={handleSendCampaign} className="space-y-6">
              {/* TARGET CHANNELS SELECTOR */}
              <div className="bg-slate-100 p-4 rounded-lg border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">
                  Target Broadcast Channels
                </label>
                <div className="flex items-center space-x-6 text-sm font-semibold">
                  <label className="flex items-center space-x-2 cursor-not-allowed opacity-80">
                    <input
                      type="checkbox"
                      checked
                      disabled
                      className="rounded text-blue-600"
                    />
                    <span>Web App (Mandatory)</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={campaignData.channels.includes("sms")}
                      onChange={() => handleChannelToggle("sms")}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>SMS (Twilio)</span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={campaignData.channels.includes("email")}
                      onChange={() => handleChannelToggle("email")}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>Email (Node.js Service)</span>
                  </label>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target State
                  </label>
                  <select
                    value={campaignData.target_state}
                    onChange={(e) =>
                      setCampaignData({
                        ...campaignData,
                        target_state: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded text-sm bg-white"
                  >
                    <option value="all">All States</option>
                    {filters.states.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target City
                  </label>
                  <select
                    value={campaignData.target_city}
                    onChange={(e) =>
                      setCampaignData({
                        ...campaignData,
                        target_city: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded text-sm bg-white"
                  >
                    <option value="all">All Cities</option>
                    {filters.cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={campaignData.title}
                  onChange={(e) =>
                    setCampaignData({ ...campaignData, title: e.target.value })
                  }
                  className="w-full p-3 border rounded outline-none text-sm font-semibold text-blue-900 bg-blue-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Message Payload (AI JSON or Plain Text)
                </label>
                <textarea
                  required
                  readOnly={typeof campaignData.content === "object"}
                  value={
                    typeof campaignData.content === "object"
                      ? JSON.stringify(campaignData.content, null, 2)
                      : campaignData.content
                  }
                  onChange={(e) =>
                    setCampaignData({
                      ...campaignData,
                      content: e.target.value,
                    })
                  }
                  className={`w-full p-3 border rounded outline-none h-48 font-mono text-[11px] ${typeof campaignData.content === "object" ? "bg-slate-100 text-slate-500" : ""}`}
                />
              </div>

              <button
                type="submit"
                disabled={isSending || !campaignData.title}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg transition-all disabled:opacity-50 text-lg"
              >
                {isSending
                  ? "Dispatching Broadcast..."
                  : "Dispatch Broadcast Now 🚀"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
