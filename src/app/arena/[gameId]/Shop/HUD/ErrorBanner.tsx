import React from "react";

export function ErrorBanner({
  error,
  setError,
}: {
  error: string | null;
  setError: React.Dispatch<string | null>;
}) {
  if (error == null) return <span></span>;
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-md bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-600 dark:text-red-400"
    >
      <span>{error}</span>
      <button
        onClick={() => setError(null)}
        className="ml-auto font-bold leading-none"
      >
        ✕
      </button>
    </div>
  );
}
