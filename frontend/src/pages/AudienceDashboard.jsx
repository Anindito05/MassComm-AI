// frontend/src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function AudienceDashboard() {
  const { currentUser, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInbox = async () => {
    if (!currentUser) return;
    try {
      const token = await currentUser.getIdToken();
      const response = await axios.get(
        "http://127.0.0.1:8000/campaigns/inbox",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setMessages(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to sync inbox", error);
    }
  };

  useEffect(() => {
    // 1. Fetch immediately on load
    fetchInbox();

    // 2. TRIGGER MECHANISM: Silently poll the server every 5 seconds for new messages
    const intervalId = setInterval(fetchInbox, 5000);

    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <nav className="bg-indigo-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-bold tracking-wide">
          MassComm AI{" "}
          <span className="font-light text-indigo-300">| Citizen Portal</span>
        </h1>
        <button
          onClick={logout}
          className="border border-indigo-400 hover:bg-indigo-800 px-4 py-2 rounded text-sm transition"
        >
          Sign Out
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          Your Alert Inbox
        </h2>

        {loading ? (
          <div className="text-center text-slate-500 py-10">
            Synchronizing secure connection...
          </div>
        ) : messages.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-10 text-center">
            <span className="text-4xl mb-4 block">📭</span>
            <h3 className="text-lg font-bold text-slate-700">Inbox Empty</h3>
            <p className="text-slate-500">
              You have no active alerts for your region.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="bg-white rounded-xl shadow-sm border-l-4 border-l-red-500 border-y border-r border-slate-200 p-6 overflow-hidden relative"
              >
                {/* Trigger Based Animation Pulse for New Messages */}
                <div className="absolute top-0 right-0 p-4">
                  <span className="flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                </div>

                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-bold text-slate-900 pr-8">
                    {msg.title}
                  </h3>
                </div>

                <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-lg font-mono mb-3">
                  {msg.content}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span>
                    Received: {new Date(msg.sent_at).toLocaleString()}
                  </span>
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full uppercase tracking-wider">
                    {msg.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
