// frontend/src/components/admin/CampaignTable.jsx
import {
  Eye,
  Users,
  Building2,
  CalendarDays,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
export default function CampaignTable({
  campaigns = [],
  loading = false,
  page = 1,
  totalPages = 1,
  onPageChange,
  onView,
}) {
  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-10">
        <div className="flex justify-center py-10">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent" />
        </div>
      </div>
    );
  }
  if (!campaigns.length) {
    return (
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 py-16 text-center">
        <h3 className="text-xl font-bold text-white">No Campaigns Found</h3>
        <p className="mt-3 text-slate-400">
          No campaigns match the selected filters.
        </p>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full">
          <thead className="border-b border-slate-800 bg-slate-950/60">
            <tr className="text-left text-sm uppercase tracking-wider text-slate-400">
              <th className="font-bold px-4 py-5">Campaign</th>
              <th className="font-bold px-4 py-5">Organization</th>
              <th className="font-bold px-4 py-5">Creator</th>
              <th className="font-bold px-4 py-5 text-center">Dispatches</th>
              <th className="font-bold px-4 py-5 text-center">Delivered</th>
              <th className="font-bold px-4 py-5 text-center">Failed</th>
              <th className="font-bold px-4 py-5">Created</th>
              <th className="font-bold px-4 py-5 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((campaign) => {
              const successRate =
                campaign.total_dispatches > 0
                  ? Math.round(
                      (campaign.delivered / campaign.total_dispatches) * 100,
                    )
                  : 0;
              return (
                <tr
                  key={campaign.id}
                  className="border-b border-slate-800/60 transition hover:bg-slate-800/30"
                >
                  <td className="px-6 py-5">
                    <div>
                      <h3 className="font-semibold text-white">
                        {campaign.title}
                      </h3>
                      <span
                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          campaign.status === "completed"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : campaign.status === "draft"
                              ? "bg-yellow-500/20 text-yellow-300"
                              : "bg-cyan-500/20 text-cyan-300"
                        }`}
                      >
                        {campaign.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Building2 size={17} />
                      {campaign.organization}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-medium text-white">
                      {campaign.creator_name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {campaign.created_by}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-cyan-500/10 px-3 py-2 text-cyan-300">
                      <Users size={16} />
                      {campaign.total_dispatches}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className="font-semibold text-emerald-400">
                      {campaign.delivered}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <div className="font-semibold text-red-400">
                      {campaign.failed}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-slate-400">
                      <CalendarDays size={16} />
                      {new Date(campaign.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <button
                      onClick={() => onView(campaign)}
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500"
                    >
                      <Eye size={17} />
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Mobile Cards */}
      <div className="space-y-5 p-5 lg:hidden">
        {campaigns.map((campaign) => (
          <div
            key={campaign.id}
            className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {campaign.title}
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {campaign.organization}
                </p>
                <p className="text-xs text-slate-500">
                  {campaign.creator_name}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  campaign.status === "completed"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-cyan-500/20 text-cyan-300"
                }`}
              >
                {campaign.status}
              </span>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-900 p-3">
                <Users size={18} className="mx-auto mb-2 text-cyan-400" />
                <div className="font-bold text-white">
                  {campaign.total_dispatches}
                </div>
                <div className="text-xs text-slate-500">Total</div>
              </div>
              <div className="rounded-xl bg-slate-900 p-3">
                <CheckCircle2
                  size={18}
                  className="mx-auto mb-2 text-emerald-400"
                />
                <div className="font-bold text-emerald-400">
                  {campaign.delivered}
                </div>
                <div className="text-xs text-slate-500">Delivered</div>
              </div>
              <div className="rounded-xl bg-slate-900 p-3">
                <XCircle size={18} className="mx-auto mb-2 text-red-400" />
                <div className="font-bold text-red-400">{campaign.failed}</div>
                <div className="text-xs text-slate-500">Failed</div>
              </div>
            </div>
            <button
              onClick={() => onView(campaign)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-3 font-semibold text-white transition hover:bg-cyan-500"
            >
              <Eye size={18} />
              View Campaign
            </button>
          </div>
        ))}
      </div>
      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-800 bg-slate-950/60 px-6 py-5 sm:flex-row">
        <p className="text-sm text-slate-400">
          Page <span className="font-semibold text-white">{page}</span> of{" "}
          <span className="font-semibold text-white">{totalPages}</span>
        </p>
        <div className="flex gap-3">
          <button
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-slate-300 transition hover:border-cyan-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
            Previous
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-slate-300 transition hover:border-cyan-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
