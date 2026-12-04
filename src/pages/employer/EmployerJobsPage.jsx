import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiPlusCircle,
  FiUsers,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { formatMonthlySalary } from '../../utils/jobMapper';
import { extractApiError } from '../../utils/errorHandler';

const JOB_STATUSES = ['', 'PUBLISHED', 'DRAFT', 'PAUSED', 'CLOSED', 'EXPIRED'];

const EmployerJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const pageData = await employerApi.getMyJobs({
        status: statusFilter || undefined,
        page: 0,
        size: 50,
      });
      setJobs(pageData?.content || []);
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to load your job postings.'),
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleStatusChange = async (jobId, status) => {
    try {
      await employerApi.updateJobStatus(jobId, status);
      setBanner({ type: 'success', text: `Job status updated to ${status}.` });
      loadJobs();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to update job status.') });
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job posting? (Allowed only if no applications exist)')) {
      return;
    }
    try {
      await employerApi.deleteJob(jobId);
      setBanner({ type: 'success', text: 'Job posting deleted.' });
      loadJobs();
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Cannot delete job (it may already have applicants).'),
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Job Postings ({jobs.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Control job publication status, edit role specifications, and review applicants
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold bg-white"
          >
            <option value="">All Statuses</option>
            {JOB_STATUSES.filter(Boolean).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <Link
            to="/employer/dashboard/post-job"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl shadow-md"
          >
            <FiPlusCircle /> Post New Job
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

      {/* Jobs List */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center text-slate-500">
          Loading your job postings...
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl p-14 border border-slate-200 text-center space-y-4">
          <p className="text-slate-600 font-medium">No job openings found for this filter.</p>
          <Link
            to="/employer/dashboard/post-job"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white font-bold text-sm rounded-xl"
          >
            <FiPlusCircle /> Create First Job Opening
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">{job.title}</h3>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      job.status === 'PUBLISHED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : job.status === 'PAUSED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {job.status}
                  </span>
                  {job.featured && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                      Featured
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600">
                  {job.company?.name} • {job.city} • {job.jobCategory?.replace(/_/g, ' ')} •{' '}
                  {formatMonthlySalary(job)}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <FiUsers className="text-orange-500" />
                    <strong>{job.applicationsCount ?? 0}</strong> Applicants
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FiEye className="text-slate-400" />
                    {job.viewsCount ?? 0} Views
                  </span>
                  <span>{job.openingsCount} Openings</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/employer/dashboard/applicants?jobId=${job.id}`}
                  className="px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Applicants ({job.applicationsCount ?? 0})
                </Link>

                <Link
                  to={`/employer/dashboard/post-job?edit=${job.id}`}
                  className="inline-flex items-center gap-1 px-3.5 py-2 border border-slate-200 hover:border-slate-900 text-slate-700 text-xs font-bold rounded-xl"
                >
                  <FiEdit2 size={13} /> Edit
                </Link>

                <select
                  value={job.status}
                  onChange={(e) => handleStatusChange(job.id, e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-slate-50"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="PAUSED">PAUSED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>

                <button
                  type="button"
                  onClick={() => handleDelete(job.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  title="Delete Job"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerJobsPage;