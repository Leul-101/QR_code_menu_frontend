import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <span className="material-symbols-outlined text-5xl text-outline">
        search_off
      </span>
      <h1 className="font-display text-headline-sm text-on-surface">
        Page not found
      </h1>
      <Link
        to="/"
        className="rounded-lg bg-secondary px-6 py-3 text-body-md font-semibold text-on-secondary"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default NotFoundPage;
