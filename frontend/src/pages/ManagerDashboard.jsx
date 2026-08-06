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
    content: "", // This will hold the AI dictionary or plain text
    target_state: "all",
    target_city: "all",
  });

  // --- NEW AI STATE ---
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

  const handleTemplateChange = (e) => {
    const tplId = e.target.value;
    setSelectedTemplate(tplId);

    if (tplId === "custom") {
      setCampaignData({ ...campaignData, title: "", content: "" });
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

  // --- NEW AI GENERATION FUNCTION ---
  const handleGenerateAI = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setStatusMsg({ text: "", type: "" });

    try {
      const token = await currentUser.getIdToken();
      const response = await axios.post(
        "http://127.0.0.1:8000/ai/generate",
        aiForm,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const generatedData = response.data.data;

      // Automatically fill the campaign form with the AI's data!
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
      console.error(err);
      setStatusMsg({
        text:
          err.response?.data?.detail || "AI Generation failed. Check API Key.",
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

      // FIX 1: Convert "custom" to null so FastAPI's strict integer validation passes!
      const payload = {
        ...campaignData,
        template_id:
          selectedTemplate === "custom" ? null : parseInt(selectedTemplate),
      };

      const response = await axios.post(
        "http://127.0.0.1:8000/campaigns/dispatch",
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setStatusMsg({ text: response.data.message, type: "success" });
      setCampaignData({
        title: "",
        content: "",
        target_state: "all",
        target_city: "all",
      });
      setSelectedTemplate("custom");
    } catch (err) {
      let errorMessage = "Failed to dispatch campaign.";

      if (err.response?.data?.detail) {
        if (Array.isArray(err.response.data.detail)) {
          errorMessage = `Validation Error: ${err.response.data.detail[0].loc[1]} - ${err.response.data.detail[0].msg}`;
        } else if (typeof err.response.data.detail === "string") {
          errorMessage = err.response.data.detail;
        }
      }

      setStatusMsg({ text: errorMessage, type: "error" });
    } finally {
  setIsSending(false);
  setTimeout(() => setStatusMsg({ text: "", type: "" }), 5000);
}
};

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      
      

  {/* Background */}

  <div className="fixed inset-0 -z-10">

    <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[160px]" />

    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[170px]" />

  </div>

  <div className="flex">

    {/* Sidebar */}

    <aside className="w-72 min-h-screen bg-slate-900/70 border-r border-slate-800 backdrop-blur-xl p-8 flex flex-col">

      <h1 className="text-3xl font-black">

        MassComm

        <span className="text-blue-500">
          AI
        </span>

      </h1>

      <p className="text-slate-500 mt-2">
        Campaign Manager
      </p>

      <div className="mt-12 space-y-4">

        <button className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 py-4 font-bold text-left px-5">
          🚀 Broadcast Studio
        </button>

        <button className="w-full rounded-2xl bg-slate-800 py-4 text-left px-5 hover:bg-slate-700 transition duration-300">
          🤖 AI Copilot
        </button>

        <button className="w-full rounded-2xl bg-slate-800 py-4 text-left px-5 hover:bg-slate-700 transition duration-300">
          📊 Campaign History
        </button>

      </div>

      <div className="mt-auto pt-10">

        <button
          onClick={logout}
          className="w-full rounded-2xl bg-red-600 py-4 font-bold hover:bg-red-700 transition duration-300"
        >
          Sign Out
        </button>

      </div>

    </aside>

    {/* Main */}

    <main className="flex-1 p-10">

      <div className="flex justify-between items-center">

        <div>

          <h1 className="text-5xl font-black">

            Broadcast Studio

          </h1>

          <p className="text-slate-400 mt-3">

            Welcome back,

            <span className="text-blue-400 ml-2 font-semibold">

              {currentUser?.displayName || "Campaign Manager"}

            </span>

          </p>

        </div>

      </div>

      {statusMsg.text && (

        <div
          className={`mt-8 rounded-2xl p-5 font-semibold ${
            statusMsg.type === "success"
              ? "bg-green-600/20 border border-green-500 text-green-300"
              : "bg-red-600/20 border border-red-500 text-red-300"
          }`}
        >
          {statusMsg.text}
        </div>

      )}

      {/* Dashboard Stats */}

      <div className="grid lg:grid-cols-4 gap-6 mt-10">

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            Templates
          </p>

          <h2 className="text-5xl font-black text-blue-400 mt-3">
            {templates.length}
          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            States
          </p>

          <h2 className="text-5xl font-black text-violet-400 mt-3">
            {filters.states.length}
          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            Cities
          </p>

          <h2 className="text-5xl font-black text-green-400 mt-3">
            {filters.cities.length}
          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            AI Status
          </p>

          <h2 className="text-3xl font-black text-emerald-400 mt-4">
            READY
          </h2>

        </div>

      </div>

      <div className="grid xl:grid-cols-2 gap-8 mt-10">
          {/* ================= AI COPILOT ================= */}

<div className="rounded-3xl bg-slate-900 border border-slate-800 p-8">

  <div className="flex items-center justify-between mb-8">

    <div>

      <h2 className="text-3xl font-black">

        AI Copilot

      </h2>

      <p className="text-slate-400 mt-2">

        Generate multilingual emergency broadcasts.

      </p>

    </div>

    <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 flex items-center justify-center text-2xl">

      🤖

    </div>

  </div>

  <form onSubmit={handleGenerateAI} className="space-y-6">

    <div className="grid md:grid-cols-2 gap-5">

      <div>

        <label className="block text-sm text-slate-300 mb-2">
          Location
        </label>

        <input
          type="text"
          required
          value={aiForm.location}
          onChange={(e)=>
            setAiForm({...aiForm,location:e.target.value})
          }
          placeholder="Bangalore"
          className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4 outline-none focus:border-blue-500"
        />

      </div>

      <div>

        <label className="block text-sm text-slate-300 mb-2">
          Event
        </label>

        <input
          type="text"
          required
          value={aiForm.event}
          onChange={(e)=>
            setAiForm({...aiForm,event:e.target.value})
          }
          placeholder="Flood"
          className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4 outline-none focus:border-blue-500"
        />

      </div>

    </div>

    <div>

      <label className="block text-sm text-slate-300 mb-2">

        Severity

      </label>

      <select
        value={aiForm.severity}
        onChange={(e)=>
          setAiForm({...aiForm,severity:e.target.value})
        }
        className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4"
      >
        <option value="Low">Low</option>
        <option value="Moderate">Moderate</option>
        <option value="High">High</option>
      </select>

    </div>

    <div>

      <label className="block text-sm text-slate-300 mb-2">

        Emergency Details

      </label>

      <textarea
        required
        value={aiForm.details}
        onChange={(e)=>
          setAiForm({...aiForm,details:e.target.value})
        }
        className="w-full h-40 rounded-2xl bg-slate-950 border border-slate-700 p-4 outline-none focus:border-blue-500"
        placeholder="Describe the emergency..."
      />

    </div>

    <button
      type="submit"
      disabled={isGenerating}
      className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 py-4 text-lg font-bold hover:scale-[1.02] transition duration-300 disabled:opacity-60"
    >

      {isGenerating
        ? "Generating..."
        : "Generate AI Broadcast"}

    </button>

  </form>

</div>

          {/* ================= BROADCAST CONSOLE ================= */}

<div className="rounded-3xl bg-slate-900 border border-slate-800 p-8">

  <div className="flex items-center justify-between mb-8">

    <div>

      <h2 className="text-3xl font-black">
        Broadcast Console
      </h2>

      <p className="text-slate-400 mt-2">
        Review, customize and dispatch campaigns.
      </p>

    </div>

    <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 flex items-center justify-center text-2xl">

      📡

    </div>

  </div>

  <form onSubmit={handleSendCampaign} className="space-y-7">

    {/* Target Area */}

    <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5">

      <h3 className="font-bold text-lg mb-5">
        Target Audience
      </h3>

      <div className="grid md:grid-cols-2 gap-5">

        <div>

          <label className="block text-sm text-slate-300 mb-2">
            State
          </label>

          <select
            value={campaignData.target_state}
            onChange={(e)=>
              setCampaignData({
                ...campaignData,
                target_state:e.target.value,
              })
            }
            className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-4"
          >

            <option value="all">All States</option>

            {filters.states.map((s)=>(

              <option key={s} value={s}>

                {s}

              </option>

            ))}

          </select>

        </div>

        <div>

          <label className="block text-sm text-slate-300 mb-2">
            City
          </label>

          <select
            value={campaignData.target_city}
            onChange={(e)=>
              setCampaignData({
                ...campaignData,
                target_city:e.target.value,
              })
            }
            className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-4"
          >

            <option value="all">
              All Cities
            </option>

            {filters.cities.map((c)=>(

              <option key={c} value={c}>

                {c}

              </option>

            ))}

          </select>

        </div>

      </div>

    </div>

    {/* Campaign Title */}

    <div>

      <label className="block text-sm text-slate-300 mb-2">
        Campaign Title
      </label>

      <input
        type="text"
        required
        value={campaignData.title}
        onChange={(e)=>
          setCampaignData({
            ...campaignData,
            title:e.target.value,
          })
        }
        className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4 text-white outline-none focus:border-blue-500"
      />

    </div>

    {/* Payload */}

    <div>

      <label className="block text-sm text-slate-300 mb-2">
        Broadcast Payload
      </label>

      <textarea
        required
        readOnly={typeof campaignData.content==="object"}
        value={
          typeof campaignData.content==="object"
            ? JSON.stringify(campaignData.content,null,2)
            : campaignData.content
        }
        onChange={(e)=>
          setCampaignData({
            ...campaignData,
            content:e.target.value,
          })
        }
        className={`w-full h-72 rounded-2xl border p-5 font-mono text-sm whitespace-pre-wrap break-words outline-none ${
          typeof campaignData.content==="object"
            ? "bg-slate-950 border-slate-700 text-slate-500"
            : "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
        }`}
      />

    </div>

    {/* Dispatch */}

    <button
      type="submit"
      disabled={isSending || !campaignData.title}
      className="w-full rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-violet-600 py-5 text-xl font-black hover:scale-[1.02] transition duration-300 disabled:opacity-50"
    >

      {isSending
        ? "Dispatching..."
        : "🚀 Dispatch Broadcast"}

    </button>

  </form>

</div>
        </div>
      </main>
    </div>
    </div>
  );
}
