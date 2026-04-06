import { Outlet } from "react-router-dom";
import { useAnalysisData } from "@/hooks/useAnalysisData";
import Header from "./Header";

export default function Layout() {
  const { radiologists } = useAnalysisData();

  return (
    <div className="min-h-screen bg-surface text-content">
      <Header radiologists={radiologists} />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
