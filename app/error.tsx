"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-black px-6 text-center">
      <div className="relative mb-8">
        <div className="absolute -inset-4 rounded-full bg-red-500/20 blur-2xl md:blur-3xl" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gray-900 border border-gray-800">
          <svg
            className="h-12 w-12 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
      </div>

      <div className="max-w-md">
        <h2 className="mb-4 text-2xl font-semibold text-white md:text-3xl">
          Something went wrong
        </h2>
        <p className="mb-10 text-gray-400">
          We encountered an unexpected error while processing your request. Please
          try refreshing the page or contact support if the issue persists.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-white px-8 py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200 focus:outline-none focus:ring-4 focus:ring-gray-800"
          >
            Try Again
          </button>
          
          <button
            onClick={() => (window.location.href = "/")}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-gray-800 bg-black px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-gray-900 focus:outline-none focus:ring-4 focus:ring-gray-800"
          >
            Return Home
          </button>
        </div>
      </div>

      {/* Decorative background elements */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-red-900/5 blur-[120px]" />
      </div>
    </div>
  );
}
