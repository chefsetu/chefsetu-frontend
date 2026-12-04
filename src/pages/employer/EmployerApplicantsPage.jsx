import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  FiEye,
  FiCalendar,
  FiFileText,
  FiMail,
  FiPhone,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { documentsApi } from '../../api/documentsApi';
import { extractApiError } from '../../utils/errorHandler';

const APPLICATION_STAGES = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'HIRED',
  'REJECTED',
];

const ROUND_TYPES = [
  'SCREENING',
  'TECHNICAL_CULINARY',
  'CULINARY_TRIAL',
  'OPERATIONS_MANAGER',
  'HR_CULTURE',
  'GM_FINAL',
];

const INTERVIEW_MODES = ['IN_PERSON', 'VIDEO', 'PHONE', 'CULINARY_TRIAL', 'WALK_IN_DRIVE'];

const EmployerApplicantsPage = () => {
  const { selectedCompanyId } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedJobId = searchParams.get('jobId') || '';

  const [myJobs, setMyJobs] = useState([]);
  const [stageFilter, setStageFilter] = useState('');
  const [jobStats, setJobStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Full Candidate Profile & S3 Resume Modal
  const [inspectModal, setInspectModal] = useState({
    open: false,
    loading: false,
    detail: null,
    docs: [],
    notesDraft: '',
    savingNotes: false,
  });

  // Schedule Interview Modal
  const [scheduleApp, setScheduleApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    roundTitle: 'Round 1: Executive Chef Culinary Trial',
    roundType: 'CULINARY_TRIAL',
    interviewMode: 'CULINARY_TRIAL',
    scheduledStartAt: '',
    scheduledEndAt: '',
    timezone: 'Asia/Kolkata',
    meetingLink: '',
    venueAddress: '',
    interviewerName: '',
    interviewerDesignation: '',
    interviewerContact: '',
    candidateInstructions: '',
  });

  useEffect(() => {
    employerApi
      .getMyJobs({ page: 0, size: 50 })
      .then((res) => setMyJobs(res?.content || []))
      .catch(() => {});
  }, []);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const [appsPage, statsRes] = await Promise.allSettled([
        selectedJobId
          ? employerApi.getApplicationsForJob(selectedJobId, {
              status: stageFilter || undefined,
              page: 0,
              size: 40,
            })
          : selectedCompanyId
            ? employerApi.getApplicationsForCompany(selectedCompanyId, {
                status: stageFilter || undefined,
                page: 0,
                size: 40,
              })
            : Promise.resolve({ content: [] }),
        selectedJobId ? employerApi.getJobApplicationStats(selectedJobId) : Promise.resolve(null),
      ]);

      setApplications(appsPage.status === 'fulfilled' ? appsPage.value?.content || [] : []);
      setJobStats(statsRes.status === 'fulfilled' ? statsRes.value : null);
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to load applicants.') });
    } finally {
      setLoading(false);
    }
  }, [selectedJobId, selectedCompanyId, stageFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleJobFilterChange = (jobId) => {
    if (jobId) {
      setSearchParams({ jobId });
    } else {
      setSearchParams({});
    }
  };

  const handleStageChange = async (applicationId, status) => {
    try {
      await employerApi.updateApplicationStatus(applicationId, { status });
      setBanner({ type: 'success', text: `Candidate moved to ${status}.` });
      loadApplications();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to update stage.') });
    }
  };

  const handleInspectCandidate = async (appSummary) => {
    setInspectModal({
      open: true,
      loading: true,
      detail: null,
      docs: [],
      notesDraft: '',
      savingNotes: false,
    });

    try {
      const [detailRes, docsRes] = await Promise.allSettled([
        employerApi.getApplicationDetail(appSummary.id),
        appSummary.jobseekerUserId
          ? documentsApi.getCandidateDocuments(appSummary.jobseekerUserId, { page: 0, size: 10 })
          : Promise.resolve({ content: [] }),
      ]);

      const detail = detailRes.status === 'fulfilled' ? detailRes.value : null;
      const docs =
        docsRes.status === 'fulfilled'
          ? (docsRes.value?.content || []).filter((d) => d.uploadStatus === 'UPLOADED')
          : [];

      setInspectModal({
        open: true,
        loading: false,
        detail,
        docs,
        notesDraft: detail?.employerNotes || '',
        savingNotes: false,
      });
    } catch (err) {
      setInspectModal((prev) => ({ ...prev, open: false, loading: false }));
      setBanner({ type: 'error', text: extractApiError(err, 'Unable to load candidate profile.') });
    }
  };

  const handleSaveNotes = async () => {
    if (!inspectModal.detail?.id) return;
    setInspectModal((prev) => ({ ...prev, savingNotes: true }));
    try {
      const updated = await employerApi.updateEmployerNotes(
        inspectModal.detail.id,
        inspectModal.notesDraft
      );
      setInspectModal((prev) => ({ ...prev, detail: updated, savingNotes: false }));
      setBanner({ type: 'success', text: 'Private recruiter notes saved.' });
    } catch (err) {
      setInspectModal((prev) => ({ ...prev, savingNotes: false }));
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to save notes.') });
    }
  };

  const handleOpenDocument = async (documentId, directUrl) => {
    if (directUrl) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      const res = await documentsApi.getDownloadUrl(documentId);
      if (res?.downloadUrl) window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Unable to open S3 document.') });
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!scheduleApp) return;
    try {
      await employerApi.scheduleInterview({
        applicationId: scheduleApp.id,
        roundTitle: interviewForm.roundTitle,
        roundType: interviewForm.roundType,
        interviewMode: interviewForm.interviewMode,
        scheduledStartAt: new Date(interviewForm.scheduledStartAt).toISOString(),
        scheduledEndAt: new Date(interviewForm.scheduledEndAt).toISOString(),
        timezone: interviewForm.timezone || 'Asia/Kolkata',
        ...(interviewForm.meetingLink ? { meetingLink: interviewForm.meetingLink } : {}),
        ...(interviewForm.venueAddress ? { venueAddress: interviewForm.venueAddress } : {}),
        ...(interviewForm.interviewerName ? { interviewerName: interviewForm.interviewerName } : {}),
        ...(interviewForm.interviewerDesignation
          ? { interviewerDesignation: interviewForm.interviewerDesignation }
          : {}),
        ...(interviewForm.interviewerContact
          ? { interviewerContact: interviewForm.interviewerContact }
          : {}),
        ...(interviewForm.candidateInstructions
          ? { candidateInstructions: interviewForm.candidateInstructions }
          : {}),
      });
      setBanner({ type: 'success', text: `Interview scheduled for ${scheduleApp.candidateName}.` });
      setScheduleApp(null);
      loadApplications();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to schedule interview.') });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Applicants Pipeline ({applications.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Inspect full hospitality profiles, S3 resumes, and schedule culinary trials
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={selectedJobId}
            onChange={(e) => handleJobFilterChange(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold bg-white"
          >
            <option value="">All Company Jobs</option>
            {myJobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.applicationsCount ?? 0})
              </option>
            ))}
          </select>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold bg-white"
          >
            <option value="">All Stages</option>
            {APPLICATION_STAGES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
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

      {/* Job Stage Stats Bar */}
      {jobStats && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { label: 'Applied', val: jobStats.applied },
            { label: 'Review', val: jobStats.underReview },
            { label: 'Shortlisted', val: jobStats.shortlisted },
            { label: 'Interview', val: jobStats.interviewScheduled },
            { label: 'Offered', val: jobStats.offered },
            { label: 'Hired', val: jobStats.hired },
          ].map((s) => (
            <div key={s.label} className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
              <p className="text-[11px] font-bold uppercase text-slate-400">{s.label}</p>
              <p className="text-xl font-black text-slate-900 mt-0.5">{s.val ?? 0}</p>
            </div>
          ))}
        </div>
      )}

      {/* Applicants List */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
          Loading candidates...
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center text-slate-500">
          No applicants found for the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">{app.candidateName}</h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {app.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {app.candidatePrimaryRole || 'Hospitality Professional'} •{' '}
                  {app.candidateExperienceYears ?? 0} yrs exp • {app.candidateCity || 'India'} •{' '}
                  Availability: {app.candidateAvailability || 'N/A'}
                </p>
                <p className="text-xs text-slate-500">
                  Applied for: <strong>{app.jobTitle}</strong>
                  {app.expectedSalaryMonthly
                    ? ` • Expected: ₹${Number(app.expectedSalaryMonthly).toLocaleString('en-IN')}/mo`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleInspectCandidate(app)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl"
                >
                  <FiEye /> Full Profile &amp; Resume
                </button>

                <select
                  value={app.status}
                  onChange={(e) => handleStageChange(app.id, e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-slate-50"
                >
                  {APPLICATION_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setScheduleApp(app)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl"
                >
                  <FiCalendar /> Schedule Trial
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Candidate Profile & S3 Resume Modal */}
      {inspectModal.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectModal((prev) => ({ ...prev, open: false }))}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-6 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-orange-400">
                  Candidate Dossier
                </span>
                <h3 className="text-2xl font-extrabold mt-0.5">
                  {inspectModal.detail?.candidateName || 'Candidate'}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  {inspectModal.detail?.candidatePrimaryRole} • {inspectModal.detail?.jobTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-300 hover:text-white p-1"
              >
                <FiX size={22} />
              </button>
            </div>

            <div className="p-6 bg-slate-50 space-y-5 text-sm">
              {inspectModal.loading || !inspectModal.detail ? (
                <p className="py-10 text-center text-slate-500 animate-pulse">
                  Loading candidate profile &amp; S3 documents...
                </p>
              ) : (
                <>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-slate-700">
                      <FiMail className="text-orange-500" />
                      <span>{inspectModal.detail.candidateEmail || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-700">
                      <FiPhone className="text-orange-500" />
                      <span>{inspectModal.detail.candidatePhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase text-slate-400 block">
                        Experience &amp; City
                      </span>
                      <strong>
                        {inspectModal.detail.candidateExperienceYears ?? 0} yrs •{' '}
                        {inspectModal.detail.candidateCity || 'N/A'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase text-slate-400 block">
                        Expected Salary &amp; Notice
                      </span>
                      <strong>
                        {inspectModal.detail.expectedSalaryMonthly
                          ? `₹${Number(inspectModal.detail.expectedSalaryMonthly).toLocaleString('en-IN')}/mo`
                          : 'Negotiable'}{' '}
                        • {inspectModal.detail.noticePeriodDays ?? 0}d notice
                      </strong>
                    </div>
                  </div>

                  {/* S3 Resumes */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                    <h4 className="font-bold text-slate-900">Resume &amp; S3 Files</h4>
                    <div className="flex flex-wrap gap-2">
                      {inspectModal.detail.resumeDownloadUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenDocument(
                              inspectModal.detail.resumeDocumentId,
                              inspectModal.detail.resumeDownloadUrl
                            )
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white text-xs font-bold rounded-xl"
                        >
                          <FiFileText /> Open Application Resume
                        </button>
                      )}
                      {inspectModal.docs.map((doc) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => handleOpenDocument(doc.id, null)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-800 text-xs font-semibold rounded-xl"
                        >
                          <FiFileText className="text-orange-500" />
                          {doc.title || doc.originalFileName}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Career Summary, Skills, Experience, Education */}
                  {inspectModal.detail.candidateSummary && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-1">Career Summary</h4>
                      <p className="text-slate-600 text-xs leading-relaxed">
                        {inspectModal.detail.candidateSummary}
                      </p>
                    </div>
                  )}

                  {inspectModal.detail.skills?.length > 0 && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200">
                      <h4 className="font-bold text-slate-900 mb-2">Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {inspectModal.detail.skills.map((s) => (
                          <span
                            key={s.id}
                            className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold"
                          >
                            {s.skillName} ({s.proficiencyLevel})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {inspectModal.detail.experiences?.length > 0 && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                      <h4 className="font-bold text-slate-900">Work Experience</h4>
                      {inspectModal.detail.experiences.map((exp) => (
                        <div key={exp.id} className="p-3 rounded-xl bg-slate-50 text-xs">
                          <p className="font-bold text-slate-900">
                            {exp.jobTitle} — {exp.organizationName}
                          </p>
                          <p className="text-slate-500">
                            {exp.location} ({exp.startDate} –{' '}
                            {exp.currentlyWorking ? 'Present' : exp.endDate})
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Private Recruiter Notes */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
                    <label className="block font-bold text-slate-900 text-xs">
                      Private Recruiter Evaluation Notes
                    </label>
                    <textarea
                      rows={2}
                      value={inspectModal.notesDraft}
                      onChange={(e) =>
                        setInspectModal((prev) => ({ ...prev, notesDraft: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
                    />
                    <button
                      type="button"
                      disabled={inspectModal.savingNotes}
                      onClick={handleSaveNotes}
                      className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                    >
                      {inspectModal.savingNotes ? 'Saving...' : 'Save Notes'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {scheduleApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Schedule Interview — {scheduleApp.candidateName}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Round Title *</label>
              <input
                type="text"
                required
                value={interviewForm.roundTitle}
                onChange={(e) => setInterviewForm({ ...interviewForm, roundTitle: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Round Type *</label>
                <select
                  value={interviewForm.roundType}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, roundType: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  {ROUND_TYPES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mode *</label>
                <select
                  value={interviewForm.interviewMode}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, interviewMode: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  {INTERVIEW_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Start Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.scheduledStartAt}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, scheduledStartAt: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">End Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.scheduledEndAt}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, scheduledEndAt: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Meeting Link (for Video/Phone)
              </label>
              <input
                type="url"
                placeholder="[https://meet.google.com/](https://meet.google.com/)..."
                value={interviewForm.meetingLink}
                onChange={(e) =>
                  setInterviewForm({ ...interviewForm, meetingLink: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                On-Site Kitchen / Venue Address
              </label>
              <input
                type="text"
                placeholder="Main Kitchen, Plot 42, Jubilee Hills, Hyderabad"
                value={interviewForm.venueAddress}
                onChange={(e) =>
                  setInterviewForm({ ...interviewForm, venueAddress: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Candidate Instructions
              </label>
              <textarea
                rows={2}
                placeholder="Bring chef whites and knife kit..."
                value={interviewForm.candidateInstructions}
                onChange={(e) =>
                  setInterviewForm({ ...interviewForm, candidateInstructions: e.target.value })
                }
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setScheduleApp(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold"
              >
                Confirm Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmployerApplicantsPage;