import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function ManagerDashboard() {
  const { currentUser, logout } = useAuth();

  // Active Tab State: 'studio' | 'copilot' | 'history'
  const [activeTab, setActiveTab] = useState("studio");

  // Backend Data States
  const [templates, setTemplates] = useState([]);
  const [filters, setFilters] = useState({ states: [], cities: [] });
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [expandedCampaignId, setExpandedCampaignId] = useState(null);

  // Broadcast & Form States
  const [selectedTemplate, setSelectedTemplate] = useState("custom");
  const [campaignData, setCampaignData] = useState({
    title: "",
    content: "", // Can be string or JSON object from AI
    target_state: "all",
    target_city: "all",
    channels: ["in_app"], // Default mandatory channel
  });

  // AI Generator Form
  const [aiForm, setAiForm] = useState({
    location: "",
    event: "",
    severity: "Moderate",
    details: "",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", type: "" });

  // 1. Fetch Templates and Location Filters on Load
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
        console.error("Failed to load initial data:", error);
      }
    };
    if (currentUser) fetchData();
  }, [currentUser]);

  // 2. Fetch Campaign History when History Tab is active
  const fetchCampaignHistory = async () => {
    setHistoryLoading(true);
    try {
      const token = await currentUser.getIdToken();
      const response = await axios.get(
        "http://127.0.0.1:8000/campaigns/my-campaigns",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setHistory(response.data);
    } catch (error) {
      console.error("Failed to fetch campaign history:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "history" && currentUser) {
      fetchCampaignHistory();
    }
  }, [activeTab, currentUser]);

  // Handle Template Selection
  const handleTemplateChange = (e) => {
    const tplId = e.target.value;
    setSelectedTemplate(tplId);

    if (tplId === "custom") {
      setCampaignData((prev) => ({ ...prev, title: "", content: "" }));
    } else {
      const tpl = templates.find((t) => t.id === parseInt(tplId));
      if (tpl) {
        setCampaignData((prev) => ({
          ...prev,
          title: `[Official] ${tpl.template_name}`,
          content: tpl.base_content_english,
        }));
      }
    }
  };

  // Toggle Delivery Channels
  const handleChannelToggle = (channel) => {
    if (channel === "in_app") return; // Web in-app is mandatory in backend
    setCampaignData((prev) => {
      const exists = prev.channels.includes(channel);
      const updated = exists
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel];
      return { ...prev, channels: updated };
    });
  };

  // 3. AI Generation & Multi-lingual refinement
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

      const aiResult = response.data.data; // Structure: { title, translations: {...} }

      setCampaignData((prev) => ({
        ...prev,
        title: aiResult.title || `ALERT: ${aiForm.event} in ${aiForm.location}`,
        content: aiResult,
      }));
      setSelectedTemplate("custom");

      setStatusMsg({
        text: "AI alert generated and multi-translated successfully!",
        type: "success",
      });
    } catch (err) {
      console.error(err);
      setStatusMsg({
        text:
          err.response?.data?.detail ||
          "AI Generation failed. Check backend configuration.",
        type: "error",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Refine specific language content inside AI Payload
  const handleRefineTranslation = (langKey, newValue) => {
    if (typeof campaignData.content !== "object") return;

    setCampaignData((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        translations: {
          ...prev.content.translations,
          [langKey]: newValue,
        },
      },
    }));
  };

  // 4. Dispatch Campaign Broadcast
  const handleSendCampaign = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setStatusMsg({ text: "", type: "" });

    try {
      const token = await currentUser.getIdToken();

      const payload = {
        title: campaignData.title,
        content: campaignData.content,
        target_state:
          campaignData.target_state === "all"
            ? null
            : campaignData.target_state,
        target_city:
          campaignData.target_city === "all" ? null : campaignData.target_city,
        template_id:
          selectedTemplate === "custom" ? null : parseInt(selectedTemplate),
        channels: campaignData.channels,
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
      let errorMessage = "Failed to dispatch campaign.";
      if (err.response?.data?.detail) {
        errorMessage =
          typeof err.response.data.detail === "string"
            ? err.response.data.detail
            : "Validation Error on Dispatch";
      }
      setStatusMsg({ text: errorMessage, type: "error" });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Background glow effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[160px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[170px]" />
      </div>

      <div className="flex flex-col md:flex-row min-h-screen">
        {/* Sidebar */}
        <aside className="w-full md:w-72 bg-slate-900/70 border-b md:border-b-0 md:border-r border-slate-800 backdrop-blur-xl p-6 flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-black">
              MassComm<span className="text-blue-500">AI</span>
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              Campaign Manager Panel
            </p>

            {/* Navigation Tabs */}
            <nav className="mt-8 space-y-3">
              <button
                onClick={() => setActiveTab("studio")}
                className={`w-full rounded-2xl py-3.5 px-5 font-bold text-left transition ${
                  activeTab === "studio"
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                }`}
              >
                🚀 Broadcast Studio
              </button>

              <button
                onClick={() => setActiveTab("copilot")}
                className={`w-full rounded-2xl py-3.5 px-5 font-bold text-left transition ${
                  activeTab === "copilot"
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                }`}
              >
                🤖 AI Copilot
              </button>

              <button
                onClick={() => setActiveTab("history")}
                className={`w-full rounded-2xl py-3.5 px-5 font-bold text-left transition ${
                  activeTab === "history"
                    ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-700"
                }`}
              >
                📊 Campaign History
              </button>
            </nav>
          </div>

          <button
            onClick={logout}
            className="w-full mt-8 rounded-2xl bg-red-600/90 py-3.5 font-bold hover:bg-red-700 transition text-white"
          >
            Sign Out
          </button>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-6 md:p-10">
          <header className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl md:text-4xl font-black">
                {activeTab === "studio" && "Broadcast Console"}
                {activeTab === "copilot" && "AI Copilot Broadcast Refinement"}
                {activeTab === "history" && "Dispatched Campaign History"}
              </h1>
              <p className="text-slate-400 mt-1 text-sm">
                Manager:{" "}
                <span className="text-blue-400 font-semibold">
                  {currentUser?.email}
                </span>
              </p>
            </div>
          </header>

          {/* Status Message */}
          {statusMsg.text && (
            <div
              className={`mt-6 rounded-2xl p-4 font-semibold ${
                statusMsg.type === "success"
                  ? "bg-green-600/20 border border-green-500 text-green-300"
                  : "bg-red-600/20 border border-red-500 text-red-300"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* ================= TAB 1: BROADCAST STUDIO ================= */}
          {activeTab === "studio" && (
            <div className="grid xl:grid-cols-2 gap-8 mt-8">
              {/* Left Column: Generator Form */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 md:p-8">
                <h2 className="text-2xl font-black mb-4">1. Draft Content</h2>

                {/* Template Selector */}
                <div className="mb-6">
                  <label className="block text-xs text-slate-400 mb-2">
                    Preset Templates
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={handleTemplateChange}
                    className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-3.5 text-sm"
                  >
                    <option value="custom">Custom / AI Generated</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.template_name} ({t.category})
                      </option>
                    ))}
                  </select>
                </div>

                <form onSubmit={handleGenerateAI} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        required
                        value={aiForm.location}
                        onChange={(e) =>
                          setAiForm({ ...aiForm, location: e.target.value })
                        }
                        placeholder="e.g. Mumbai"
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Event
                      </label>
                      <input
                        type="text"
                        required
                        value={aiForm.event}
                        onChange={(e) =>
                          setAiForm({ ...aiForm, event: e.target.value })
                        }
                        placeholder="e.g. Heavy Rainfall"
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Severity
                    </label>
                    <select
                      value={aiForm.severity}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, severity: e.target.value })
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm"
                    >
                      <option value="Low">Low</option>
                      <option value="Moderate">Moderate</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Alert Details
                    </label>
                    <textarea
                      required
                      value={aiForm.details}
                      onChange={(e) =>
                        setAiForm({ ...aiForm, details: e.target.value })
                      }
                      className="w-full h-28 rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm outline-none focus:border-blue-500"
                      placeholder="Add event context..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-3.5 font-bold hover:opacity-90 transition disabled:opacity-50"
                  >
                    {isGenerating
                      ? "Generating Multilingual Translations..."
                      : "Generate AI Alert"}
                  </button>
                </form>
              </div>

              {/* Right Column: Dispatch Console */}
              <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 md:p-8">
                <h2 className="text-2xl font-black mb-4">
                  2. Configure & Dispatch
                </h2>

                <form onSubmit={handleSendCampaign} className="space-y-5">
                  {/* Delivery Channels */}
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">
                      Delivery Channels
                    </label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        disabled
                        className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs opacity-80 cursor-not-allowed"
                      >
                        ✓ In-App (Mandatory)
                      </button>

                      <button
                        type="button"
                        onClick={() => handleChannelToggle("sms")}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold transition ${
                          campaignData.channels.includes("sms")
                            ? "bg-green-600/20 border-green-500 text-green-300"
                            : "border-slate-700 bg-slate-950 text-slate-400"
                        }`}
                      >
                        {campaignData.channels.includes("sms")
                          ? "✓ SMS Active"
                          : "+ Add SMS"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleChannelToggle("email")}
                        className={`px-4 py-2 rounded-xl border text-xs font-bold transition ${
                          campaignData.channels.includes("email")
                            ? "bg-cyan-600/20 border-cyan-500 text-cyan-300"
                            : "border-slate-700 bg-slate-950 text-slate-400"
                        }`}
                      >
                        {campaignData.channels.includes("email")
                          ? "✓ Email Active"
                          : "+ Add Email"}
                      </button>
                    </div>
                  </div>

                  {/* Target Audience Filters */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        State Target
                      </label>
                      <select
                        value={campaignData.target_state}
                        onChange={(e) =>
                          setCampaignData({
                            ...campaignData,
                            target_state: e.target.value,
                          })
                        }
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm"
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
                      <label className="block text-xs text-slate-400 mb-1">
                        City Target
                      </label>
                      <select
                        value={campaignData.target_city}
                        onChange={(e) =>
                          setCampaignData({
                            ...campaignData,
                            target_city: e.target.value,
                          })
                        }
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm"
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

                  {/* Campaign Title */}
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Broadcast Title
                    </label>
                    <input
                      type="text"
                      required
                      value={campaignData.title}
                      onChange={(e) =>
                        setCampaignData({
                          ...campaignData,
                          title: e.target.value,
                        })
                      }
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm"
                    />
                  </div>

                  {/* Message Payload Editor */}
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      English Payload Preview
                    </label>
                    <textarea
                      required
                      value={
                        typeof campaignData.content === "object"
                          ? campaignData.content.translations?.en || ""
                          : campaignData.content
                      }
                      onChange={(e) => {
                        if (typeof campaignData.content === "object") {
                          handleRefineTranslation("en", e.target.value);
                        } else {
                          setCampaignData({
                            ...campaignData,
                            content: e.target.value,
                          });
                        }
                      }}
                      className="w-full h-32 rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm font-mono text-slate-200"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSending || !campaignData.title}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-violet-600 py-4 font-black hover:opacity-95 transition disabled:opacity-50"
                  >
                    {isSending ? "Dispatching..." : "🚀 Dispatch Campaign"}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ================= TAB 2: AI COPILOT ================= */}
          {activeTab === "copilot" && (
            <div className="mt-8 max-w-4xl mx-auto rounded-3xl bg-slate-900 border border-slate-800 p-8">
              <h2 className="text-2xl font-black mb-2">
                AI Copilot Refinement Center
              </h2>
              <p className="text-slate-400 text-sm mb-6">
                Review and manually edit the AI-generated translation strings
                before broadcasting.
              </p>

              {typeof campaignData.content === "object" &&
              campaignData.content.translations ? (
                <div className="space-y-4">
                  <h3 className="font-bold text-blue-400">
                    Generated Regional Translations
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(campaignData.content.translations).map(
                      ([langKey, text]) => (
                        <div
                          key={langKey}
                          className="rounded-2xl bg-slate-950 border border-slate-800 p-4"
                        >
                          <span className="text-xs font-bold text-violet-400 uppercase">
                            {langKey}
                          </span>
                          <textarea
                            value={text}
                            onChange={(e) =>
                              handleRefineTranslation(langKey, e.target.value)
                            }
                            className="w-full mt-2 h-20 bg-slate-900 border border-slate-700 rounded-xl p-2 text-xs text-white outline-none focus:border-blue-500"
                          />
                        </div>
                      ),
                    )}
                  </div>

                  <button
                    onClick={() => setActiveTab("studio")}
                    className="mt-6 w-full py-3 rounded-xl bg-blue-600 font-bold hover:bg-blue-500 transition"
                  >
                    Return to Broadcast Studio
                  </button>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  No AI content generated yet. Use the 🚀 Broadcast Studio to
                  create an AI draft first.
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: CAMPAIGN HISTORY ================= */}
          {activeTab === "history" && (
            <div className="mt-8 rounded-3xl bg-slate-900 border border-slate-800 p-6 md:p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black sm:text-xl sm:font-extrabold">
                  Dispatched Campaign History
                </h2>
                <button
                  onClick={fetchCampaignHistory}
                  className="m-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xm font-bold transition"
                >
                  🔄 Refresh
                </button>
              </div>

              {historyLoading ? (
                <div className="p-8 text-center text-slate-400">
                  Loading history...
                </div>
              ) : history.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                  No dispatched campaigns found.
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-slate-950 border border-slate-800 p-5"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">
                            Dispatched on:{" "}
                            {new Date(item.created_at).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full">
                            {item.delivered} Delivered
                          </span>
                          {item.failed > 0 && (
                            <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">
                              {item.failed} Failed
                            </span>
                          )}
                          <button
                            onClick={() =>
                              setExpandedCampaignId(
                                expandedCampaignId === item.id ? null : item.id,
                              )
                            }
                            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs"
                          >
                            {expandedCampaignId === item.id
                              ? "Hide Details"
                              : "View Payload"}
                          </button>
                        </div>
                      </div>

                      {/* Expandable Details */}
                      {expandedCampaignId === item.id && (
                        <div className="mt-4 pt-4 border-t border-slate-800 text-xs font-mono bg-slate-900/50 p-4 rounded-xl">
                          <p className="text-slate-400 mb-2">
                            Payload Content:
                          </p>
                          <pre className="whitespace-pre-wrap text-slate-300">
                            {typeof item.description === "object"
                              ? JSON.stringify(item.description, null, 2)
                              : item.description}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
