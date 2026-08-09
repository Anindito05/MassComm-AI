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
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-[280px] h-[280px] sm:w-[450px] sm:h-[450px] rounded-full bg-blue-600/15 blur-[100px] sm:blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[280px] h-[280px] sm:w-[450px] sm:h-[450px] rounded-full bg-violet-600/15 blur-[100px] sm:blur-[140px]" />
      </div>

      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-5 flex justify-between items-center">
          <div>
            <h1 className="text-xl sm:text-3xl font-black">
              MassComm
              <span className="text-blue-400">AI</span>
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm">
              Citizen Alert Dashboard
            </p>
          </div>

          <button
            onClick={logout}
            className="rounded-xl sm:rounded-2xl bg-red-600 hover:bg-red-700 px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-base font-bold transition duration-300"
          >
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
        {/* Hero */}
        <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-blue-700 via-violet-700 to-cyan-600 p-6 sm:p-10 shadow-2xl">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black leading-tight">
            Welcome,
            <span className="text-cyan-200 block sm:inline sm:ml-3">
              {currentUser?.displayName || "Citizen"}
            </span>
          </h1>

          <p className="text-blue-100 mt-2 sm:mt-4 text-sm sm:text-lg">
            Stay informed with verified multilingual emergency broadcasts
            delivered in real time.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-8">
          <div className="rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6">
            <p className="text-slate-400 text-sm sm:text-base">Total Alerts</p>
            <h2 className="text-3xl sm:text-5xl font-black mt-2 sm:mt-3">
              {messages.length}
            </h2>
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6">
            <p className="text-slate-400 text-sm sm:text-base">Active Status</p>
            <h2 className="text-2xl sm:text-3xl font-black text-emerald-400 mt-2 sm:mt-5">
              Connected
            </h2>
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6">
            <p className="text-slate-400 text-sm sm:text-base">Last Sync</p>
            <h2 className="text-2xl sm:text-3xl font-black mt-2 sm:mt-5">
              Live
            </h2>
          </div>
        </div>

        {/* Inbox */}
        <div className="mt-8 sm:mt-10">
          <h2 className="text-2xl sm:text-3xl font-black mb-6 sm:mb-8">
            Emergency Alert Feed
          </h2>

          {loading ? (
            <div className="rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-16 text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
              <h3 className="text-xl sm:text-2xl font-bold mt-6 sm:mt-8">
                Synchronizing Alerts...
              </h3>
              <p className="text-slate-400 mt-2 sm:mt-3 text-sm sm:text-base">
                Connecting securely to the MassComm AI Network.
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-20 text-center">
              <div className="text-5xl sm:text-7xl">📭</div>
              <h2 className="text-2xl sm:text-4xl font-black mt-4 sm:mt-6">
                Inbox Empty
              </h2>
              <p className="text-slate-400 mt-2 sm:mt-4 text-sm sm:text-lg">
                No active emergency broadcasts are available for your region.
              </p>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-8 hover:border-blue-500 transition duration-300 shadow-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 sm:gap-4">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black leading-snug">
                        {msg.title}
                      </h3>
                      <p className="text-slate-400 text-xs sm:text-sm mt-1 sm:mt-2">
                        {new Date(msg.sent_at).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-auto">
                      <span className="relative flex h-3.5 w-3.5 sm:h-4 sm:w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 sm:h-4 sm:w-4 bg-red-500"></span>
                      </span>

                      <span className="rounded-full bg-emerald-500/20 px-3 py-1 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold text-emerald-400 uppercase">
                        {msg.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 sm:mt-8 rounded-xl sm:rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-6">
                    <pre className="whitespace-pre-wrap font-sans text-slate-300 text-sm sm:text-base leading-relaxed sm:leading-7">
                      {msg.content}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
