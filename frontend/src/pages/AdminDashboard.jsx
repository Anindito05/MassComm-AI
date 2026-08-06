import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("users");
  const [systemUsers, setSystemUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [newTemplate, setNewTemplate] = useState({
    category: "announcement",
    template_name: "",
    base_content_english: "",
    suggested_channels: "sms,email",
  });

  const fetchSystemData = async () => {
    try {
      const token = await currentUser.getIdToken();
      const headers = { headers: { Authorization: `Bearer ${token}` } };

      const [usersRes, pendingRes, templatesRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/admin/users/all", headers),
        axios.get("http://127.0.0.1:8000/admin/users/pending", headers),
        axios.get("http://127.0.0.1:8000/templates/", headers),
      ]);

      setSystemUsers(usersRes.data);
      setPendingUsers(pendingRes.data);
      setTemplates(templatesRes.data);
    } catch (err) {
      console.error("System synchronization failure", err);
    }
  };

  useEffect(() => {
    fetchSystemData();
  }, [currentUser]);

  const handleProcessApproval = async (uid, targetRole) => {
    try {
      const token = await currentUser.getIdToken();
      await axios.put(
        `http://127.0.0.1:8000/admin/users/${uid}/approve?role=${targetRole}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      alert(`User approved as ${targetRole}`);
      fetchSystemData();
    } catch {
      alert("Approval pipeline execution failure.");
    }
  };

  const handleActionDeauth = async (uid) => {
    try {
      const token = await currentUser.getIdToken();
      const response = await axios.put(
        `http://127.0.0.1:8000/admin/users/${uid}/deauthorize`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      alert(response.data.message);
      fetchSystemData();
    } catch (err) {
      alert(
        err.response?.data?.detail || "De-authorization processing failure.",
      );
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    try {
      const token = await currentUser.getIdToken();
      await axios.post("http://127.0.0.1:8000/templates/", newTemplate, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewTemplate({
        category: "announcement",
        template_name: "",
        base_content_english: "",
        suggested_channels: "sms,email",
      });
      alert("Template successfully pushed into system libraries.");
      fetchSystemData();
    } catch {
      alert("Failed to commit template structure.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">

  {/* Background */}

  <div className="fixed inset-0 -z-10">

    <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-blue-600/15 blur-[140px]" />

    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[160px]" />

  </div>

  {/* Sidebar */}

  <div className="flex">

    <aside className="w-72 min-h-screen border-r border-slate-800 bg-slate-900/70 backdrop-blur-xl p-8">

      <h1 className="text-3xl font-black">

        MassComm

        <span className="text-blue-500">
          AI
        </span>

      </h1>

      <p className="text-slate-500 text-sm mt-2">

        Administration Console

      </p>

      <div className="mt-12 space-y-4">

        <button
          onClick={() => setActiveTab("users")}
          className={`w-full rounded-2xl px-5 py-4 text-left font-semibold transition ${
            activeTab === "users"
              ? "bg-gradient-to-r from-blue-600 to-violet-600"
              : "bg-slate-800 hover:bg-slate-700"
          }`}
        >
          👥 User Management
        </button>

        <button
          onClick={() => setActiveTab("templates")}
          className={`w-full rounded-2xl px-5 py-4 text-left font-semibold transition ${
            activeTab === "templates"
              ? "bg-gradient-to-r from-blue-600 to-violet-600"
              : "bg-slate-800 hover:bg-slate-700"
          }`}
        >
          📄 Template Studio
        </button>

      </div>

      <div className="mt-auto pt-20">

        <button
          onClick={logout}
          className="w-full rounded-2xl bg-red-600 py-4 font-bold hover:bg-red-700 transition"
        >
          Disconnect
        </button>

      </div>

    </aside>

    {/* Main */}

    <main className="flex-1 p-10">

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-5xl font-black">

            Dashboard

          </h1>

          <p className="text-slate-400 mt-3">

            Welcome back,
            <span className="text-blue-400 font-semibold ml-2">
              {currentUser?.displayName || "Administrator"}
            </span>

          </p>

        </div>

      </div>

      {/* Stats */}

      <div className="grid lg:grid-cols-4 gap-6 mt-10">

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            Active Users
          </p>

          <h2 className="text-5xl font-black mt-3 text-blue-400">
            {systemUsers.length}
          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            Pending Requests
          </p>

          <h2 className="text-5xl font-black mt-3 text-yellow-400">
            {pendingUsers.length}
          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            Templates
          </p>

          <h2 className="text-5xl font-black mt-3 text-violet-400">
            {templates.length}
          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">
            System Status
          </p>

          <h2 className="text-4xl font-black mt-3 text-green-400">
            ONLINE
          </h2>

        </div>

      </div>

      {activeTab === "users" && (
  <div className="space-y-8">

  {/* Pending Requests */}

  <div className="rounded-3xl bg-slate-900 border border-slate-800 p-8">

    <div className="flex items-center justify-between mb-8">

      <div>

        <h2 className="text-3xl font-black">
          Pending Approvals
        </h2>

        <p className="text-slate-400 mt-2">
          Review and authorize new personnel.
        </p>

      </div>

      <div className="px-4 py-2 rounded-full bg-yellow-500/20 text-yellow-400 font-bold">
        {pendingUsers.length} Requests
      </div>

    </div>

    {pendingUsers.length === 0 ? (

      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-10 text-center">

        <h3 className="text-2xl font-bold text-green-400">

          ✔ Everything is up to date

        </h3>

        <p className="text-slate-500 mt-3">

          No pending approval requests.

        </p>

      </div>

    ) : (

      <div className="grid gap-6">

        {pendingUsers.map((u) => (

          <div
            key={u.uid}
            className="rounded-2xl bg-slate-950 border border-slate-800 p-6 flex justify-between items-center hover:border-blue-500 transition"
          >

            <div>

              <h3 className="text-xl font-bold">

                {u.full_name}

              </h3>

              <p className="text-slate-400 mt-1">

                {u.email}

              </p>

              <p className="text-slate-500 text-sm mt-2">

                {u.organization || "No Organization"}

              </p>

            </div>

            <div className="flex gap-3">

              <button
                onClick={() =>
                  handleProcessApproval(u.uid, "campaign_manager")
                }
                className="rounded-xl bg-blue-600 px-5 py-3 font-bold hover:bg-blue-700 transition"
              >
                Manager
              </button>

              <button
                onClick={() =>
                  handleProcessApproval(u.uid, "admin")
                }
                className="rounded-xl bg-violet-600 px-5 py-3 font-bold hover:bg-violet-700 transition"
              >
                Admin
              </button>

            </div>

          </div>

        ))}

      </div>

    )}

  </div>

  {/* Active Users */}

  <div className="rounded-3xl bg-slate-900 border border-slate-800 p-8">

    <div className="flex justify-between items-center mb-8">

      <div>

        <h2 className="text-3xl font-black">

          Active Users

        </h2>

        <p className="text-slate-400 mt-2">

          Users currently authorized on the platform.

        </p>

      </div>

    </div>

    <div className="grid xl:grid-cols-2 gap-6">

      {systemUsers
        .filter((u) => u.is_active)
        .map((u) => (

          <div
            key={u.uid}
            className="rounded-2xl bg-slate-950 border border-slate-800 p-6 hover:border-blue-500 transition"
          >

            <div className="flex justify-between">

              <div>

                <h3 className="text-xl font-bold">

                  {u.full_name}

                </h3>

                <p className="text-slate-400">

                  {u.email}

                </p>

              </div>

              <span
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase ${
                  u.role === "admin"
                    ? "bg-violet-600/20 text-violet-300"
                    : u.role === "campaign_manager"
                    ? "bg-blue-600/20 text-blue-300"
                    : "bg-slate-700 text-slate-300"
                }`}
              >
                {u.role}
              </span>

            </div>

            <p className="text-slate-500 mt-5">

              {u.organization || "Public Domain"}

            </p>

            <div className="mt-6">

              {u.uid !== currentUser.uid ? (

                <button
                  onClick={() => handleActionDeauth(u.uid)}
                  className={`rounded-xl px-5 py-3 font-bold text-white transition ${
                    u.role === "admin"
                      ? "bg-yellow-600 hover:bg-yellow-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {u.role === "admin"
                    ? "Suspend Admin"
                    : "Revoke Access"}
                </button>

              ) : (

                <span className="text-green-400 font-semibold">

                  Current Session

                </span>

              )}

            </div>

          </div>

        ))}

    </div>

  </div>

</div>

)}

{activeTab === "templates" && (
          <div className="grid xl:grid-cols-3 gap-8">

  {/* Create Template */}

  <div className="rounded-3xl bg-slate-900 border border-slate-800 p-8 h-fit">

    <h2 className="text-3xl font-black">
      Create Template
    </h2>

    <p className="text-slate-400 mt-2 mb-8">
      Design reusable AI communication templates.
    </p>

    <form onSubmit={handleCreateTemplate} className="space-y-6">

      <div>

        <label className="block text-sm text-slate-300 mb-2">
          Template Name
        </label>

        <input
          type="text"
          required
          value={newTemplate.template_name}
          onChange={(e)=>
            setNewTemplate({
              ...newTemplate,
              template_name:e.target.value,
            })
          }
          className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4 text-white outline-none focus:border-blue-500"
          placeholder="Flood Evacuation"
        />

      </div>

      <div>

        <label className="block text-sm text-slate-300 mb-2">
          Category
        </label>

        <select
          value={newTemplate.category}
          onChange={(e)=>
            setNewTemplate({
              ...newTemplate,
              category:e.target.value,
            })
          }
          className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4"
        >
          <option value="emergency_alert">Emergency Alert</option>
          <option value="awareness_drive">Awareness Drive</option>
          <option value="educational">Educational</option>
          <option value="announcement">Announcement</option>
        </select>

      </div>

      <div>

        <label className="block text-sm text-slate-300 mb-2">
          English Content
        </label>

        <textarea
          required
          value={newTemplate.base_content_english}
          onChange={(e)=>
            setNewTemplate({
              ...newTemplate,
              base_content_english:e.target.value,
            })
          }
          className="w-full h-40 rounded-2xl bg-slate-950 border border-slate-700 p-4 font-mono outline-none focus:border-blue-500"
          placeholder="Enter template..."
        />

      </div>

      <div>

        <label className="block text-sm text-slate-300 mb-2">
          Channels
        </label>

        <input
          type="text"
          value={newTemplate.suggested_channels}
          onChange={(e)=>
            setNewTemplate({
              ...newTemplate,
              suggested_channels:e.target.value,
            })
          }
          className="w-full rounded-2xl bg-slate-950 border border-slate-700 p-4 outline-none focus:border-blue-500"
        />

      </div>

      <button
        type="submit"
        className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 py-4 font-bold hover:scale-[1.02] transition"
      >
        Publish Template
      </button>

    </form>

  </div>

  {/* Template Library */}

  <div className="xl:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 p-8">

    <div className="flex justify-between items-center mb-8">

      <div>

        <h2 className="text-3xl font-black">
          Template Library
        </h2>

        <p className="text-slate-400 mt-2">
          All published communication templates.
        </p>

      </div>

      <div className="rounded-full bg-blue-600/20 text-blue-300 px-4 py-2 font-bold">

        {templates.length} Templates

      </div>

    </div>

    <div className="grid lg:grid-cols-2 gap-6">

      {templates.map((t)=>(

        <div
          key={t.id}
          className="rounded-2xl bg-slate-950 border border-slate-800 p-6 hover:border-blue-500 transition"
        >

          <div className="flex justify-between items-center mb-5">

            <h3 className="text-xl font-bold">

              {t.template_name}

            </h3>

            <span className="rounded-full bg-violet-600/20 px-3 py-1 text-xs uppercase font-bold text-violet-300">

              {t.category}

            </span>

          </div>

          <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">

            <pre className="text-sm text-slate-300 whitespace-pre-wrap font-mono">

              {t.base_content_english}

            </pre>

          </div>

          <div className="mt-5 flex justify-between items-center">

            <span className="text-slate-500 text-sm">

              Channels

            </span>

            <span className="text-blue-400 font-semibold">

              {t.suggested_channels}

            </span>

          </div>

        </div>

      ))}

    </div>

  </div>

</div>

)}

            </main>

    </div>

  </div>
);
}