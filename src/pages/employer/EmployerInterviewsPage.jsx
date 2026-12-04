import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FiEdit3, FiAward, FiXCircle, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { extractApiError } from '../../utils/errorHandler';

const INTERVIEW_STATUSES = [
  'SCHEDULED',
  'CONFIRMED',
  'RESCHEDULE_REQUESTED',
  'RESCHEDULED',
  'COMPLETED',
  'NO_SHOW',
  'CANCELLED',
];

const RECOMMENDATIONS = ['STRONG_HIRE', 'HIRE', 'NEXT_ROUND', 'HOLD', 'NO_HIRE'];
const NEXT_STAGES = ['OFFERED', 'HIRED', 'SHORTLISTED', 'REJECTED'];

const EmployerInterviewsPage = () => {
  const { selectedCompanyId } = useOutletContext();
  const [interviews, setInterviews] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState({ type: '', text: '' });

  // Update Status / Link / Notes Modal
  const [statusModal, setStatusModal] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: 'CONFIRMED',
    meetingLink: '',
    venueAddress: '',
    notes: '',
  });

  // Scorecard Modal
  const [scorecardModal, setScorecardModal] = useState(null);
  const [scorecardForm, setScorecardForm] = useState({
    noShow: false,
    culinaryOrDomainRating: 5,
    communicationRating: 4,
    hygienePresentationRating: 5,
    overallRating: 5,
    recommendation: 'STRONG_HIRE',
    feedbackNotes: '',
    nextApplicationStatus: 'OFFERED',
  });

  const loadInterviews = useCallback(async () => {
    setLoading(true);
    try {
      const pageData = await employerApi.getEmployerInterviews({
        companyId: selectedCompanyId || undefined,
        status: statusFilter || undefined,
        page: 0,
        size: 30,
      });
      setInterviews(pageData?.content || []);
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to load interviews.') });
    } finally {
      setLoading(false);
    }
  }, [selectedCompanyId, statusFilter]);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const handleOpenStatusModal = (iv) => {
    setStatusModal(iv);
    setStatusForm({
      status: iv.status || 'CONFIRMED',
      meetingLink: iv.meetingLink || '',
      venueAddress: iv.venueAddress || '',
      notes: iv.candidateInstructions || '',
    });
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusModal) return;
    try {
      await employerApi.updateInterviewStatus(statusModal.id, {
        status: statusForm.status,
        meetingLink: statusForm.meetingLink.trim() || undefined,
        venueAddress: statusForm.venueAddress.trim() || undefined,
        notes: statusForm.notes.trim() || undefined,
      });
      setBanner({ type: 'success', text: `Interview updated to ${statusForm.status}.` });
      setStatusModal(null);
      loadInterviews();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to update interview.') });
    }
  };

  const handleScorecardSubmit = async (e) => {
    e.preventDefault();
    if (!scorecardModal) return;
    try {
      await employerApi.submitInterviewFeedback(scorecardModal.id, {
        noShow: Boolean(scorecardForm.noShow),
        culinaryOrDomainRating: Number(scorecardForm.culinaryOrDomainRating),
        communicationRating: Number(scorecardForm.communicationRating),
        hygienePresentationRating: Number(scorecardForm.hygienePresentationRating),
        overallRating: Number(scorecardForm.overallRating),
        recommendation: scorecardForm.recommendation,
        feedbackNotes: scorecardForm.feedbackNotes.trim() || undefined,
        nextApplicationStatus: scorecardForm.nextApplicationStatus || undefined,
      });
      setBanner({ type: 'success', text: 'Culinary evaluation scorecard submitted.' });
      setScorecardModal(null);
      loadInterviews();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to submit scorecard.') });
    }
  };

  const handleCancelInterview = async (interviewId) => {
    const reason = window.prompt('Enter cancellation reason for candidate:');
    if (!reason) return;
    try {
      await employerApi.cancelInterview(interviewId, reason);
      setBanner({ type: 'success', text: 'Interview round cancelled.' });
      loadInterviews();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Unable to cancel interview.') });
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
            Confirm schedules, update meeting/venue instructions, and submit evaluation scorecards
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold bg-white"
        >
          <option value="">All Interview Statuses</option>
          {INTERVIEW_STATUSES.map((st) => (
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
          No scheduled interviews found. Schedule a round from the Applicants Pipeline page.
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <div
              key={iv.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {iv.candidateName} — {iv.roundTitle}
                  </h3>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                    {iv.status}
                  </span>
                </div>

                <p className="text-sm text-slate-600">
                  {iv.jobTitle} • Mode: <strong>{iv.interviewMode}</strong> •{' '}
                  {new Date(iv.scheduledStartAt).toLocaleString()}
                </p>

                {iv.meetingLink && (
                  <p className="text-xs text-blue-600">
                    Meeting Link:{' '}
                    <a
                      href={iv.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {iv.meetingLink}
                    </a>
                  </p>
                )}

                {iv.venueAddress && (
                  <p className="text-xs text-slate-500">On-Site Venue: {iv.venueAddress}</p>
                )}

                {iv.candidateInstructions && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    Instructions: {iv.candidateInstructions}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenStatusModal(iv)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:border-orange-500 text-slate-800 text-xs font-bold rounded-xl"
                >
                  <FiEdit3 /> Status &amp; Link
                </button>

                <button
                  type="button"
                  onClick={() => setScorecardModal(iv)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  <FiAward /> Scorecard
                </button>

                {iv.status !== 'CANCELLED' && iv.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => handleCancelInterview(iv.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                    title="Cancel Interview"
                  >
                    <FiXCircle size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Status & Link Modal */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleStatusSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Update Interview — {statusModal.candidateName}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status *</label>
              <select
                value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              >
                {INTERVIEW_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Google Meet / Call Link
              </label>
              <input
                type="url"
                value={statusForm.meetingLink}
                onChange={(e) => setStatusForm({ ...statusForm, meetingLink: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                On-Site Venue Address
              </label>
              <input
                type="text"
                value={statusForm.venueAddress}
                onChange={(e) => setStatusForm({ ...statusForm, venueAddress: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Instructions / Notes
              </label>
              <textarea
                rows={3}
                value={statusForm.notes}
                onChange={(e) => setStatusForm({ ...statusForm, notes: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStatusModal(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold"
              >
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Scorecard Modal */}
      {scorecardModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleScorecardSubmit}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Culinary Evaluation Scorecard — {scorecardModal.candidateName}
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Culinary / Domain (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={scorecardForm.culinaryOrDomainRating}
                  onChange={(e) =>
                    setScorecardForm({ ...scorecardForm, culinaryOrDomainRating: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hygiene &amp; HACCP (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={scorecardForm.hygienePresentationRating}
                  onChange={(e) =>
                    setScorecardForm({
                      ...scorecardForm,
                      hygienePresentationRating: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Communication (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={scorecardForm.communicationRating}
                  onChange={(e) =>
                    setScorecardForm({ ...scorecardForm, communicationRating: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Overall Score (1–5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={scorecardForm.overallRating}
                  onChange={(e) =>
                    setScorecardForm({ ...scorecardForm, overallRating: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recommendation *
                </label>
                <select
                  value={scorecardForm.recommendation}
                  onChange={(e) =>
                    setScorecardForm({ ...scorecardForm, recommendation: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  {RECOMMENDATIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Advance Application Stage
                </label>
                <select
                  value={scorecardForm.nextApplicationStatus}
                  onChange={(e) =>
                    setScorecardForm({ ...scorecardForm, nextApplicationStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                >
                  <option value="">Keep Current Stage</option>
                  {NEXT_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Feedback Notes</label>
              <textarea
                rows={3}
                value={scorecardForm.feedbackNotes}
                onChange={(e) =>
                  setScorecardForm({ ...scorecardForm, feedbackNotes: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setScorecardModal(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold"
              >
                Submit Scorecard
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EmployerInterviewsPage;