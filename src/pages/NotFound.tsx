import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="p-8 text-center text-content">
      <h2 className="mb-2 text-xl font-bold">Page Not Found</h2>
      <Link to="/" className="text-[var(--clr-accent)] underline">
        Back to Dashboard
      </Link>
    </div>
  );
}
