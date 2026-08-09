// frontend/src/pages/AdminDashboard.jsx

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

import CampaignStats from "../components/admin/CampaignStats";
import SearchFilters from "../components/admin/SearchFilters";
import CampaignTable from "../components/admin/CampaignTable";
import DispatchModal from "../components/admin/DispatchModal";
import LoadingSpinner from "../components/admin/LoadingSpinner";

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth();

  /* ==========================
        SIDEBAR TAB
  =========================== */
  const [activeTab, setActiveTab] = useState("users");

  /* ==========================
          USER DATA
  =========================== */
  const [systemUsers, setSystemUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);

  /* ==========================
        TEMPLATE DATA
  =========================== */
  const [templates, setTemplates] = useState([]);
  const [newTemplate, setNewTemplate] = useState({
    category: "announcement",
    template_name: "",
    base_content_english: "",
    suggested_channels: "sms,email",
  });

  /* ==========================
      CAMPAIGN ANALYTICS
  =========================== */
  const [campaigns, setCampaigns] = useState([]);
  const [campaignStats, setCampaignStats] = useState({
    total_campaigns: 0,
    total_dispatches: 0,
    delivered: 0,
    failed: 0,
    sms: 0,
    email: 0,
    in_app: 0,
  });

  const [dispatchRecords, setDispatchRecords] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);

  /* ==========================
        FILTERS
  =========================== */
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    organization: "",
  });

  /* ==========================
        COMMON HEADER
  =========================== */
  const getHeaders = async () => {
    const token = await currentUser.getIdToken();
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  /* ==========================
      LOAD USER/TEMPLATE DATA
  =========================== */
  const fetchSystemData = async () => {
    try {
      const headers = await getHeaders();

      const [usersRes, pendingRes, templatesRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/admin/users/all", headers),
        axios.get("http://127.0.0.1:8000/admin/users/pending", headers),
        axios.get("http://127.0.0.1:8000/templates/", headers),
      ]);

      setSystemUsers(usersRes.data);
      setPendingUsers(pendingRes.data);
      setTemplates(templatesRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================
      LOAD CAMPAIGN DASHBOARD
  =========================== */
  const fetchCampaignDashboard = async () => {
    try {
      setLoadingCampaigns(true);
      const headers = await getHeaders();

      const [campaignRes, statsRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/admin/campaigns", headers),
        axios.get("http://127.0.0.1:8000/admin/campaigns/stats", headers),
      ]);

      setCampaigns(campaignRes.data.campaigns);
      setCampaignStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCampaigns(false);
    }
  };

  /* ==========================
      DISPATCH MODAL
  =========================== */
  const openDispatchModal = async (campaign) => {
    try {
      const headers = await getHeaders();

      const res = await axios.get(
        `http://127.0.0.1:8000/admin/campaigns/${campaign.id}/dispatches`,
        headers,
      );

      setSelectedCampaign(campaign);
      setDispatchRecords(res.data.records);
      setDispatchModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const closeDispatchModal = () => {
    setDispatchModalOpen(false);
    setDispatchRecords([]);
    setSelectedCampaign(null);
  };

  /* ==========================
      USER APPROVAL
  =========================== */
  const handleProcessApproval = async (uid, role) => {
    try {
      const headers = await getHeaders();

      await axios.put(
        `http://127.0.0.1:8000/admin/users/${uid}/approve?role=${role}`,
        {},
        headers,
      );

      fetchSystemData();
    } catch (err) {
      alert("Approval failed.");
    }
  };

  /* ==========================
      DEAUTHORIZE
  =========================== */
  const handleActionDeauth = async (uid) => {
    try {
      const headers = await getHeaders();

      const res = await axios.put(
        `http://127.0.0.1:8000/admin/users/${uid}/deauthorize`,
        {},
        headers,
      );

      alert(res.data.message);
      fetchSystemData();
    } catch (err) {
      alert(err.response?.data?.detail);
    }
  };

  /* ==========================
      TEMPLATE CREATE
  =========================== */
  const handleCreateTemplate = async (e) => {
    e.preventDefault();

    try {
      const headers = await getHeaders();

      await axios.post(
        "http://127.0.0.1:8000/templates/",
        newTemplate,
        headers,
      );

      setNewTemplate({
        category: "announcement",
        template_name: "",
        base_content_english: "",
        suggested_channels: "sms,email",
      });

      fetchSystemData();
    } catch {
      alert("Template creation failed.");
    }
  };

  /* ==========================
      INITIAL LOAD
  =========================== */
  useEffect(() => {
    if (!currentUser) return;

    fetchSystemData();
    fetchCampaignDashboard();
  }, [currentUser]);

  /* ==========================
      FILTERED CAMPAIGNS
  =========================== */
  const filteredCampaigns = campaigns.filter((campaign) => {
    const titleMatch = campaign.title
      ?.toLowerCase()
      .includes(filters.search.toLowerCase());

    const creatorMatch = campaign.creator_name
      ?.toLowerCase()
      .includes(filters.search.toLowerCase());

    const statusMatch = !filters.status || campaign.status === filters.status;

    const orgMatch =
      !filters.organization || campaign.organization === filters.organization;

    return (titleMatch || creatorMatch) && statusMatch && orgMatch;
  });

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">
      {/* DESKTOP SIDEBAR (Visible on lg screens and up) */}
      <aside className="hidden w-64 flex-col border-r border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl lg:flex justify-between">
        <div className="space-y-8">
          {/* Dashboard Header */}
          <div>
            <h1 className="text-xl font-black tracking-wider text-white uppercase">
              Admin Console
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Logged in as {currentUser?.email}
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab("users")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold transition ${
                activeTab === "users"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <span className="text-lg">👥</span>
              <span>Users</span>
            </button>

            <button
              onClick={() => {
                setActiveTab("campaigns");
                fetchCampaignDashboard();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold transition ${
                activeTab === "campaigns"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <span className="text-lg">📢</span>
              <span>Campaigns</span>
            </button>

            <button
              onClick={() => setActiveTab("templates")}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 font-semibold transition ${
                activeTab === "templates"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <span className="text-lg">📄</span>
              <span>Templates</span>
            </button>
          </nav>
        </div>

        {/* Desktop Logout Button */}
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 font-semibold text-red-400 transition hover:bg-red-600 hover:text-white"
        >
          <span className="text-lg">⏻</span>
          <span>Logout</span>
        </button>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto p-4 pb-28 lg:p-8 lg:pb-8">
        {/* USERS TAB */}
        {activeTab === "users" && (
          <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-black">Authorized Users</h2>
                <p className="mt-2 text-slate-400">
                  All active members currently allowed inside the platform.
                </p>
              </div>
              <div className="rounded-full bg-emerald-500/20 px-4 py-2 font-bold text-emerald-400">
                {systemUsers.filter((u) => u.is_active).length} Active
              </div>
            </div>
            <div className="grid gap-6 xl:grid-cols-2">
              {systemUsers
                .filter((u) => u.is_active)
                .map((user) => (
                  <div
                    key={user.uid}
                    className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition hover:border-blue-500"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{user.full_name}</h3>
                        <p className="mt-1 text-slate-400">{user.email}</p>
                        <p className="mt-3 text-sm text-slate-500">
                          {user.organization || "Public"}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${
                          user.role === "admin"
                            ? "bg-violet-600/20 text-violet-300"
                            : user.role === "campaign_manager"
                              ? "bg-blue-600/20 text-blue-300"
                              : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {user.role.replace("_", " ")}
                      </span>
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <div className="text-sm text-slate-500">
                        Status :
                        <span className="ml-2 font-semibold text-green-400">
                          Active
                        </span>
                      </div>
                      {user.uid === currentUser.uid ? (
                        <span className="font-semibold text-green-400">
                          Current Session
                        </span>
                      ) : (
                        <button
                          onClick={() => handleActionDeauth(user.uid)}
                          className={`rounded-xl px-5 py-3 font-bold transition ${
                            user.role === "admin"
                              ? "bg-yellow-600 hover:bg-yellow-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {user.role === "admin"
                            ? "Suspend Admin"
                            : "Deactivate"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* CAMPAIGN DETAILS TAB */}
        {activeTab === "campaigns" && (
          <div className="space-y-8">
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="text-3xl font-black">Campaign Intelligence</h2>
                </div>
                <button
                  onClick={fetchCampaignDashboard}
                  className="rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-700"
                >
                  Refresh Campaigns
                </button>
              </div>

              <CampaignStats stats={campaignStats} />

              <div className="mt-8">
                {loadingCampaigns ? (
                  <LoadingSpinner />
                ) : (
                  <CampaignTable
                    campaigns={filteredCampaigns}
                    onView={openDispatchModal}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATES TAB */}
        {activeTab === "templates" && (
          <div className="grid gap-8 xl:grid-cols-3">
            {/* CREATE TEMPLATE */}
            <div className="h-fit rounded-3xl border border-slate-800 bg-slate-900 p-8">
              <div className="mb-8">
                <h2 className="text-3xl font-black">Create Template</h2>
                <p className="mt-2 text-slate-400">
                  Publish reusable communication templates that campaign
                  managers can directly use while creating campaigns.
                </p>
              </div>
              <form onSubmit={handleCreateTemplate} className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Template Name
                  </label>
                  <input
                    required
                    type="text"
                    value={newTemplate.template_name}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        template_name: e.target.value,
                      })
                    }
                    placeholder="Flood Warning"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 outline-none transition focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Category
                  </label>
                  <select
                    value={newTemplate.category}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        category: e.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4"
                  >
                    <option value="announcement">Announcement</option>
                    <option value="awareness_drive">Awareness Drive</option>
                    <option value="educational">Educational</option>
                    <option value="emergency_alert">Emergency Alert</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    English Content
                  </label>
                  <textarea
                    required
                    rows={10}
                    value={newTemplate.base_content_english}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        base_content_english: e.target.value,
                      })
                    }
                    placeholder="Write your communication template..."
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 font-mono outline-none transition focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Suggested Channels
                  </label>
                  <input
                    type="text"
                    value={newTemplate.suggested_channels}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        suggested_channels: e.target.value,
                      })
                    }
                    placeholder="sms,email,in_app"
                    className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-4 outline-none transition focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 py-4 font-bold transition hover:scale-[1.02]"
                >
                  Publish Template
                </button>
              </form>
            </div>

            {/* TEMPLATE LIBRARY */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 xl:col-span-2">
              <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-3xl font-black">Template Library</h2>
                  <p className="mt-2 text-slate-400">
                    Organization approved reusable AI templates.
                  </p>
                </div>
                <div className="rounded-full bg-blue-600/20 px-5 py-2 font-bold text-blue-300">
                  {templates.length} Templates
                </div>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="rounded-2xl border border-slate-800 bg-slate-950 p-6 transition hover:border-blue-500"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <h3 className="text-xl font-bold">
                        {template.template_name}
                      </h3>
                      <span className="rounded-full bg-violet-600/20 px-3 py-1 text-xs font-semibold uppercase text-violet-300">
                        {template.category}
                      </span>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                      <pre className="whitespace-pre-wrap font-mono text-sm text-slate-300">
                        {template.base_content_english}
                      </pre>
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-sm text-slate-500">
                        Suggested Channels
                      </span>
                      <span className="font-semibold text-cyan-400">
                        {template.suggested_channels}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* DISPATCH MODAL */}
        <DispatchModal
          open={dispatchModalOpen}
          onClose={closeDispatchModal}
          campaign={selectedCampaign}
          dispatches={dispatchRecords}
          loading={false}
        />
      </main>

      {/* MOBILE NAVIGATION BAR (Hidden on lg screens) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-900/95 backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-4">
          <button
            onClick={() => setActiveTab("users")}
            className={`flex flex-col items-center gap-1 py-4 transition ${
              activeTab === "users"
                ? "bg-blue-600 text-white"
                : "text-slate-400"
            }`}
          >
            <span className="text-xl">👥</span>
            <span className="text-xs font-semibold">Users</span>
          </button>

          <button
            onClick={() => {
              setActiveTab("campaigns");
              fetchCampaignDashboard();
            }}
            className={`flex flex-col items-center gap-1 py-4 transition ${
              activeTab === "campaigns"
                ? "bg-blue-600 text-white"
                : "text-slate-400"
            }`}
          >
            <span className="text-xl">📢</span>
            <span className="text-xs font-semibold">Campaigns</span>
          </button>

          <button
            onClick={() => setActiveTab("templates")}
            className={`flex flex-col items-center gap-1 py-4 transition ${
              activeTab === "templates"
                ? "bg-blue-600 text-white"
                : "text-slate-400"
            }`}
          >
            <span className="text-xl">📄</span>
            <span className="text-xs font-semibold">Templates</span>
          </button>

          <button
            onClick={logout}
            className="flex flex-col items-center gap-1 py-4 text-red-400 transition hover:bg-red-600 hover:text-white"
          >
            <span className="text-xl">⏻</span>
            <span className="text-xs font-semibold">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
