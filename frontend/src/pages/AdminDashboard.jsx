// frontend/src/pages/AdminDashboard.jsx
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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <nav className="bg-slate-900 text-white px-8 py-4 flex justify-between items-center shadow-xl">
        <h1 className="text-xl font-black tracking-tight text-blue-400">
          MassComm AI{" "}
          <span className="text-slate-500 font-normal text-sm">
            | Administration Console
          </span>
        </h1>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg transition-all text-sm"
        >
          Disconnect
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex space-x-6 mb-8 border-b border-slate-200">
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-3 font-bold text-sm uppercase tracking-wider border-b-2 transition-all ${activeTab === "users" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400"}`}
          >
            Account Controls
          </button>
          <button
            onClick={() => setActiveTab("templates")}
            className={`pb-3 font-bold text-sm uppercase tracking-wider border-b-2 transition-all ${activeTab === "templates" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400"}`}
          >
            Template Studio
          </button>
        </div>

        {activeTab === "users" && (
          <div className="space-y-8">
            {/* Pending Approvals */}
            <div className="bg-white rounded-xl shadow border border-slate-200 p-6">
              <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center">
                ⏳ Verification Gate Requests{" "}
                <span className="ml-2 bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-full">
                  {pendingUsers.length}
                </span>
              </h3>
              {pendingUsers.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No clearance tickets pending.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b text-slate-400 font-bold">
                        <th className="pb-3">Identity</th>
                        <th className="pb-3">Organization Context</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingUsers.map((u) => (
                        <tr key={u.uid} className="border-b last:border-0">
                          <td className="py-4 font-semibold">
                            {u.full_name}
                            <br />
                            <span className="text-xs text-slate-400">
                              {u.email}
                            </span>
                          </td>
                          <td className="py-4 text-slate-500">
                            {u.organization || "N/A"}
                          </td>
                          <td className="py-4 text-right space-x-2">
                            <button
                              onClick={() =>
                                handleProcessApproval(u.uid, "campaign_manager")
                              }
                              className="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-blue-700"
                            >
                              Approve Manager
                            </button>
                            <button
                              onClick={() =>
                                handleProcessApproval(u.uid, "admin")
                              }
                              className="bg-purple-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-purple-700"
                            >
                              Approve Admin
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Global Directory View */}
            <div className="bg-white rounded-xl shadow border border-slate-200 p-6">
              <h3 className="text-lg font-black text-slate-900 mb-4">
                🛡️ Active Network Access Directory
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-400 font-bold">
                      <th className="pb-3">System Identity</th>
                      <th className="pb-3">Privilege Architecture</th>
                      <th className="pb-3">Operational Domain</th>
                      <th className="pb-3 text-right">Clearance Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {systemUsers
                      .filter((u) => u.is_active)
                      .map((u) => (
                        <tr key={u.uid} className="border-b last:border-0">
                          <td className="py-4 font-semibold">
                            {u.full_name}
                            <br />
                            <span className="text-xs text-slate-400">
                              {u.email}
                            </span>
                          </td>
                          <td className="py-4">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${u.role === "admin" ? "bg-purple-100 text-purple-800" : u.role === "campaign_manager" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-800"}`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-4 text-slate-500">
                            {u.organization || "Public Domain Node"}
                          </td>
                          <td className="py-4 text-right">
                            {u.uid !== currentUser.uid ? (
                              <button
                                onClick={() => handleActionDeauth(u.uid)}
                                className={`px-3 py-1.5 rounded text-xs font-bold text-white ${u.role === "admin" ? "bg-amber-600 hover:bg-amber-700" : "bg-red-600 hover:bg-red-700"}`}
                              >
                                {u.role === "admin"
                                  ? "Vote Suspend Admin"
                                  : "Revoke Credentials"}
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400 italic font-medium">
                                Active Anchor Session
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "templates" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow border border-slate-200 h-fit">
              <h3 className="text-md font-black uppercase tracking-wider text-slate-500 mb-4">
                Crate Template Shell
              </h3>
              <form onSubmit={handleCreateTemplate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Structural Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newTemplate.template_name}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        template_name: e.target.value,
                      })
                    }
                    className="w-full p-2.5 border rounded-lg outline-none text-sm"
                    placeholder="e.g., Flash Flood Evacuation Order"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Classification Category
                  </label>
                  <select
                    value={newTemplate.category}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        category: e.target.value,
                      })
                    }
                    className="w-full p-2.5 border rounded-lg bg-white outline-none text-sm"
                  >
                    <option value="emergency_alert">Emergency Alert</option>
                    <option value="awareness_drive">Awareness Drive</option>
                    <option value="educational">Educational</option>
                    <option value="announcement">Announcement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    English Base Content Payload
                  </label>
                  <textarea
                    required
                    value={newTemplate.base_content_english}
                    onChange={(e) =>
                      setNewTemplate({
                        ...newTemplate,
                        base_content_english: e.target.value,
                      })
                    }
                    className="w-full p-2.5 border rounded-lg outline-none h-32 text-sm font-mono"
                    placeholder="CRITICAL IMMINENT ALERT: [Disaster] detected in [Region]..."
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Token parameters must utilize [brackets].
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Target Media Interfaces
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
                    className="w-full p-2.5 border rounded-lg outline-none text-sm"
                    placeholder="sms, whatsapp, email"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold text-sm shadow-md transition-all"
                >
                  Publish Template Architecture
                </button>
              </form>
            </div>
            <div className="bg-white p-6 rounded-xl shadow border border-slate-200 lg:col-span-2">
              <h3 className="text-md font-black uppercase tracking-wider text-slate-500 mb-4">
                Active Deployable Blueprints
              </h3>
              <div className="space-y-4">
                {templates.map((t) => (
                  <div
                    key={t.id}
                    className="p-4 bg-slate-50 border rounded-xl flex flex-col space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-extrabold text-slate-900">
                        {t.template_name}
                      </h4>
                      <span className="text-[10px] bg-slate-200 font-bold px-2 py-0.5 rounded text-slate-600 uppercase tracking-wider">
                        {t.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-mono bg-white p-3 border rounded-lg">
                      {t.base_content_english}
                    </p>
                    <div className="text-[11px] text-slate-400 font-medium">
                      Validated Interfaces:{" "}
                      <span className="font-bold text-slate-600">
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
  );
}
