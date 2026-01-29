export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          JobAutoApply
        </h1>
        <p className="text-xl text-center mb-8">
          Automated Job Finder and Auto-Applier Portal
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <a
            href="/auth/login"
            className="block p-6 border rounded-lg hover:bg-gray-100 transition"
          >
            <h2 className="text-2xl font-semibold mb-2">Login →</h2>
            <p className="text-gray-600">Access your account</p>
          </a>
          <a
            href="/auth/register"
            className="block p-6 border rounded-lg hover:bg-gray-100 transition"
          >
            <h2 className="text-2xl font-semibold mb-2">Register →</h2>
            <p className="text-gray-600">Create a new account</p>
          </a>
        </div>
        <div className="mt-12 text-center">
          <h3 className="text-xl font-semibold mb-4">Features</h3>
          <ul className="space-y-2 text-left max-w-xl mx-auto">
            <li>✅ Automated job discovery from multiple sources</li>
            <li>✅ AI-powered resume parsing and matching</li>
            <li>✅ Intelligent auto-apply with form filling</li>
            <li>✅ Custom cover letter generation</li>
            <li>✅ Application tracking dashboard</li>
            <li>✅ Scheduled automation</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
