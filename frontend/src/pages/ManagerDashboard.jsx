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
  });

  const [isSending, setIsSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", type: "" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await currentUser.getIdToken();
        const headers = { headers: { Authorization: `Bearer ${token}` } };

        // Fetch Templates and Demographic Filters simultaneously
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

  const handleTemplateChange = (e) => {
    const tplId = e.target.value;
    setSelectedTemplate(tplId);

    if (tplId === "custom") {
      setCampaignData({ ...campaignData, title: "", content: "" });
    } else {
      const tpl = templates.find((t) => t.id === parseInt(tplId));
      if (tpl) {
        setCampaignData({
          ...campaignData,
          title: `[Official] ${tpl.template_name}`,
          content: tpl.base_content_english,
        });
      }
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
        template_id: selectedTemplate,
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/campaigns/dispatch",
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      // TRIGGER UPDATE: Clear form immediately on success
      setStatusMsg({ text: response.data.message, type: "success" });
      setCampaignData({
        title: "",
        content: "",
        target_state: "all",
        target_city: "all",
      });
      setSelectedTemplate("custom");
    } catch (err) {
      setStatusMsg({
        text: err.response?.data?.detail || "Failed to dispatch campaign.",
        type: "error",
      });
    } finally {
      setIsSending(false);
      // Clear success message after 5 seconds
      setTimeout(() => setStatusMsg({ text: "", type: "" }), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <nav className="bg-blue-900 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-black tracking-tight">MassComm AI</h1>
          <span className="bg-blue-800 px-3 py-1 rounded text-xs font-semibold tracking-wider uppercase">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8">
              <form onSubmit={handleSendCampaign} className="space-y-6">
                {/* 1. Target Audience Segmentation */}
                <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
                  <h3 className="text-sm font-black text-blue-900 mb-3 uppercase tracking-wide">
                    1. Target Audience Filters
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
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
                        className="w-full p-2.5 border rounded outline-none text-sm"
                      >
                        <option value="all">All Available States</option>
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
                        className="w-full p-2.5 border rounded outline-none text-sm"
                      >
                        <option value="all">All Available Cities</option>
                        {filters.cities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Message Composition */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    2. Communication Framework
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={handleTemplateChange}
                    className="w-full p-3 border rounded-lg outline-none bg-white mb-4"
                  >
                    <option value="custom">Blank Form (Custom Message)</option>
                    <optgroup label="Admin Curated Templates">
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.template_name}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Campaign Title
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
                    className="w-full p-3 border rounded-lg outline-none mb-4"
                  />

                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Message Payload
                  </label>
                  <textarea
                    required
                    value={campaignData.content}
                    onChange={(e) =>
                      setCampaignData({
                        ...campaignData,
                        content: e.target.value,
                      })
                    }
                    className="w-full p-4 border rounded-lg outline-none h-40 font-mono text-sm"
                  />
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={isSending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg shadow-lg transition-all disabled:opacity-70 text-lg"
                >
                  {isSending
                    ? "Filtering Audience & Dispatching..."
                    : "Dispatch Broadcast"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
