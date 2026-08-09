// frontend/src/components/admin/CampaignStats.jsx
import {
  Megaphone,
  Send,
  CheckCircle2,
  XCircle,
  Smartphone,
  Mail,
  Monitor,
} from "lucide-react";
const cards = [
  {
    key: "total_campaigns",
    title: "Campaigns",
    icon: Megaphone,
    color: "from-cyan-500 to-blue-600",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/30",
    text: "text-cyan-400",
  },
  {
    key: "total_dispatches",
    title: "Dispatches",
    icon: Send,
    color: "from-indigo-500 to-violet-600",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/30",
    text: "text-indigo-400",
  },
  {
    key: "delivered",
    title: "Delivered",
    icon: CheckCircle2,
    color: "from-emerald-500 to-green-600",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
  },
  {
    key: "failed",
    title: "Failed",
    icon: XCircle,
    color: "from-red-500 to-rose-600",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    text: "text-red-400",
  },
  {
    key: "sms",
    title: "SMS",
    icon: Smartphone,
    color: "from-orange-500 to-amber-500",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    text: "text-orange-400",
  },
  {
    key: "email",
    title: "Email",
    icon: Mail,
    color: "from-pink-500 to-fuchsia-600",
    bg: "bg-pink-500/10",
    border: "border-pink-500/30",
    text: "text-pink-400",
  },
  {
    key: "in_app",
    title: "In-App",
    icon: Monitor,
    color: "from-sky-500 to-cyan-600",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
    text: "text-sky-400",
  },
];
function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-800/60 bg-slate-900/40 p-5">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-3 w-20 rounded-md bg-slate-800" />
          <div className="h-8 w-24 rounded-md bg-slate-800" />
        </div>
        <div className="h-12 w-12 rounded-xl bg-slate-800" />
      </div>
      <div className="mt-5 h-1.5 w-full rounded-full bg-slate-800" />
    </div>
  );
}
function StatCard({ title, value, icon: Icon, color, bg, border, text }) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-800/60
      bg-slate-900/50 p-5 backdrop-blur-sm transition-all duration-300
      hover:-translate-y-1 hover:border-slate-700/80 hover:shadow-xl hover:shadow-slate-900/50`}
    >
      {/* Refined Glow Effect */}
      <div
        className={`absolute -right-8 -top-8 h-32 w-32 rounded-full
        bg-gradient-to-br ${color} opacity-[0.06] blur-2xl
        transition-opacity duration-300 group-hover:opacity-20`}
      />
      <div className="relative flex items-start justify-between">
        <div className="flex flex-col">
          <p className="text-[13px] font-black uppercase tracking-widest text-slate-400">
            {title}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
            {Number(value ?? 0).toLocaleString()}
          </h2>
        </div>
      </div>
      {/* Sleeker Progress Bar */}
      <div className="mt-5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/50">
          <div
            className={`h-full bg-gradient-to-r ${color} transition-all duration-500 ease-out`}
            style={{ width: "100%" }} // Swap "100%" with actual percentage calculation if needed
          />
        </div>
      </div>
    </div>
  );
}
export default function CampaignStats({ stats, loading = false }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
      {cards.map((card) => (
        <StatCard
          key={card.key}
          title={card.title}
          value={stats?.[card.key]}
          icon={card.icon}
          color={card.color}
          bg={card.bg}
          border={card.border}
          text={card.text}
        />
      ))}
    </div>
  );
}
