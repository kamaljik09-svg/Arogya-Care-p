import React, { Suspense } from 'react';
const DevicesPage = React.lazy(() => import('./pages/DevicesPage'));
const PrivacyPage = React.lazy(() => import('./data/PrivacyPage'));
const ToolsPage = React.lazy(() => import('./pages/ToolsPage'));
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const BMIPage = React.lazy(() => import('./pages/BMIPage'));
const WaterTrackerPage = React.lazy(() => import('./pages/WaterTrackerPage'));
const MedicationsPage = React.lazy(() => import('./pages/MedicationsPage'));
const WorkoutPage = React.lazy(() => import('./pages/WorkoutPage'));
const MenstruationPage = React.lazy(() => import('./pages/MenstruationPage'));
const MentalWellnessPage = React.lazy(() => import('./pages/MentalWellnessPage'));
const ReportDecoderPage = React.lazy(() => import('./pages/ReportDecoderPage'));
const AchievementsPage = React.lazy(() => import('./pages/AchievementsPage'));
const HabitTrackerPage = React.lazy(() => import('./pages/HabitTrackerPage'));
const NearbyHospitalsPage = React.lazy(() => import('./pages/NearbyHospitalsPage'));
const AIMoodCompanionPage = React.lazy(() => import('./pages/AIMoodCompanionPage'));
const AIAssistantPage = React.lazy(() => import('./pages/AIAssistantPage'));
const EmergencyContactsPage = React.lazy(() => import('./pages/EmergencyContactsPage'));
const WelcomePage = React.lazy(() => import('./pages/WelcomePage'));
const AIDoctorBookingPage = React.lazy(() => import('./pages/AIDoctorBookingPage'));
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { LanguageProvider } from './contexts/LanguageContext';

import ProtectedRoute from './components/auth/ProtectedRoute';
import PageTransition from './components/common/PageTransition';
import ChatbotIcon from './components/chat/ChatbotIcon';
import GlobalThemeSelector from './components/common/GlobalThemeSelector';

import { ConsentGate, EmergencyLine } from './data/consent';
import { Button, Card, Page } from './ui';

// The blood page belongs to another part. This finds it if present, so the build works either way.
const bloodModules = import.meta.glob<{ default: React.ComponentType }>('./pages/Blood*.tsx', { eager: true });
const BloodPage = Object.values(bloodModules)[0]?.default;
const BloodMissing = () => <Page title="Blood"><Card><p>This page is not available yet. For blood in an emergency, call the hospital or its blood bank.</p><EmergencyLine /></Card></Page>;

// Signed in and has agreed to health data processing.
const Gated = ({ children }: { children: React.ReactNode }) => <ProtectedRoute><ConsentGate><PageTransition>{children}</PageTransition></ConsentGate></ProtectedRoute>;

const AppRoutes: React.FC = () => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  return (
    <>
      <Suspense fallback={<div className="spin-inline" role="status" aria-live="polite"><span className="spin" style={{ width: 28, height: 28 }} /><span>Loading Arogya Care…</span></div>}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public — Landing page (home) */}
          <Route
            path="/"
            element={
              isLoading ? null : user ? (
                localStorage.getItem('arogya_hasSeenWelcome') ? <Navigate to="/dashboard" replace /> : <Navigate to="/welcome" replace />
              ) : <PageTransition><LandingPage /></PageTransition>
            }
          />

          {/* Public — Login / Signup */}
          <Route
            path="/login"
            element={
              isLoading ? null : user ? (
                localStorage.getItem('arogya_hasSeenWelcome') ? <Navigate to="/dashboard" replace /> : <Navigate to="/welcome" replace />
              ) : <PageTransition><LoginPage /></PageTransition>
            }
          />

          {/* Welcome / Onboarding screen */}
          <Route path="/welcome" element={<ProtectedRoute><PageTransition><WelcomePage /></PageTransition></ProtectedRoute>} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <Gated><Dashboard /></Gated>
          } />
          <Route path="/bmi" element={<Gated><BMIPage /></Gated>} />
          <Route path="/water-tracker" element={<Gated><WaterTrackerPage /></Gated>} />
          <Route path="/medications" element={<Gated><MedicationsPage /></Gated>} />
          <Route path="/workout" element={<Gated><WorkoutPage /></Gated>} />
          <Route path="/menstruation" element={<Gated><MenstruationPage /></Gated>} />
          <Route path="/mental-health" element={<Gated><MentalWellnessPage /></Gated>} />
          <Route path="/reports" element={<Gated><ReportDecoderPage /></Gated>} />
          <Route path="/achievements" element={<Gated><AchievementsPage /></Gated>} />
          <Route path="/habit-tracker" element={<Gated><HabitTrackerPage /></Gated>} />
          <Route path="/nearby" element={<ProtectedRoute><PageTransition><NearbyHospitalsPage /></PageTransition></ProtectedRoute>} />
          <Route path="/ai-assistant" element={<Gated><AIAssistantPage /></Gated>} />
          <Route path="/ai-mood-companion" element={<Gated><AIMoodCompanionPage /></Gated>} />
          <Route path="/emergency-contacts" element={<ProtectedRoute><PageTransition><EmergencyContactsPage /></PageTransition></ProtectedRoute>} />
          <Route path="/doctor-booking" element={<Gated><AIDoctorBookingPage /></Gated>} />

          <Route path="/devices" element={<Gated><DevicesPage /></Gated>} />
          <Route path="/blood" element={<Gated>{BloodPage ? <BloodPage /> : <BloodMissing />}</Gated>} />
          {/* Not behind consent: people must be able to download or delete without agreeing. */}
          <Route path="/privacy" element={<ProtectedRoute><PageTransition><PrivacyPage /></PageTransition></ProtectedRoute>} />
          <Route path="/tools" element={<ToolsPage />} />

          {/* Catch-all → redirect to root */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      </Suspense>

      {/* Global floating elements */}
      {user && <ChatbotIcon />}
      <GlobalThemeSelector />
    </>
  );
};

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <Page title="Something went wrong">
        <Card>
          <p className="mb-3">Reload the page. If it keeps happening, try again later.</p>
          <Button onClick={() => window.location.assign('/dashboard')}>Return to dashboard</Button>
          <EmergencyLine />
        </Card>
      </Page>
    );
  }
}

function App() {
  return (
    <AppErrorBoundary>
      <LanguageProvider>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </LanguageProvider>
    </AppErrorBoundary>
  );
}

export default App;
