import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlusCircle } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import { extractApiError } from '../../utils/errorHandler';

const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [banner, setBanner] = useState('');

  const loadJobs = useCallback(async () => {
    try {
      const data = await adminApi.searchJobs({
        keyword: keyword.trim() || undefined,
        page: 0,
        size: 50,
      });
      setJobs(data?.content || []);
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to load platform jobs.'));
    }
  }, [keyword]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleToggleFeatured = async (job) => {
    try {
      await adminApi.moderateJob(job.id, {
        featured: !job.featured,
        reason: !job.featured ? 'Featured by Admin' : 'Unfeatured by Admin',
        notifyEmployer: true,
      });
      setBanner(`Updated featured status for "${job.title}".`);
      loadJobs();
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to toggle featured status.'));
    }
  };

  const handleStatusChange = async (jobId, status) => {
    try {
      await adminApi.moderateJob(jobId, {
        status,
        reason: `Status updated to ${status} by Admin`,
        notifyEmployer: true,
      });
      setBanner(`Job status changed to ${status}.`);
      loadJobs();
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to update status.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Jobs Moderation ({jobs.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pin featured roles, control job visibility, and inspect applicant pipelines
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Filter by title or city..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
          />
          <Link
            to="/admin/dashboard/post-job"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl"
          >
            <FiPlusCircle /> Post Job
          </Link>
        </div>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm font-medium">
          {banner}
        </div>
      )}

      <div className="space-y-3">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">{job.title}</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {job.company?.name} • {job.city} • Status: <strong>{job.status}</strong> •{' '}
                <strong>{job.applicationsCount ?? 0} applicants</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/admin/dashboard/applications?jobId=${job.id}`}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl"
              >
                Applicants ({job.applicationsCount ?? 0})
              </Link>

              <button
                type="button"
                onClick={() => handleToggleFeatured(job)}
                className={`px-3.5 py-2 text-xs font-bold rounded-xl border ${
                  job.featured
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                {job.featured ? 'Featured ★' : 'Pin Featured'}
              </button>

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
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminJobsPage;