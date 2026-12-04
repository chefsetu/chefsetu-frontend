
import { HashRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext.jsx';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';

import ApplyModal from './components/ApplyModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages
import Home from './pages/Home.jsx';
import JobsPage from './pages/JobsPage.jsx';
import CareersPage from './pages/CareersPage.jsx';
import JobSeekersPage from './pages/JobSeekersPage.jsx';
import InterviewPrepPage from './pages/InterviewPrepPage.jsx';
import EmployersPage from './pages/EmployersPage.jsx';
import EmployerDashboard from './pages/EmployerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ChefProtectionPage from './pages/ChefProtectionPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsConditionsPage from './pages/TermsConditionsPage.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />

        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">

          <Navbar />

          <main className="flex-grow">
            <Routes>

              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/employer" element={<EmployersPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/job-seekers" element={<JobSeekersPage />} />
              <Route path="/interview-prep" element={<InterviewPrepPage />} />
              <Route path="/protection" element={<ChefProtectionPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />

              {/* Employer Dashboard */}
              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['EMPLOYER']}>
                    <EmployerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Dashboard */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

            </Routes>
          </main>

          <Footer />

          {/* Global Modals */}
          <ApplyModal />
          <AuthModal />

        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
