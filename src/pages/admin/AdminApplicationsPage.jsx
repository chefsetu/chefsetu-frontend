import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiEye, FiFileText, FiMail, FiPhone, FiX } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import { documentsApi } from '../../api/documentsApi';
import { extractApiError } from '../../utils/errorHandler';

const STAGES = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'HIRED',
  'REJECTED',
  'WITHDRAWN',
];

const AdminApplicationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const jobIdParam = searchParams.get('jobId') || '';

  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState('');

  const [modal, setModal] = useState({
    open: false,
    loading: false,
    detail: null,
    nextStatus: '',
    remarks: '',
    rejectionReason: '',
    notifyCandidate: true,
    saving: false,
  });

  useEffect(() => {
    adminApi
      .searchJobs({ page: 0, size: 100 })
      .then((res) => setJobs(res?.content || []))
      .catch(() => {});
  }, []);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const pageData = jobIdParam
        ? await adminApi.getAdminJobApplications(jobIdParam, {
            status: statusFilter || undefined,
            page: 0,
            size: 40,
          })
        : await adminApi.searchAdminApplications({
            status: statusFilter || undefined,
            page: 0,
            size: 40,
          });
      setApplications(pageData?.content || []);
    } catch (err) {
      setBanner(extractApiError(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [jobIdParam, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleOpenDetail = async (applicationId) => {
    setModal({
      open: true,
      loading: true,
      detail: null,
      nextStatus: '',
      remarks: '',
      rejectionReason: '',
      notifyCandidate: true,
      saving: false,
    });
    try {
      const detail = await adminApi.getAdminApplicationDetail(applicationId);
      setModal({
        open: true,
        loading: false,
        detail,
        nextStatus: detail?.status || 'UNDER_REVIEW',
        remarks: '',
        rejectionReason: detail?.rejectionReason || '',
        notifyCandidate: true,
        saving: false,
      });
    } catch (err) {
      setModal((prev) => ({ ...prev, open: false, loading: false }));
      setBanner(extractApiError(err, 'Failed to load application details.'));
    }
  };

  const handleStatusOverride = async (e) => {
    e.preventDefault();
    if (!modal.detail?.id) return;
    setModal((prev) => ({ ...prev, saving: true }));
    try {
      const updated = await adminApi.overrideApplicationStatus(modal.detail.id, {
        status: modal.nextStatus,
        remarks: modal.remarks.trim() || undefined,
        rejectionReason:
          modal.nextStatus === 'REJECTED' ? modal.rejectionReason.trim() || undefined : undefined,
        notifyCandidate: Boolean(modal.notifyCandidate),
      });
      setModal((prev) => ({ ...prev, detail: updated, remarks: '', saving: false }));
      setBanner(`Application status updated to ${updated.status}.`);
      loadApplications();
    } catch (err) {
      setModal((prev) => ({ ...prev, saving: false }));
      setBanner(extractApiError(err, 'Failed to update status.'));
    }
  };

  const openResume = async (documentId, directUrl) => {
    if (directUrl) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!documentId) return;
    const res = await documentsApi.getDownloadUrl(documentId);
    if (res?.downloadUrl) window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Platform Applications ({applications.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review candidate applications, download S3 resumes, and advance recruitment stages
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={jobIdParam}
            onChange={(e) =>
              e.target.value ? setSearchParams({ jobId: e.target.value }) : setSearchParams({})
            }
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white"
          >
            <option value="">All Jobs</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.company?.name})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white"
          >
            <option value="">All Stages</option>
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm font-medium">
          {banner}
        </div>
      )}

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
          Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center text-slate-500">
          No applications match the selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900">{app.candidateName}</h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {app.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  <strong>{app.jobTitle}</strong> at {app.companyName} • Exp:{' '}
                  {app.candidateExperienceYears ?? 0} yrs • {app.candidateCity || 'N/A'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleOpenDetail(app.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
              >
                <FiEye /> Inspect &amp; Update Stage
              </button>
            </div>
          ))}
        </div>
      )}

      {modal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModal((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-orange-400">
                  Admin Application Review
                </span>
                <h3 className="text-xl font-extrabold mt-0.5">
                  {modal.detail?.candidateName || 'Candidate'}
                </h3>
                <p className="text-xs text-slate-300">
                  {modal.detail?.jobTitle} • {modal.detail?.companyName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              {modal.loading || !modal.detail ? (
                <p className="py-8 text-center text-slate-500">Loading details...</p>
              ) : (
                <>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <FiMail className="text-orange-500" />
                      <span>{modal.detail.candidateEmail}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiPhone className="text-orange-500" />
                      <span>{modal.detail.candidatePhone || 'N/A'}</span>
                    </div>
                  </div>

                  {(modal.detail.resumeDownloadUrl || modal.detail.resumeDocumentId) && (
                    <button
                      type="button"
                      onClick={() =>
                        openResume(modal.detail.resumeDocumentId, modal.detail.resumeDownloadUrl)
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 text-white text-xs font-bold rounded-xl"
                    >
                      <FiFileText /> Download S3 Resume
                    </button>
                  )}

                  <form
                    onSubmit={handleStatusOverride}
                    className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
                  >
                    <h4 className="font-extrabold text-slate-900">Advance Application Stage</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={modal.nextStatus}
                        onChange={(e) =>
                          setModal((prev) => ({ ...prev, nextStatus: e.target.value }))
                        }
                        className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={modal.notifyCandidate}
                          onChange={(e) =>
                            setModal((prev) => ({ ...prev, notifyCandidate: e.target.checked }))
                          }
                        />
                        Notify Candidate
                      </label>
                    </div>

                    <input
                      type="text"
                      placeholder="Remarks for candidate timeline..."
                      value={modal.remarks}
                      onChange={(e) => setModal((prev) => ({ ...prev, remarks: e.target.value }))}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs"
                    />

                    <button
                      type="submit"
                      disabled={modal.saving}
                      className="px-5 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl"
                    >
                      {modal.saving ? 'Saving...' : 'Save & Notify Candidate'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApplicationsPage;