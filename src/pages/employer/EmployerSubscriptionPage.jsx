import { useCallback, useEffect, useState } from 'react';
import {
  FiCreditCard,
  FiCheckCircle,
  FiAlertCircle,
  FiUpload,
  FiClock,
  FiBriefcase,
  FiUsers,
  FiTrash2,
  FiSmartphone,
  FiFileText,
  FiCalendar,
  FiArrowRight,
  FiCheck,
} from 'react-icons/fi';
import { subscriptionApi } from '../../api/subscriptionApi';
import { extractApiError } from '../../utils/errorHandler';

/* ------------------------- Static Plan Visual Data ------------------------- */

const STATIC_PLAN_CARDS = [
  {
    key: 'QUARTERLY',
    matchDays: 90,
    matchPrice: 2499,
    displayName: 'Quarterly Plan',
    validityLabel: '90 Days',
    description: 'Ideal for growing your chef hiring needs.',
    pillClass: 'bg-slate-100 text-slate-800',
    badge: null,
    borderClass: 'border-slate-200',
    features: [
      '1 Job Post Activations',
      'Up to 25 Applications',
      '100 Chef Profile Views',
      'Premium Job Posting',
      'Priority Candidate Visibility',
      'Access to Chef Resume Database',
    ],
    ctaLabel: 'Choose Quarterly Plan',
  },
  {
    key: 'HALF_YEARLY',
    matchDays: 180,
    matchPrice: 4499,
    displayName: 'Half-Yearly Plan',
    validityLabel: '180 Days',
    description: 'Best Value for hotels, restaurants & resorts.',
    pillClass: 'bg-orange-50/90 text-slate-900 border border-orange-100',
    badge: { text: 'MOST POPULAR', type: 'popular' },
    borderClass: 'border-orange-500',
    features: [
      '3 Job Post Activations',
      'Up to 50 Applications',
      '250 Chef Profile Views',
      'Premium Job Posting',
      'Priority Candidate Visibility',
      'Access to Chef Resume Database',
      'Multiple Chef Position Requirements',
    ],
    ctaLabel: 'Choose Half-Yearly Plan',
  },
  {
    key: 'ANNUAL',
    matchDays: 365,
    matchPrice: 7999,
    displayName: 'Annual Plan',
    validityLabel: '365 Days',
    description: 'For hotels, resorts & restaurant chains.',
    pillClass: 'bg-slate-100 text-slate-800',
    badge: { text: '★ Great Savings', type: 'savings' },
    borderClass: 'border-slate-200',
    features: [
      '10 Job Post Activations',
      'Up to 500 Applications',
      '1,000 Chef Profile Views',
      'Premium Job Posting',
      'Priority Candidate Visibility',
      'Access to Chef Resume Database',
      'Multiple Chef Position Requirements',
      'Advanced Candidate Search',
      'Dedicated Hiring Support',
      'Job Performance Tracking',
      'Pan-India Chef Recruitment',
      '12 Months Platform Access',
    ],
    ctaLabel: 'Choose Annual Plan',
  },
];

const getPlanVisualConfig = (plan, index) => {
  const days = Number(plan?.validityDays || 0);
  const price = Number(plan?.priceAmount || 0);
  const code = String(plan?.code || '').toUpperCase();
  const name = String(plan?.name || '').toUpperCase();

  const matched =
    STATIC_PLAN_CARDS.find(
      (cfg) =>
        cfg.matchDays === days ||
        cfg.matchPrice === price ||
        code.includes(cfg.key) ||
        name.includes(cfg.key.replace('_', ' '))
    ) || STATIC_PLAN_CARDS[index % STATIC_PLAN_CARDS.length];

  return {
    ...matched,
    displayName: plan?.name || matched.displayName,
    validityDays: days || matched.matchDays,
    validityLabel: `${days || matched.matchDays} Days`,
    priceAmount: price || matched.matchPrice,
  };
};

/* --------------------------------- Page --------------------------------- */

