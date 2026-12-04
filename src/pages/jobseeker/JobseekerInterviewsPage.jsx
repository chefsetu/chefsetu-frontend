import { useCallback, useEffect, useState } from 'react';
import {
  FiCalendar,
  FiMapPin,
  FiVideo,
  FiUser,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { jobseekerApi } from '../../api/jobseekerApi';
import { extractApiError } from '../../utils/errorHandler';

const INTERVIEW_STATUSES = [
  '',
  'SCHEDULED',
  'CONFIRMED',
  'RESCHEDULE_REQUESTED',
  'RESCHEDULED',
  'COMPLETED',
  'NO_SHOW',
  'CANCELLED',
];

const JobseekerInterviewsPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    try {
      const pageData = await jobseekerApi.getMyInterviews({
        status: statusFilter || undefined,
        page: 0,
        size: 30,
      });
      setInterviews(pageData?.content || []);
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to load scheduled interviews.'),
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const handleRespond = async (interviewId, confirmed) => {
    const note = confirmed
      ? 'Confirmed. I will attend on time.'
      : window.prompt('Optional note for reschedule request:') || 'Requesting reschedule.';
    try {
      await jobseekerApi.respondToInterview(interviewId, { confirmed, note });
      setBanner({
        type: 'success',
        text: confirmed
          ? 'Attendance confirmed! The employer has been notified.'
          : 'Reschedule request sent to the employer.',
      });
      loadInterviews();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to submit response.') });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Interviews &amp; Culinary Trials ({interviews.length})
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View meeting links, on-site kitchen reporting instructions, and confirm attendance
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold bg-white"
        >
          <option value="">All Interview Statuses</option>
          {INTERVIEW_STATUSES.filter(Boolean).map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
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
          Loading scheduled interviews...
        </div>
      ) : interviews.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center text-slate-500">
          No interviews or culinary trials scheduled yet.
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <div
              key={iv.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {iv.roundTitle} — {iv.jobTitle}
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {iv.status}
                  </span>
                </div>

                <p className="text-sm font-semibold text-orange-600">{iv.companyName}</p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <FiCalendar className="text-orange-500" />
                    {new Date(iv.scheduledStartAt).toLocaleString()} ({iv.interviewMode})
                  </span>

                  {iv.interviewerName && (
                    <span className="inline-flex items-center gap-1.5">
                      <FiUser className="text-orange-500" />
                      {iv.interviewerName}
                      {iv.interviewerDesignation ? ` (${iv.interviewerDesignation})` : ''}
                    </span>
                  )}
                </div>

                {iv.meetingLink && (
                  <p className="text-xs text-blue-600 flex items-center gap-1.5">
                    <FiVideo />
                    <a
                      href={iv.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold"
                    >
                      Join Meeting / Call Link
                    </a>
                  </p>
                )}

                {iv.venueAddress && (
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <FiMapPin className="text-orange-500 shrink-0" />
                    <span>On-Site Venue: {iv.venueAddress}</span>
                  </p>
                )}

                {iv.candidateInstructions && (
                  <p className="text-xs text-slate-700 bg-orange-50/70 border border-orange-100 p-3 rounded-xl">
                    <strong>Reporting Instructions:</strong> {iv.candidateInstructions}
                  </p>
                )}

                {iv.feedbackNotes && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 p-3 rounded-xl">
                    <strong>Evaluation Result:</strong> {iv.feedbackNotes}
                  </p>
                )}
              </div>

              {(iv.status === 'SCHEDULED' || iv.status === 'RESCHEDULED') && (
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRespond(iv.id, true)}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                  >
                    Confirm Attendance
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRespond(iv.id, false)}
                    className="px-4 py-2.5 border border-slate-300 hover:border-slate-900 text-slate-700 text-xs font-bold rounded-xl"
                  >
                    Request Reschedule
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobseekerInterviewsPage;