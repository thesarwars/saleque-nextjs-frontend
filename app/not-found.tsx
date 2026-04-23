import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-black px-6 text-center">
      <div className="relative mb-8">
        <div className="absolute -inset-4 rounded-full bg-purple-500/20 blur-2xl md:blur-3xl" />
        <h1 className="relative text-8xl font-bold tracking-tighter text-white md:text-9xl">
          404
        </h1>
      </div>

      <div className="max-w-md">
        <h2 className="mb-4 text-2xl font-semibold text-white md:text-3xl">
          Page Not Found
        </h2>
        <p className="mb-10 text-gray-400">
          The page you are looking for doesn&apos;t exist or has been moved to a
          new workspace. Let&apos;s get you back on track.
        </p>

        <Link
          href="/"
          className="group relative inline-flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 p-0.5 font-medium text-white hover:text-white focus:outline-none focus:ring-4 focus:ring-blue-800"
        >
          <span className="relative flex items-center gap-2 rounded-md bg-black px-8 py-3 transition-all duration-75 ease-in group-hover:bg-opacity-0">
            <svg
              className="h-4 w-4 transition-transform group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Dashboard
          </span>
        </Link>
      </div>

      {/* Decorative background elements */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 -left-20 h-96 w-96 rounded-full bg-purple-900/10 blur-[120px]" />
        <div className="absolute bottom-1/4 -right-20 h-96 w-96 rounded-full bg-blue-900/10 blur-[120px]" />
      </div>
    </div>
  );
}
