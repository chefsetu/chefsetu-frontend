import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiX, FiCheckCircle, FiAlertCircle, FiSearch } from 'react-icons/fi';
import { jobseekerApi } from '../../api/jobseekerApi';
import { extractApiError } from '../../utils/errorHandler';

const STAGES = [
  '',
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
];

const JobseekerApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [timelineModal, setTimelineModal] = useState({
    open: false,
    loading: false,
    detail: null,
  });

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const pageData = await jobseekerApi.getMyApplications({
        status: statusFilter || undefined,
        page: 0,
        size: 30,
      });
      setApplications(pageData?.content || []);
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to load your job applications.'),
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleViewTimeline = async (applicationId) => {
    setTimelineModal({ open: true, loading: true, detail: null });
    try {
      const detail = await jobseekerApi.getMyApplicationById(applicationId);
      setTimelineModal({ open: true, loading: false, detail });
    } catch (err) {
      setTimelineModal({ open: false, loading: false, detail: null });
      setBanner({ type: 'error', text: extractApiError(err, 'Unable to load application timeline.') });
    }
  };

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await jobseekerApi.withdrawApplication(applicationId, 'Withdrawn by candidate');
      setBanner({ type: 'success', text: 'Application withdrawn.' });
      loadApplications();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Could not withdraw application.') });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Job Applications ({applications.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track real-time hiring decisions, shortlisting updates, and stage timelines
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white"
          >
            <option value="">All Stages</option>
            {STAGES.filter(Boolean).map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl"
          >
            <FiSearch /> Find More Jobs
          </Link>
        </div>
      </div>

      {banner.text && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2 ${
            banner.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {banner.type === 'error' ? <FiAlertCircle /> : <FiCheckCircle />}
          <span>{banner.text}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
          Loading your applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center space-y-4">
          <p className="text-slate-600 font-medium">No applications found for this filter.</p>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white text-xs font-bold rounded-xl"
          >
            Explore Open Roles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">{app.jobTitle}</h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {app.status}
                  </span>
                </div>
                <p className="text-sm font-semibold text-orange-600">{app.companyName}</p>
                <p className="text-xs text-slate-500">
                  Applied on {new Date(app.appliedAt).toLocaleDateString()}
                  {app.expectedSalaryMonthly
                    ? ` • Expected: ₹${Number(app.expectedSalaryMonthly).toLocaleString('en-IN')}/mo`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleViewTimeline(app.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  <FiEye /> Status Timeline
                </button>

                {app.status !== 'WITHDRAWN' && app.status !== 'HIRED' && app.status !== 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => handleWithdraw(app.id)}
                    className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl"
                  >
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Application Timeline Modal */}
      {timelineModal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setTimelineModal({ open: false, loading: false, detail: null })}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-orange-400">
                  Application Progress
                </span>
                <h3 className="text-xl font-extrabold mt-0.5">
                  {timelineModal.detail?.jobTitle || 'Application Details'}
                </h3>
                <p className="text-xs text-slate-300">{timelineModal.detail?.companyName}</p>
              </div>
              <button
                type="button"
                onClick={() => setTimelineModal({ open: false, loading: false, detail: null })}
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-4 text-sm">
              {timelineModal.loading || !timelineModal.detail ? (
                <p className="py-8 text-center text-slate-500">Loading timeline...</p>
              ) : (
                <>
                  {timelineModal.detail.rejectionReason && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                      <strong>Feedback:</strong> {timelineModal.detail.rejectionReason}
                    </div>
                  )}

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                      Stage History
                    </h4>
                    {(timelineModal.detail.timeline || []).map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between gap-2"
                      >
                        <div>
                          <strong className="text-slate-900">{item.toStatus}</strong>
                          {item.remarks && <p className="text-slate-600 mt-0.5">{item.remarks}</p>}
                        </div>
                        <span className="text-slate-400 shrink-0">
                          {new Date(item.changedAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobseekerApplicationsPage;