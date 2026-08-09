import { useEffect } from "react";

export default function DispatchModal({
  open,
  onClose,
  campaign,
  dispatches = [],
  loading,
}) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 md:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col w-full max-w-7xl max-h-[90vh] overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-6 shrink-0">
          <div>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Campaign Dispatch Report
            </h2>
            <p className="mt-1 text-slate-400">{campaign?.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-red-600 px-5 py-2.5 font-semibold text-white transition hover:bg-red-700"
          >
            Close
          </button>
        </div>

        <div className="grid gap-4 border-b border-slate-800 p-6 md:grid-cols-4 shrink-0 bg-slate-950/40">
          <div className="rounded-2xl bg-slate-950 border border-slate-800/80 p-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Campaign
            </p>
            <h3 className="mt-1 font-bold text-base text-white truncate">
              {campaign?.title}
            </h3>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-slate-800/80 p-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Status
            </p>
            <h3 className="mt-1 text-base font-bold text-cyan-400 uppercase">
              {campaign?.status}
            </h3>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-slate-800/80 p-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Total Dispatches
            </p>
            <h3 className="mt-1 text-2xl font-black text-blue-400">
              {dispatches.length}
            </h3>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-slate-800/80 p-4">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              Created
            </p>
            <h3 className="mt-1 font-bold text-base text-slate-200">
              {campaign?.created_at
                ? new Date(campaign.created_at).toLocaleDateString()
                : "-"}
            </h3>
          </div>
        </div>

        {/* Scrollable Table Area (Scrolls independently for large dispatch lists) */}
        <div className="flex-1 overflow-y-auto overflow-x-auto min-h-0">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
            </div>
          ) : (
            <table className="min-w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-950 z-10">
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-4">Recipient</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">City</th>
                  <th className="px-5 py-4">State</th>
                  <th className="px-5 py-4">Language</th>
                  <th className="px-5 py-4">Channel</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {dispatches.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-12 text-center text-slate-500 font-medium"
                    >
                      No dispatch records found.
                    </td>
                  </tr>
                ) : (
                  dispatches.map((dispatch, index) => {
                    const recipientName =
                      dispatch.recipient ||
                      dispatch.recipient_name ||
                      dispatch.full_name ||
                      dispatch.user?.full_name ||
                      "N/A";

                    const languagePref =
                      dispatch.language ||
                      dispatch.language_pref ||
                      dispatch.user?.language_pref ||
                      "English";

                    const dispatchStatus =
                      dispatch.status || dispatch.dispatch_status || "queued";

                    return (
                      <tr
                        key={dispatch.id || index}
                        className="hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-5 py-4 font-semibold text-white">
                          {recipientName}
                        </td>
                        <td className="px-5 py-4 text-slate-300">
                          {dispatch.email || dispatch.user?.email || "-"}
                        </td>
                        <td className="px-5 py-4 text-slate-400">
                          {dispatch.phone ||
                            dispatch.phone_number ||
                            dispatch.user?.phone_number ||
                            "-"}
                        </td>
                        <td className="px-5 py-4 text-slate-400">
                          {dispatch.city || dispatch.user?.city || "-"}
                        </td>
                        <td className="px-5 py-4 text-slate-400">
                          {dispatch.state || dispatch.user?.state || "-"}
                        </td>
                        <td className="px-5 py-4 uppercase font-medium text-slate-300">
                          {languagePref}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-blue-600/20 px-3 py-1 text-xs font-semibold text-blue-300 uppercase">
                            {dispatch.channel}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                              dispatchStatus === "delivered" ||
                              dispatchStatus === "sent"
                                ? "bg-green-600/20 text-green-400"
                                : dispatchStatus === "failed"
                                  ? "bg-red-600/20 text-red-400"
                                  : "bg-yellow-600/20 text-yellow-300"
                            }`}
                          >
                            {dispatchStatus}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">
                          {dispatch.sent_at
                            ? new Date(dispatch.sent_at).toLocaleString()
                            : "-"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
