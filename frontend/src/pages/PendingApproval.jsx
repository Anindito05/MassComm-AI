export default function PendingApproval() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center overflow-hidden">

      {/* Background Glow */}

      <div className="fixed inset-0 -z-10">

        <div className="absolute top-0 left-0 w-[450px] h-[450px] rounded-full bg-yellow-500/15 blur-[150px]" />

        <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-blue-600/15 blur-[150px]" />

      </div>

      <div className="w-full max-w-2xl mx-6">

        <div className="rounded-[32px] bg-slate-900 border border-slate-800 shadow-2xl p-12 text-center">

          {/* Icon */}

          <div className="relative mx-auto w-28 h-28 mb-10">

            <div className="absolute inset-0 rounded-full bg-yellow-500/20 animate-ping"></div>

            <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-5xl shadow-xl">

              ⏳

            </div>

          </div>

          {/* Heading */}

          <h1 className="text-5xl font-black">

            Approval Pending

          </h1>

          <p className="text-slate-400 text-lg mt-5 leading-8">

            Your registration has been successfully submitted.

            Our administrators are currently reviewing your account

            before granting access to the platform.

          </p>

          {/* Status Cards */}

          <div className="grid md:grid-cols-3 gap-5 mt-12">

            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5">

              <h3 className="text-yellow-400 text-3xl mb-3">

                ✓

              </h3>

              <p className="font-bold">

                Registration

              </p>

              <span className="text-slate-500 text-sm">

                Completed

              </span>

            </div>

            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5">

              <h3 className="text-blue-400 text-3xl mb-3">

                👨‍💼

              </h3>

              <p className="font-bold">

                Admin Review

              </p>

              <span className="text-slate-500 text-sm">

                In Progress

              </span>

            </div>

            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5">

              <h3 className="text-emerald-400 text-3xl mb-3">

                🚀

              </h3>

              <p className="font-bold">

                Platform Access

              </p>

              <span className="text-slate-500 text-sm">

                Waiting

              </span>

            </div>

          </div>

          {/* Info */}

          <div className="mt-12 rounded-2xl bg-slate-950 border border-slate-800 p-6">

            <h3 className="text-xl font-bold mb-3">

              What happens next?

            </h3>

            <p className="text-slate-400 leading-7">

              You'll receive an email once your account has been approved.

              After approval, simply sign in to access your dashboard and begin using MassComm AI.

            </p>

          </div>

        </div>

      </div>

    </div>
  );
}