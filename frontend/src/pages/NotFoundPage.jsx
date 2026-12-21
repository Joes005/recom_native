import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center space-y-4 max-w-md">
        <Compass className="h-12 w-12 text-primary mx-auto" />
        <h1 className="text-3xl font-bold text-slate-900">404 — Page Not Found</h1>
        <p className="text-sm text-slate-600">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
