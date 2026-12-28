import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { ProgressProvider } from './context/ProgressContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { QuestionDetail } from './pages/QuestionDetail';
import { Review } from './pages/Review';
import { LabDetailPage, LabListPage } from './pages/Labs';
import { DrillDetailPage, DrillListPage } from './pages/Drills';
import { MockInterview } from './pages/Mock';
import { SettingsPage } from './pages/Settings';
import { LessonDetail, Roadmap } from './pages/Roadmap';
import { VisualTypeSystem } from './pages/VisualTypeSystem';
import { EmptyState } from './components/ui';

function VisualLessonRedirect() {
  const location = useLocation();
  return (
    <Navigate
      to={`/roadmap/lessons/rust-m5-l1-advanced-type-system${location.search}`}
      replace
    />
  );
}

function NotFound() {
  return (
    <EmptyState
      icon={<Compass size={28} />}
      title="This page is off the bridge"
      action={
        <Link to="/" className="btn btn-primary">
          Return to dashboard
        </Link>
      }
    >
      The route does not exist. Use the navigation to get back to the curriculum.
    </EmptyState>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route path="/visual/rust-m5" element={<VisualLessonRedirect />} />
          <Route
            path="/roadmap/lessons/rust-m5-l1-advanced-type-system"
            element={<VisualTypeSystem />}
          />
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="learn" element={<Navigate to="/" replace />} />
            <Route path="questions/:questionId" element={<QuestionDetail />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="roadmap/lessons/:lessonId/notes" element={<LessonDetail />} />
            <Route path="roadmap/lessons/:lessonId" element={<LessonDetail />} />
            <Route path="review" element={<Review />} />
            <Route path="labs/code" element={<LabListPage kind="code" />} />
            <Route path="labs/code/:labId" element={<LabDetailPage kind="code" />} />
            <Route path="labs/build" element={<LabListPage kind="build" />} />
            <Route path="labs/build/:labId" element={<LabDetailPage kind="build" />} />
            <Route path="drills" element={<DrillListPage />} />
            <Route path="drills/:drillId" element={<DrillDetailPage />} />
            <Route path="mock" element={<MockInterview />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  );
}
