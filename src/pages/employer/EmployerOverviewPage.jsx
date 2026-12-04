import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  FiPlusCircle,
  FiBriefcase,
  FiUsers,
  FiCalendar,
  FiArrowRight,
  FiHome,
} from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { useAuth } from '../../context/AuthContext';

const EmployerOverviewPage = () => {
  const { user } = useAuth();
  const { activeCompany, selectedCompanyId, loadingWorkspace } = useOutletContext();

  const [funnel, setFunnel] = useState(null);
  const [recentJobs, setRecentJobs] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [funnelRes, jobsRes, interviewsRes] = await Promise.allSettled([
        employerApi.getHiringFunnel(selectedCompanyId || undefined),
        employerApi.getMyJobs({ page: 0, size: 5 }),
        employerApi.getEmployerInterviews({
          companyId: selectedCompanyId || undefined,
          page: 0,
          size: 5,
        }),
      ]);

      if (funnelRes.status === 'fulfilled') setFunnel(funnelRes.value);
      if (jobsRes.status === 'fulfilled') setRecentJobs(jobsRes.value?.content || []);
      if (interviewsRes.status === 'fulfilled') {
        setUpcomingInterviews(interviewsRes.value?.content || []);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedCompanyId]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Welcome back, {user?.fullName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {activeCompany
              ? `Recruitment overview for ${activeCompany.name} (${activeCompany.city})`
              : 'Set up your hospitality company profile to begin publishing openings'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {!loadingWorkspace && !activeCompany && (
            <Link
              to="/employer/dashboard/company"
              className="inline-flex items-center gap-2 px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl shadow-sm"
            >
              <FiHome /> Setup Company First
            </Link>
          )}
          <Link
            to="/employer/dashboard/post-job"
            className="inline-flex items-center gap-2 px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl shadow-md"
          >
            <FiPlusCircle /> Post New Job
          </Link>
        </div>
      </div>

      {/* Onboarding Prompt if No Company Registered Yet */}
      {!loadingWorkspace && !activeCompany && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-amber-900">
              Complete Your Hospitality Property Setup
            </h3>
            <p className="text-sm text-amber-800 mt-1">
              Register your hotel, restaurant, or cloud kitchen profile so your job postings display
              your brand and verification status.
            </p>
          </div>
          <Link
            to="/employer/dashboard/company"
            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl whitespace-nowrap"
          >
            Register Company →
          </Link>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Published Jobs',
            value: funnel?.publishedJobs ?? 0,
            sub: `${funnel?.totalOpenings ?? 0} total openings`,
            icon: FiBriefcase,
          },
          {
            label: 'Total Applicants',
            value: funnel?.totalApplications ?? 0,
            sub: `${funnel?.totalJobViews ?? 0} job views`,
            icon: FiUsers,
          },
          {
            label: 'Interviews Scheduled',
            value: funnel?.interviewScheduledCount ?? 0,
            sub: `${funnel?.completedInterviews ?? 0} completed`,
            icon: FiCalendar,
          },
          {
            label: 'Candidates Hired',
            value: funnel?.hiredCount ?? 0,
            sub: `${Number(funnel?.applicationToHireRatePercent || 0).toFixed(1)}% conversion`,
            icon: FiPlusCircle,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </span>
                <Icon className="text-orange-500 w-4 h-4" />
              </div>
              <p className="text-3xl font-black text-slate-900">
                {loading ? '—' : kpi.value}
              </p>
              <p className="text-xs text-slate-500">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Stage-by-Stage Recruitment Funnel */}
      {funnel && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900 mb-5">
            Recruitment Pipeline Breakdown
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: 'Applied', count: funnel.appliedCount },
              { label: 'Under Review', count: funnel.underReviewCount },
              { label: 'Shortlisted', count: funnel.shortlistedCount },
              { label: 'Interview', count: funnel.interviewScheduledCount },
              { label: 'Offered', count: funnel.offeredCount },
              { label: 'Hired', count: funnel.hiredCount },
              { label: 'Rejected', count: funnel.rejectedCount },
            ].map((stage) => (
              <div
                key={stage.label}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center"
              >
                <p className="text-[11px] font-bold uppercase text-slate-400">{stage.label}</p>
                <p className="text-2xl font-black text-slate-900 mt-1">{stage.count ?? 0}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Two-Column Activity Preview: Recent Jobs & Upcoming Trials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Job Postings */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Recent Job Postings</h2>
            <Link
              to="/employer/dashboard/jobs"
              className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              View All <FiArrowRight />
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No job openings posted yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">{job.title}</p>
                    <p className="text-xs text-slate-500">
                      {job.city} • {job.applicationsCount ?? 0} applicants • {job.status}
                    </p>
                  </div>
                  <Link
                    to={`/employer/dashboard/applicants?jobId=${job.id}`}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-lg shrink-0 transition-colors"
                  >
                    Applicants
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Scheduled Interviews &amp; Trials
            </h2>
            <Link
              to="/employer/dashboard/interviews"
              className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              Manage All <FiArrowRight />
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No interviews scheduled yet.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((iv) => (
                <div
                  key={iv.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">
                      {iv.candidateName} — {iv.roundTitle}
                    </p>
                    <p className="text-xs text-slate-500">
                      {iv.jobTitle} • {new Date(iv.scheduledStartAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 shrink-0">
                    {iv.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerOverviewPage;