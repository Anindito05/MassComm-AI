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
  <div className="min-h-screen bg-slate-950 text-white">

    {/* Background */}

    <div className="fixed inset-0 -z-10">

      <div className="absolute top-0 left-0 w-[450px] h-[450px] rounded-full bg-blue-600/15 blur-[140px]" />

      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-violet-600/15 blur-[140px]" />

    </div>

    {/* Navbar */}

    <nav className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-xl">

      <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">

        <div>

          <h1 className="text-3xl font-black">

            MassComm

            <span className="text-blue-400">

              AI

            </span>

          </h1>

          <p className="text-slate-400 text-sm">

            Citizen Alert Dashboard

          </p>

        </div>

        <button
          onClick={logout}
          className="rounded-2xl bg-red-600 hover:bg-red-700 px-6 py-3 font-bold transition duration-300"
        >

          Sign Out

        </button>

      </div>

    </nav>

    <main className="max-w-7xl mx-auto px-8 py-10">

      {/* Hero */}

      <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-violet-700 to-cyan-600 p-10 shadow-2xl">

        <h1 className="text-5xl font-black">

          Welcome,

          <span className="text-cyan-200 ml-3">

            {currentUser?.displayName || "Citizen"}

          </span>

        </h1>

        <p className="text-blue-100 mt-4 text-lg">

          Stay informed with verified multilingual emergency broadcasts delivered in real time.

        </p>

      </div>

      {/* Statistics */}

      <div className="grid md:grid-cols-3 gap-6 mt-8">

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">

            Total Alerts

          </p>

          <h2 className="text-5xl font-black mt-3">

            {messages.length}

          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">

            Active Status

          </p>

          <h2 className="text-3xl font-black text-emerald-400 mt-5">

            Connected

          </h2>

        </div>

        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6">

          <p className="text-slate-400">

            Last Sync

          </p>

          <h2 className="text-3xl font-black mt-5">

            Live

          </h2>

        </div>

      </div>

      {/* Inbox */}

      <div className="mt-10">

        <h2 className="text-3xl font-black mb-8">
  Emergency Alert Feed
</h2>

{loading ? (

  <div className="rounded-3xl bg-slate-900 border border-slate-800 p-16 text-center">

    <div className="w-16 h-16 mx-auto rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>

    <h3 className="text-2xl font-bold mt-8">

      Synchronizing Alerts...

    </h3>

    <p className="text-slate-400 mt-3">

      Connecting securely to the MassComm AI Network.

    </p>

  </div>

) : messages.length === 0 ? (

  <div className="rounded-3xl bg-slate-900 border border-slate-800 p-20 text-center">

    <div className="text-7xl">

      📭

    </div>

    <h2 className="text-4xl font-black mt-6">

      Inbox Empty

    </h2>

    <p className="text-slate-400 mt-4 text-lg">

      No active emergency broadcasts are available for your region.

    </p>

  </div>

) : (

  <div className="space-y-6">

    {messages.map((msg) => (

      <div
        key={msg.id}
        className="rounded-3xl bg-slate-900 border border-slate-800 p-8 hover:border-blue-500 transition duration-300 shadow-xl"
      >

        <div className="flex justify-between items-start">

          <div>

            <h3 className="text-2xl font-black">

              {msg.title}

            </h3>

            <p className="text-slate-400 mt-2">

              {new Date(msg.sent_at).toLocaleString()}

            </p>

          </div>

          <div className="flex items-center gap-3">

            <span className="relative flex h-4 w-4">

              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>

              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>

            </span>

            <span className="rounded-full bg-emerald-500/20 px-4 py-2 text-sm font-bold text-emerald-400 uppercase">

              {msg.status}

            </span>

          </div>

        </div>

        <div className="mt-8 rounded-2xl bg-slate-950 border border-slate-800 p-6">

          <pre className="whitespace-pre-wrap font-sans text-slate-300 leading-7">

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