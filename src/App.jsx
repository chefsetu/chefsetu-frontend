
import { HashRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext.jsx';

import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ApplyModal from './components/ApplyModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Public Pages
import Home from './pages/Home.jsx';
import JobsPage from './pages/JobsPage.jsx';
import CareersPage from './pages/CareersPage.jsx';
import JobSeekersPage from './pages/JobSeekersPage.jsx';
import InterviewPrepPage from './pages/InterviewPrepPage.jsx';
import EmployersPage from './pages/EmployersPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ChefProtectionPage from './pages/ChefProtectionPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsConditionsPage from './pages/TermsConditionsPage.jsx';

// Job Seeker Portal
import JobseekerLayout from './pages/jobseeker/JobseekerLayout.jsx';
import JobseekerProfilePage from './pages/jobseeker/JobseekerProfilePage.jsx';
import JobseekerResumeExperiencePage from './pages/jobseeker/JobseekerResumeExperiencePage.jsx';
import JobseekerApplicationsPage from './pages/jobseeker/JobseekerApplicationsPage.jsx';
import JobseekerInterviewsPage from './pages/jobseeker/JobseekerInterviewsPage.jsx';

// Employer Portal
import EmployerLayout from './pages/employer/EmployerLayout.jsx';
import EmployerOverviewPage from './pages/employer/EmployerOverviewPage.jsx';
import EmployerPostJobPage from './pages/employer/EmployerPostJobPage.jsx';
import EmployerJobsPage from './pages/employer/EmployerJobsPage.jsx';
import EmployerApplicantsPage from './pages/employer/EmployerApplicantsPage.jsx';
import EmployerInterviewsPage from './pages/employer/EmployerInterviewsPage.jsx';
import EmployerCompanyPage from './pages/employer/EmployerCompanyPage.jsx';
import EmployerSubscriptionPage from './pages/employer/EmployerSubscriptionPage.jsx';

// Admin Portal
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminOverviewPage from './pages/admin/AdminOverviewPage.jsx';
import AdminPostJobPage from './pages/admin/AdminPostJobPage.jsx';
import AdminJobsPage from './pages/admin/AdminJobsPage.jsx';
import AdminApplicationsPage from './pages/admin/AdminApplicationsPage.jsx';
import AdminCompaniesPage from './pages/admin/AdminCompaniesPage.jsx';
import AdminUsersDirectoryPage from './pages/admin/AdminUsersDirectoryPage.jsx';
import AdminLogsPage from './pages/admin/AdminLogsPage.jsx';
import AdminSubscriptionsPage from './pages/admin/AdminSubscriptionsPage.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 font-sans flex flex-col">

          {/* Navigation */}
          <Navbar />

          {/* Main Content */}
          <main className="flex-grow">
            <Routes>

              {/* ================= PUBLIC ROUTES ================= */}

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


              {/* ================= JOB SEEKER ROUTES ================= */}

              <Route
                path="/jobseeker/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['JOBSEEKER']}>
                    <JobseekerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<JobseekerProfilePage />} />

                <Route
                  path="resume"
                  element={<JobseekerResumeExperiencePage />}
                />

                <Route
                  path="applications"
                  element={<JobseekerApplicationsPage />}
                />

                <Route
                  path="interviews"
                  element={<JobseekerInterviewsPage />}
                />
              </Route>


              {/* ================= EMPLOYER ROUTES ================= */}

              <Route
                path="/employer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['EMPLOYER']}>
                    <EmployerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<EmployerOverviewPage />} />

                <Route
                  path="post-job"
                  element={<EmployerPostJobPage />}
                />

                <Route
                  path="jobs"
                  element={<EmployerJobsPage />}
                />

                <Route
                  path="applicants"
                  element={<EmployerApplicantsPage />}
                />

                <Route
                  path="interviews"
                  element={<EmployerInterviewsPage />}
                />

                <Route
                  path="company"
                  element={<EmployerCompanyPage />}
                />

                <Route
                  path="subscription"
                  element={<EmployerSubscriptionPage />}
                />
              </Route>


              {/* ================= ADMIN ROUTES ================= */}

              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />

                <Route
                  path="post-job"
                  element={<AdminPostJobPage />}
                />

                <Route
                  path="jobs"
                  element={<AdminJobsPage />}
                />

                <Route
                  path="applications"
                  element={<AdminApplicationsPage />}
                />

                <Route
                  path="companies"
                  element={<AdminCompaniesPage />}
                />

                <Route
                  path="directory"
                  element={<AdminUsersDirectoryPage />}
                />

                <Route
                  path="logs"
                  element={<AdminLogsPage />}
                />

                <Route
                  path="subscriptions"
                  element={<AdminSubscriptionsPage />}
                />
              </Route>


              {/* ================= NOT FOUND ================= */}

              <Route
                path="*"
                element={
                  <div className="min-h-[60vh] flex flex-col items-center justify-center">
                    <h1 className="text-3xl font-bold text-gray-800">
                      404 - Page Not Found
                    </h1>
                    <p className="mt-2 text-gray-500">
                      The page you are looking for does not exist.
                    </p>
                  </div>
                }
              />

            </Routes>
          </main>

          {/* Footer */}
          <Footer />

          {/* Application Modal */}
          <ApplyModal />

          {/* Authentication Modal */}
          <AuthModal />

        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
