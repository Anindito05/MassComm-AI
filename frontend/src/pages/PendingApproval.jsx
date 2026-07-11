// frontend/src/pages/PendingApproval.jsx
export default function PendingApproval() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow p-8 text-center">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">⏳</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Account Pending
        </h2>
        <p className="text-gray-600 mb-6">
          Your registration was successful, but your account requires
          administrator approval before you can access the platform.
        </p>
        <p className="text-sm text-gray-500">
          You will receive an email once your workspace is ready.
        </p>
      </div>
    </div>
  );
}
