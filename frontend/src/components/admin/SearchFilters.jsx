// frontend/src/components/admin/SearchFilters.jsx
import { Search, RotateCcw } from "lucide-react";

const STATUS_OPTIONS = [
  { label: "All Status", value: "" },
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
];

const CHANNEL_OPTIONS = [
  { label: "All Channels", value: "" },
  { label: "In-App", value: "in_app" },
  { label: "SMS", value: "sms" },
  { label: "Email", value: "email" },
];

const PAGE_OPTIONS = [10, 25, 50, 100];

export default function SearchFilters({
  filters = { search: "", status: "", channel: "", limit: 10 },
  onChange,
  onReset,
}) {
  const updateField = (field, value) => {
    if (typeof onChange === "function") {
      onChange({
        ...filters,
        [field]: value,
        page: 1,
      });
    }
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Search & Filters</h2>
          <p className="mt-1 text-sm text-slate-400">
            Filter campaign records quickly.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-cyan-500 hover:text-cyan-400"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {/* Search */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Search Campaign
          </label>
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              placeholder="Campaign title..."
              value={filters?.search ?? ""}
              onChange={(e) => updateField("search", e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 py-3 pl-11 pr-4 text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Status
          </label>
          <select
            value={filters?.status ?? ""}
            onChange={(e) => updateField("status", e.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-500"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Channel */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Channel
          </label>
          <select
            value={filters?.channel ?? ""}
            onChange={(e) => updateField("channel", e.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-500"
          >
            {CHANNEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Page Size */}
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Page Size
          </label>
          <select
            value={filters?.limit ?? 10}
            onChange={(e) => updateField("limit", Number(e.target.value))}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-500"
          >
            {PAGE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} Records
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(filters?.search || filters?.status || filters?.channel) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {filters?.search && (
            <div className="rounded-full bg-cyan-500/15 px-4 py-2 text-sm text-cyan-300">
              Search : {filters.search}
            </div>
          )}

          {filters?.status && (
            <div className="rounded-full bg-emerald-500/15 px-4 py-2 text-sm text-emerald-300">
              Status : {filters.status}
            </div>
          )}

          {filters?.channel && (
            <div className="rounded-full bg-indigo-500/15 px-4 py-2 text-sm text-indigo-300">
              Channel : {filters.channel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
