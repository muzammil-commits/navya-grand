"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-[#FFF8F5] text-[#292929] flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#FF2B0B]/25 p-6 sm:p-8 text-center shadow-xl space-y-4">
          <h1 className="text-2xl font-bold text-[#FF2B0B]">
            Navya Grand – Temporary Service Issue
          </h1>
          <p className="text-sm text-[#666666]">
            An unexpected server error occurred. Please try reloading the page.
          </p>
          {error?.digest && (
            <p className="text-xs font-mono text-[#FF2B0B]">
              Digest: {error.digest}
            </p>
          )}
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="px-5 py-2.5 rounded-full bg-[#FF2B0B] hover:bg-[#C91D0B] text-white text-sm font-semibold cursor-pointer shadow-sm transition-colors"
            >
              Reload Page
            </button>
            <a
              href="/"
              className="px-5 py-2.5 rounded-full border-2 border-[#FF2B0B] text-[#FF2B0B] hover:bg-[#FFF8F5] text-sm font-bold transition-colors"
            >
              Homepage
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
