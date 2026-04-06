import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import Index from "@/pages/Index";
import NotFound from "@/pages/NotFound";
import ProfileView from "@/components/profile/ProfileView";
import ReportView from "@/components/report/ReportView";
import AnalyticsView from "@/components/analytics/AnalyticsView";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Index />} />
          <Route path="/profile/:radiologistId" element={<ProfileView />} />
          <Route path="/report/:radiologistId" element={<ReportView />} />
          <Route path="/analytics" element={<AnalyticsView />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
