import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await currentUser();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-lime-400 rounded-xl flex items-center justify-center">
              <span className="text-black font-bold text-sm">FT</span>
            </div>
            <span className="font-semibold">AI Fashion Twin</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded-full border border-zinc-800">
              <span className="text-zinc-400 text-sm">Credits:</span>
              <span className="text-lime-400 font-semibold">5</span>
            </div>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-3xl font-bold mb-2">
            Welcome, {user?.firstName || "Creator"}
          </h1>
          <p className="text-zinc-400">
            Create your digital twin and start generating professional photoshoots.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Create Twin Card */}
          <Link
            href="/dashboard/twin/create"
            className="group p-6 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-lime-400/50 transition-colors"
          >
            <div className="w-12 h-12 bg-lime-400/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-lime-400/20 transition-colors">
              <svg
                className="w-6 h-6 text-lime-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Create Your Twin</h3>
            <p className="text-zinc-400 text-sm">
              Upload 10-20 photos to train your AI digital twin
            </p>
          </Link>

          {/* Generate Photoshoot Card */}
          <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl opacity-50 cursor-not-allowed">
            <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-zinc-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Generate Photoshoot</h3>
            <p className="text-zinc-500 text-sm">
              Create your twin first to unlock photoshoots
            </p>
          </div>

          {/* Gallery Card */}
          <div className="p-6 bg-zinc-900/50 border border-zinc-800 rounded-2xl opacity-50 cursor-not-allowed">
            <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-zinc-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold mb-2">Your Gallery</h3>
            <p className="text-zinc-500 text-sm">
              No photos yet — generate your first shoot
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
