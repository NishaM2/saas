export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <h1 className="text-5xl font-bold mb-6">Welcome to Subscription management</h1>
      <p className="text-lg text-gray-600 max-w-2xl mb-8">
        Simplify your subscriptions, manage plans, and stay on top of your tasks with ease.
      </p>
      <div className="flex gap-4">
        <a
          href="/signup"
          className="px-6 py-3 bg-black text-white rounded-2xl hover:bg-gray-800 transition"
        >
          Signup
        </a>
        <a
          href="/login"
          className="px-6 py-3 bg-gray-200 text-gray-800 rounded-2xl hover:bg-gray-300 transition"
        >
          Login
        </a>
      </div>
    </div>
  )
}
