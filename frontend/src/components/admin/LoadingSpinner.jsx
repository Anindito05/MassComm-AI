// frontend/src/components/admin/LoadingSpinner.jsx
export default function LoadingSpinner({
  text = "Loading...",
  fullscreen = false,
  size = "large",
}) {
  const spinnerSize =
    size === "small"
      ? "h-8 w-8 border-2"
      : size === "medium"
        ? "h-12 w-12 border-[3px]"
        : "h-16 w-16 border-4";

  const content = (
    <div className="flex flex-col items-center justify-center gap-5">
      {/* Animated Spinner */}
      <div className="relative">
        <div
          className={`${spinnerSize} rounded-full border-slate-700 border-t-cyan-400 animate-spin`}
        />
        <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-xl animate-pulse" />
      </div>
      {/* Loading Text */}
      <div className="text-center">
        <h3 className="text-lg font-semibold text-white">{text}</h3>

        <p className="mt-1 text-sm text-slate-400">
          Please wait while data is being loaded.
        </p>
      </div>
    </div>
  );
  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm">
        {content}
      </div>
    );
  }
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-800 bg-slate-900">
      {content}
    </div>
  );
}