const EmployerSubscriptionPage = () => {
  const [activeTab, setActiveTab] = useState('plans'); // 'plans' | 'my-subscription' | 'payments'
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  // Backend state
  const [statusData, setStatusData] = useState(null);
  const [plans, setPlans] = useState([]);
  const [subHistory, setSubHistory] = useState([]);
  const [payments, setPayments] = useState([]);

  // Checkout & PhonePe QR Payment State
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [uploadedScreenshots, setUploadedScreenshots] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [utrTransactionId, setUtrTransactionId] = useState('');
  const [employerRemarks, setEmployerRemarks] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const loadSubscriptionWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, plansRes, historyRes, paymentsRes] =
        await Promise.allSettled([
          subscriptionApi.getMyStatus(),
          subscriptionApi.getAvailablePlans(),
          subscriptionApi.getMyHistory(),
          subscriptionApi.getMyPayments({ page: 0, size: 20 }),
        ]);

      if (statusRes.status === 'fulfilled') setStatusData(statusRes.value);

      if (plansRes.status === 'fulfilled') {
        const sorted = [...(plansRes.value || [])].sort(
          (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
        );
        setPlans(sorted);
      } else if (plansRes.reason) {
        setBanner({
          type: 'error',
          text: extractApiError(
            plansRes.reason,
            'Unable to load subscription plans.'
          ),
        });
      }

      if (historyRes.status === 'fulfilled') {
        setSubHistory(historyRes.value || []);
      }
      if (paymentsRes.status === 'fulfilled') {
        setPayments(paymentsRes.value?.content || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptionWorkspace();
  }, [loadSubscriptionWorkspace]);

  const handleSelectPlan = (plan, visual) => {
    setSelectedPlan({ ...plan, ...visual });
    setBanner({ type: '', text: '' });
  };

  const handleScreenshotFilesChange = async (e) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length === 0) return;

    setUploadingFiles(true);
    setBanner({ type: '', text: '' });
    try {
      const newlyUploaded =
        await subscriptionApi.uploadPaymentScreenshots(fileList);
      setUploadedScreenshots((prev) => [...prev, ...newlyUploaded]);
      setBanner({
        type: 'success',
        text: `${newlyUploaded.length} payment screenshot(s) uploaded with timestamp verification.`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(
          err,
          'Failed to upload payment screenshot(s).'
        ),
      });
    } finally {
      setUploadingFiles(false);
      e.target.value = '';
    }
  };

  const handleRemoveScreenshot = (id) => {
    setUploadedScreenshots((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmitPaymentRequest = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;

    if (utrTransactionId.trim().length < 6) {
      setBanner({
        type: 'error',
        text: 'UTR / Transaction ID must be at least 6 characters.',
      });
      return;
    }
    if (uploadedScreenshots.length === 0) {
      setBanner({
        type: 'error',
        text: 'Please upload at least one PhonePe payment screenshot before submitting.',
      });
      return;
    }

    setSubmittingPayment(true);
    setBanner({ type: '', text: '' });
    try {
      await subscriptionApi.submitPaymentRequest({
        planId: selectedPlan.id,
        utrTransactionId: utrTransactionId.trim(),
        screenshotIds: uploadedScreenshots.map((s) => s.id),
        employerRemarks: employerRemarks.trim() || undefined,
      });

      setBanner({
        type: 'success',
        text: 'Payment request submitted! Our admin team will verify your UTR & screenshots shortly.',
      });
      setSelectedPlan(null);
      setUploadedScreenshots([]);
      setUtrTransactionId('');
      setEmployerRemarks('');
      await loadSubscriptionWorkspace();
      setActiveTab('payments');
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Could not submit payment request.'),
      });
    } finally {
      setSubmittingPayment(false);
    }
  };

  const activeSub = statusData?.activeSubscription;
  const qrUrl = `${import.meta.env.BASE_URL}phonepe-qr.jpeg`;
  const merchantName = 'ChefSetu';

  return (
    <div className="space-y-8">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Subscription Plans &amp; Hiring Quotas
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upgrade your hiring capacity via PhonePe UPI and track active job
            post &amp; chef view limits
          </p>
        </div>

        {activeSub && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            Active Plan: {activeSub.planName} ({activeSub.daysRemaining ?? 0}{' '}
            days left)
          </div>
        )}
      </div>

      {/* ==================== NOTICES ==================== */}
      {statusData && !statusData.adminApproved && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <strong>Account Approval Pending:</strong>{' '}
          {statusData.approvalStatusMessage ||
            'Your hospitality company must be verified by Admin before activating a subscription.'}
        </div>
      )}

      {statusData?.hasPendingPaymentRequest && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-sm flex items-center gap-2">
          <FiClock className="shrink-0" />
          <span>
            You have a payment request currently under{' '}
            <strong>PENDING VERIFICATION</strong>.
          </span>
        </div>
      )}

      {banner.text && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-2 ${
            banner.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <span className="flex items-center gap-2 font-medium">
            {banner.type === 'error' ? <FiAlertCircle /> : <FiCheckCircle />}
            {banner.text}
          </span>
          <button
            type="button"
            onClick={() => setBanner({ type: '', text: '' })}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ==================== TABS ==================== */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'plans',
            label: 'Subscription Plans & PhonePe Pay',
            icon: FiCreditCard,
          },
          {
            id: 'my-subscription',
            label: 'My Subscription & Quotas',
            icon: FiBriefcase,
          },
          {
            id: 'payments',
            label: `Payment History (${payments.length})`,
            icon: FiFileText,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-400 hover:text-orange-600'
              }`}
            >
              <Icon />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: PLANS & PHONEPE PAYMENT ==================== */}
      {activeTab === 'plans' && (
        <div className="space-y-8">
          {loading ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
              Loading subscription plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
              No active plans available right now. Ensure your employer company
              is approved by Admin.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch pt-3">
              {plans.map((plan, index) => {
                const visual = getPlanVisualConfig(plan, index);
                const isSelected = selectedPlan?.id === plan.id;
                const isPopular = visual.badge?.type === 'popular';

                return (
                  <div
                    key={plan.id}
                    className={`relative bg-white rounded-3xl p-6 sm:p-7 pt-8 flex flex-col justify-between transition-all duration-200 shadow-[0_2px_12px_rgba(15,23,42,0.06)] hover:shadow-[0_8px_25px_rgba(249,115,22,0.12)] border-2 ${
                      isSelected
                        ? 'border-orange-500 ring-4 ring-orange-500/15'
                        : isPopular
                          ? 'border-orange-500'
                          : visual.borderClass
                    }`}
                  >
                    {/* Top Ribbon Badges */}
                    {visual.badge?.type === 'popular' && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-orange-500 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
                        {visual.badge.text}
                      </span>
                    )}

                    {visual.badge?.type === 'savings' && (
                      <span className="absolute top-0 right-0 px-3.5 py-1.5 rounded-tr-[22px] rounded-bl-2xl bg-slate-900 text-white text-[11px] font-bold shadow-sm">
                        {visual.badge.text}
                      </span>
                    )}

                    <div>
                      {/* Calendar Icon + Plan Name + Days */}
                      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                        <div className="relative shrink-0">
                          <div className="w-12 h-12 rounded-2xl bg-slate-900/5 flex items-center justify-center text-slate-900">
                            <FiCalendar size={28} strokeWidth={2.2} />
                          </div>
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-sm">
                            <FiClock size={11} strokeWidth={2.5} />
                          </span>
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                            {visual.displayName}
                          </h3>
                          <p className="text-sm font-medium text-slate-500 mt-0.5">
                            {visual.validityLabel}
                          </p>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-center mb-5">
                        <div className="text-4xl sm:text-[42px] font-black text-slate-900 tracking-tight leading-none">
                          ₹
                          {Number(visual.priceAmount).toLocaleString('en-IN')}
                        </div>
                        <div className="text-sm font-bold text-slate-600 mt-2">
                          / {visual.validityLabel}
                        </div>
                      </div>

                      {/* Description Pill */}
                      <div
                        className={`rounded-xl px-4 py-2.5 text-center text-xs sm:text-[13px] font-semibold leading-snug mb-5 ${visual.pillClass}`}
                      >
                        {visual.description}
                      </div>

                      {/* Static Feature List */}
                      <ul className="space-y-2.5 text-[13px] font-medium text-slate-700">
                        {visual.features.map((feature, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 leading-snug"
                          >
                            <FiCheck
                              size={16}
                              strokeWidth={3}
                              className="text-orange-500 shrink-0 mt-0.5"
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* CTA Button */}
                    <button
                      type="button"
                      disabled={statusData && !statusData.adminApproved}
                      onClick={() => handleSelectPlan(plan, visual)}
                      className={`mt-7 w-full py-3.5 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-md ${
                        isSelected
                          ? 'bg-slate-900 text-white shadow-slate-900/20'
                          : 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/25 active:scale-[0.99]'
                      }`}
                    >
                      <span>
                        {isSelected
                          ? 'Selected — Complete Payment Below'
                          : visual.ctaLabel}
                      </span>
                      <FiArrowRight size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* ==================== PHONEPE QR & CHECKOUT ==================== */}
          {selectedPlan && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border-2 border-orange-500 shadow-lg space-y-6">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
                    PhonePe UPI Payment Verification
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    Pay ₹
                    {Number(selectedPlan.priceAmount).toLocaleString('en-IN')}{' '}
                    for {selectedPlan.displayName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Change Plan
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: PhonePe QR Code Box */}
                <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-6 border border-slate-200 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
                    <FiSmartphone /> Scan &amp; Pay via PhonePe / UPI
                  </div>

                  <img
                    src={qrUrl}
                    alt="ChefSetu PhonePe QR Code"
                    onError={(e) => {
                      console.error(
                        'QR image failed to load:',
                        e.currentTarget.src
                      );
                    }}
                    className="w-56 h-56 mx-auto object-contain rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
                  />

                  <p className="text-sm font-bold text-slate-900">
                    {merchantName}
                  </p>
                  <p className="text-xs text-slate-600">
                    Amount:{' '}
                    <strong>
                      ₹
                      {Number(selectedPlan.priceAmount).toLocaleString('en-IN')}
                    </strong>{' '}
                    ({selectedPlan.validityLabel} Validity)
                  </p>
                </div>

                {/* Right: Multi-Screenshot Upload & UTR Form */}
                <form
                  onSubmit={handleSubmitPaymentRequest}
                  className="lg:col-span-7 space-y-5"
                >
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      Step 1: Upload Payment Screenshot(s) *
                    </label>
                    <label className="flex flex-col items-center justify-center gap-1.5 w-full p-5 border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-2xl cursor-pointer bg-slate-50/70 transition-colors">
                      <FiUpload className="w-6 h-6 text-orange-500" />
                      <span className="text-sm font-bold text-slate-800">
                        {uploadingFiles
                          ? 'Uploading screenshots to AWS S3...'
                          : 'Click to select one or multiple screenshots'}
                      </span>
                      <span className="text-xs text-slate-500">
                        PNG, JPG, WEBP supported • Individual upload timestamps
                        are recorded
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploadingFiles}
                        onChange={handleScreenshotFilesChange}
                        className="hidden"
                      />
                    </label>

                    {/* Uploaded Screenshots Preview */}
                    {uploadedScreenshots.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {uploadedScreenshots.map((shot) => (
                          <div
                            key={shot.id}
                            className="p-3 rounded-xl border border-slate-200 bg-white flex items-center gap-3"
                          >
                            {shot.previewUrl && (
                              <a
                                href={shot.previewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="shrink-0"
                              >
                                <img
                                  src={shot.previewUrl}
                                  alt={shot.originalFileName}
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                                />
                              </a>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {shot.originalFileName}
                              </p>
                              <p className="text-[11px] text-emerald-700 font-medium">
                                Uploaded:{' '}
                                {new Date(shot.uploadedAt).toLocaleString()}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveScreenshot(shot.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="Remove screenshot"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      Step 2: PhonePe / UPI UTR Transaction ID *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={6}
                      maxLength={100}
                      placeholder="e.g. 435120987654"
                      value={utrTransactionId}
                      onChange={(e) => setUtrTransactionId(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      Remarks{' '}
                      <span className="text-slate-400 font-normal">
                        (Optional)
                      </span>
                    </label>
                    <input
                      type="text"
                      maxLength={500}
                      placeholder="Paid via PhonePe UPI for hiring chefs"
                      value={employerRemarks}
                      onChange={(e) => setEmployerRemarks(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingPayment || uploadingFiles}
                    className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md transition-colors cursor-pointer"
                  >
                    {submittingPayment
                      ? 'Submitting Payment Request...'
                      : 'Submit Payment Request for Verification'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: MY SUBSCRIPTION & QUOTAS ==================== */}
      {activeTab === 'my-subscription' && (
        <div className="space-y-6">
          {activeSub ? (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                    Active Subscription
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                    {activeSub.planName} ({activeSub.planCode})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Valid from{' '}
                    {new Date(activeSub.startsAt).toLocaleDateString()} to{' '}
                    <strong>
                      {new Date(activeSub.expiresAt).toLocaleDateString()}
                    </strong>{' '}
                    ({activeSub.daysRemaining ?? 0} days remaining)
                  </p>
                </div>

                <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold w-fit">
                  {activeSub.status}
                </span>
              </div>

              {/* Usage Quotas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>JOB POSTING QUOTA</span>
                    <span>
                      {activeSub.usedJobPosts} / {activeSub.maxJobPosts} Used (
                      {activeSub.remainingJobPosts} left)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-orange-500"
                      style={{
                        width: `${
                          activeSub.maxJobPosts > 0
                            ? Math.min(
                                100,
                                (activeSub.usedJobPosts /
                                  activeSub.maxJobPosts) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-600">
                    <span>CHEF PROFILE VIEW QUOTA</span>
                    <span>
                      {activeSub.usedChefProfileViews} /{' '}
                      {activeSub.maxChefProfileViews} Viewed (
                      {activeSub.remainingChefProfileViews} left)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-slate-900"
                      style={{
                        width: `${
                          activeSub.maxChefProfileViews > 0
                            ? Math.min(
                                100,
                                (activeSub.usedChefProfileViews /
                                  activeSub.maxChefProfileViews) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3">
              <p className="text-slate-700 font-bold">
                No Active Subscription Found
              </p>
              <p className="text-xs text-slate-500">
                Select a plan from the Plans tab to unlock job posting and chef
                profile viewing quotas.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('plans')}
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Choose a Plan
              </button>
            </div>
          )}

          {/* Subscription History */}
          {subHistory.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Subscription History ({subHistory.length})
              </h3>
              {subHistory.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <strong className="text-slate-900 text-sm">
                      {sub.planName}
                    </strong>{' '}
                    • ₹{Number(sub.priceAmount).toLocaleString('en-IN')} •{' '}
                    {sub.maxJobPosts} Jobs / {sub.maxChefProfileViews} Profile
                    Views
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">
                      {new Date(sub.startsAt).toLocaleDateString()} –{' '}
                      {new Date(sub.expiresAt).toLocaleDateString()}
                    </span>
                    <span className="font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800">
                      {sub.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 3: PAYMENT HISTORY ==================== */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          {payments.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500">
              No payment requests submitted yet.
            </div>
          ) : (
            payments.map((pay) => (
              <div
                key={pay.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-slate-900">
                        {pay.planName} — ₹
                        {Number(pay.amountExpected).toLocaleString('en-IN')}
                      </h3>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          pay.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : pay.status === 'REJECTED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {pay.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      UTR:{' '}
                      <strong className="font-mono">
                        {pay.utrTransactionId}
                      </strong>{' '}
                      • Submitted:{' '}
                      {new Date(pay.submittedAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {pay.adminRemarks && (
                  <p className="text-xs p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
                    <strong>Admin Note:</strong> {pay.adminRemarks}
                  </p>
                )}

                {pay.screenshots?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {pay.screenshots.map((s) => (
                      <a
                        key={s.id}
                        href={s.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 text-xs font-semibold text-slate-700"
                      >
                        <span>{s.originalFileName}</span>
                        <span className="text-[10px] text-slate-400">
                          ({new Date(s.uploadedAt).toLocaleString()})
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerSubscriptionPage;