import { NavLink, useParams, useNavigate, useLocation } from "react-router-dom";
import { useMemo, useEffect } from "react";
import type { Radiologist } from "@/hooks/useAnalysisData";

interface HeaderProps {
  radiologists: Radiologist[];
}

const SELECTED_RAD_STORAGE_KEY = "selectedRadiologistId";

function readStoredRadiologistId(): string {
  try {
    return localStorage.getItem(SELECTED_RAD_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export default function Header({ radiologists }: HeaderProps) {
  const { radiologistId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const storedRadId = readStoredRadiologistId();

  const effectiveRadId = useMemo(() => {
    if (radiologistId) return radiologistId;
    if (storedRadId && radiologists.some((r) => r.id === storedRadId)) return storedRadId;
    return "";
  }, [radiologistId, storedRadId, radiologists]);

  useEffect(() => {
    if (!radiologistId) return;
    try {
      localStorage.setItem(SELECTED_RAD_STORAGE_KEY, radiologistId);
    } catch {
      // ignore
    }
  }, [radiologistId]);

  const handleRadChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (id) {
      try {
        localStorage.setItem(SELECTED_RAD_STORAGE_KEY, id);
      } catch {
        // ignore
      }
    }

    if (!id) return;

    const path = location.pathname;
    if (path.includes("/report/")) {
      navigate(`/report/${id}`);
    } else {
      navigate(`/profile/${id}`);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 text-sm font-medium rounded-t transition-colors ${
      isActive
        ? "border-b-2 border-[var(--clr-accent)] bg-surface text-content"
        : "text-content-secondary hover:bg-[var(--clr-accent-muted)] hover:text-content"
    }`;

  return (
    <header
      className="border-b border-edge"
      style={{
        background:
          "linear-gradient(135deg, var(--clr-bg-secondary) 0%, var(--clr-bg-primary) 50%, var(--clr-bg-elevated) 100%)",
        borderColor: "var(--clr-highlight)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <h1 className="text-lg font-bold tracking-tight text-content">
          Diagnostic Calibration Dashboard
        </h1>
        <div className="flex items-center gap-3">
          <select
            className="rounded border border-edge bg-[var(--clr-accent-muted)] px-3 py-1.5 text-sm text-content transition-colors hover:border-highlight"
            value={effectiveRadId}
            onChange={handleRadChange}
          >
            <option value="">Select Radiologist...</option>
            {radiologists.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      {/* Nav tabs */}
      <nav className="mx-auto flex max-w-7xl gap-1 px-4 -mb-px">
        <NavLink to="/" end className={navLinkClass}>
          Dashboard
        </NavLink>
        {effectiveRadId && (
          <>
            <NavLink to={`/profile/${effectiveRadId}`} className={navLinkClass}>
              Profile
            </NavLink>
            <NavLink to={`/report/${effectiveRadId}`} className={navLinkClass}>
              Full Report
            </NavLink>
          </>
        )}
        <NavLink to="/analytics" className={navLinkClass}>
          Analytics
        </NavLink>
      </nav>
    </header>
  );
}
