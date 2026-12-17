import { useEffect, useState } from 'react';
import {
  useNavigate,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom';
import {
  FiCheckCircle,
  FiAlertCircle,
  FiArrowLeft,
  FiEdit3,
  FiSave,
  FiX,
  FiBriefcase,
  FiMapPin,
  FiClock,
  FiDollarSign,
  FiUsers,
  FiCalendar,
  FiTag,
  FiLayers,
  FiCheck,
  FiXCircle,
  FiShield,
  FiGift,
  FiFileText,
  FiExternalLink,
} from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { jobsApi } from '../../api/jobsApi';
import { extractApiError } from '../../utils/errorHandler';

/* ----------------------------- Constants ----------------------------- */

const JOB_CATEGORIES = [
  'CULINARY',
  'BAKERY_PASTRY',
  'FOOD_AND_BEVERAGE',
  'BAR_AND_BEVERAGE',
  'FRONT_OFFICE',
  'HOUSEKEEPING',
  'HOTEL_MANAGEMENT',
  'CATERING',
  'KITCHEN_STEWARDING',
  'OTHER',
];

const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'SEASONAL',
  'INTERNSHIP',
  'EVENT_GIG',
];

const SHIFT_TYPES = [
  'DAY_SHIFT',
  'NIGHT_SHIFT',
  'SPLIT_SHIFT',
  'ROTATIONAL',
  'FLEXIBLE',
];

const EXPERIENCE_LEVELS = [
  'FRESHER',
  'JUNIOR_1_3_YRS',
  'MID_3_5_YRS',
  'SENIOR_5_10_YRS',
  'EXECUTIVE_10_PLUS_YRS',
];

const INITIAL_FORM = {
  companyId: '',
  title: '',
  jobCategory: 'CULINARY',
  employmentType: 'FULL_TIME',
  shiftType: 'SPLIT_SHIFT',
  experienceLevel: 'JUNIOR_1_3_YRS',
  minExperienceYears: 1,
  maxExperienceYears: 3,
  cuisineTagsInput: '',
  requiredSkillsInput: '',
  description: '',
  responsibilities: '',
  requirements: '',
  benefitsInput: 'Duty Meals, Health Insurance',
  accommodationProvided: false,
  mealsProvided: true,
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  workAddress: '',
  minSalaryMonthly: '',
  maxSalaryMonthly: '',
  currency: 'INR',
  salaryDisclosed: true,
  openingsCount: 1,
  applicationDeadline: '',
  publishImmediately: true,
};

/* ----------------------------- Helpers ----------------------------- */

const formatEnum = (value = '') =>
  String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatExperienceLevel = (level = '') => {
  const map = {
    FRESHER: 'Fresher',
    JUNIOR_1_3_YRS: 'Junior (1–3 yrs)',
    MID_3_5_YRS: 'Mid (3–5 yrs)',
    SENIOR_5_10_YRS: 'Senior (5–10 yrs)',
    EXECUTIVE_10_PLUS_YRS: 'Executive (10+ yrs)',
  };
  return map[level] || formatEnum(level);
};

const formatCurrency = (currency = 'INR') => {
  const map = {
    INR: '₹',
    AED: 'AED ',
    USD: '$',
    EUR: '€',
  };
  return map[currency] || '';
};

const formatSalaryRange = (min, max, currency = 'INR', disclosed = true) => {
  if (!disclosed) return 'Not disclosed';
  const symbol = formatCurrency(currency);
  const hasMin = min !== '' && min !== null && min !== undefined;
  const hasMax = max !== '' && max !== null && max !== undefined;

  if (!hasMin && !hasMax) return 'Not specified';

  const fmt = (n) => Number(n).toLocaleString('en-IN');

  if (hasMin && hasMax) return `${symbol}${fmt(min)} – ${symbol}${fmt(max)} / mo`;
  if (hasMin) return `From ${symbol}${fmt(min)} / mo`;
  return `Up to ${symbol}${fmt(max)} / mo`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const parseList = (input = '') =>
  String(input)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const parseLines = (text = '') =>
  String(text)
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

/* ----------------------------- Component ----------------------------- */

const EmployerPostJobPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editJobId = searchParams.get('edit') || '';
  const { companies, selectedCompanyId } = useOutletContext();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editJobId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If editing, start in view mode; if creating, start in edit mode.
  const [isEditing, setIsEditing] = useState(!editJobId);

  // Set selected company for new jobs
  useEffect(() => {
    if (!editJobId && selectedCompanyId) {
      setForm((prev) => ({
        ...prev,
        companyId: prev.companyId || selectedCompanyId,
      }));
    }
  }, [editJobId, selectedCompanyId]);

  // Load job to edit
  useEffect(() => {
    if (!editJobId) {
      setLoadingEdit(false);
      return;
    }

    let cancelled = false;
    setLoadingEdit(true);
    jobsApi
      .getJobById(editJobId)
      .then((job) => {
        if (cancelled || !job) return;
        setForm({
          companyId: job.company?.id || selectedCompanyId || '',
          title: job.title || '',
          jobCategory: job.jobCategory || 'CULINARY',
          employmentType: job.employmentType || 'FULL_TIME',
          shiftType: job.shiftType || 'SPLIT_SHIFT',
          experienceLevel: job.experienceLevel || 'JUNIOR_1_3_YRS',
          minExperienceYears: job.minExperienceYears ?? 1,
          maxExperienceYears: job.maxExperienceYears ?? '',
          cuisineTagsInput: (job.cuisineTags || []).join(', '),
          requiredSkillsInput: (job.requiredSkills || []).join(', '),
          description: job.description || '',
          responsibilities: job.responsibilities || '',
          requirements: job.requirements || '',
          benefitsInput: (job.benefits || []).join(', '),
          accommodationProvided: Boolean(job.accommodationProvided),
          mealsProvided: Boolean(job.mealsProvided),
          city: job.city || '',
          state: job.state || '',
          country: job.country || 'India',
          workAddress: job.workAddress || '',
          minSalaryMonthly: job.minSalaryMonthly ?? '',
          maxSalaryMonthly: job.maxSalaryMonthly ?? '',
          currency: job.currency || 'INR',
          salaryDisclosed: job.salaryDisclosed ?? true,
          openingsCount: job.openingsCount ?? 1,
          applicationDeadline: job.applicationDeadline || '',
          publishImmediately: job.status === 'PUBLISHED',
        });
        setIsEditing(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(
            extractApiError(err, 'Unable to load job details for editing.')
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingEdit(false);
      });

    return () => {
      cancelled = true;
    };
  }, [editJobId, selectedCompanyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.title.trim().length < 3) {
      setErrorMsg('Job title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 20) {
      setErrorMsg('Job description must be at least 20 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const commonPayload = {
        title: form.title.trim(),
        jobCategory: form.jobCategory,
        employmentType: form.employmentType,
        shiftType: form.shiftType,
        experienceLevel: form.experienceLevel,
        minExperienceYears: Number(form.minExperienceYears),
        ...(form.maxExperienceYears !== ''
          ? { maxExperienceYears: Number(form.maxExperienceYears) }
          : {}),
        cuisineTags: parseList(form.cuisineTagsInput),
        requiredSkills: parseList(form.requiredSkillsInput),
        description: form.description.trim(),
        ...(form.responsibilities.trim()
          ? { responsibilities: form.responsibilities.trim() }
          : {}),
        ...(form.requirements.trim()
          ? { requirements: form.requirements.trim() }
          : {}),
        benefits: parseList(form.benefitsInput),
        accommodationProvided: Boolean(form.accommodationProvided),
        mealsProvided: Boolean(form.mealsProvided),
        city: form.city.trim(),
        ...(form.state.trim() ? { state: form.state.trim() } : {}),
        ...(form.country.trim() ? { country: form.country.trim() } : {}),
        ...(form.workAddress.trim()
          ? { workAddress: form.workAddress.trim() }
          : {}),
        ...(form.minSalaryMonthly !== ''
          ? { minSalaryMonthly: Number(form.minSalaryMonthly) }
          : {}),
        ...(form.maxSalaryMonthly !== ''
          ? { maxSalaryMonthly: Number(form.maxSalaryMonthly) }
          : {}),
        currency: form.currency || 'INR',
        salaryDisclosed: Boolean(form.salaryDisclosed),
        openingsCount: Number(form.openingsCount) || 1,
        ...(form.applicationDeadline
          ? { applicationDeadline: form.applicationDeadline }
          : {}),
      };

      if (editJobId) {
        await employerApi.updateJob(editJobId, commonPayload);
      } else {
        await employerApi.createJob({
          ...commonPayload,
          ...(form.companyId ? { companyId: form.companyId } : {}),
          publishImmediately: Boolean(form.publishImmediately),
        });
      }

      navigate('/employer/dashboard/jobs');
    } catch (err) {
      setErrorMsg(
        extractApiError(
          err,
          editJobId ? 'Failed to update job.' : 'Failed to publish job.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    if (!editJobId) {
      // New job → go back to list
      navigate('/employer/dashboard/jobs');
      return;
    }
    // Reload original values and return to view mode
    setErrorMsg('');
    setIsEditing(false);
    setLoadingEdit(true);
    jobsApi
      .getJobById(editJobId)
      .then((job) => {
        if (!job) return;
        setForm({
          companyId: job.company?.id || selectedCompanyId || '',
          title: job.title || '',
          jobCategory: job.jobCategory || 'CULINARY',
          employmentType: job.employmentType || 'FULL_TIME',
          shiftType: job.shiftType || 'SPLIT_SHIFT',
          experienceLevel: job.experienceLevel || 'JUNIOR_1_3_YRS',
          minExperienceYears: job.minExperienceYears ?? 1,
          maxExperienceYears: job.maxExperienceYears ?? '',
          cuisineTagsInput: (job.cuisineTags || []).join(', '),
          requiredSkillsInput: (job.requiredSkills || []).join(', '),
          description: job.description || '',
          responsibilities: job.responsibilities || '',
          requirements: job.requirements || '',
          benefitsInput: (job.benefits || []).join(', '),
          accommodationProvided: Boolean(job.accommodationProvided),
          mealsProvided: Boolean(job.mealsProvided),
          city: job.city || '',
          state: job.state || '',
          country: job.country || 'India',
          workAddress: job.workAddress || '',
          minSalaryMonthly: job.minSalaryMonthly ?? '',
          maxSalaryMonthly: job.maxSalaryMonthly ?? '',
          currency: job.currency || 'INR',
          salaryDisclosed: job.salaryDisclosed ?? true,
          openingsCount: job.openingsCount ?? 1,
          applicationDeadline: job.applicationDeadline || '',
          publishImmediately: job.status === 'PUBLISHED',
        });
      })
      .catch(() => {})
      .finally(() => setLoadingEdit(false));
  };

  if (loadingEdit) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center text-slate-500">
        Loading job posting details...
      </div>
    );
  }

  /* ---------- Derived view data ---------- */
  const companyName =
    companies.find((c) => c.id === form.companyId)?.name || 'Hospitality Property';
  const cuisines = parseList(form.cuisineTagsInput);
  const skills = parseList(form.requiredSkillsInput);
  const benefits = parseList(form.benefitsInput);
  const responsibilityLines = parseLines(form.responsibilities);
  const requirementLines = parseLines(form.requirements);
  const locationLabel =
    [form.city, form.state, form.country].filter(Boolean).join(', ') ||
    'Location not specified';
  const expRange =
    form.maxExperienceYears !== '' && form.maxExperienceYears !== null
      ? `${form.minExperienceYears} – ${form.maxExperienceYears} yrs`
      : `${form.minExperienceYears}+ yrs`;
  const salaryLabel = formatSalaryRange(
    form.minSalaryMonthly,
    form.maxSalaryMonthly,
    form.currency,
    form.salaryDisclosed
  );

  return (
    <div className="space-y-6">
      {/* ============ PAGE HEADER ============ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {editJobId
              ? 'Hospitality Job Opening'
              : 'Post a New Hospitality Job'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isEditing
              ? editJobId
                ? 'Update brigade role requirements, shift pattern, salary & perks'
                : 'Specify brigade role requirements, shift pattern, monthly compensation, and staff perks'
              : 'Review the published job details. Click Edit to update.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/employer/dashboard/jobs')}
          className="inline-flex w-fit items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white hover:border-slate-900 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
        >
          <FiArrowLeft /> Back to My Jobs
        </button>
      </div>

      {/* ============ ERROR BANNER ============ */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <FiAlertCircle className="shrink-0" />
            <span>{errorMsg}</span>
          </span>
          <button
            type="button"
            onClick={() => navigate('/employer/dashboard/subscription')}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer"
          >
            View / Upgrade Plan →
          </button>
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW MODE — READ-ONLY JOB DETAILS                        */}
      {/* ========================================================= */}
      {!isEditing && editJobId && (
        <>
          {/* HERO CARD */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="h-20 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
            </div>

            <div className="px-6 sm:px-8 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Icon overlaps cover */}
                  <div className="relative shrink-0 -mt-10 sm:-mt-12">
                    <div className="p-1 rounded-full bg-white shadow-md">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 text-orange-700 font-extrabold text-2xl flex items-center justify-center border-2 border-white">
                        <FiBriefcase size={32} />
                      </div>
                    </div>
                    {form.publishImmediately ? (
                      <span
                        title="Published"
                        className="absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white shadow bg-emerald-500"
                      />
                    ) : (
                      <span
                        title="Draft"
                        className="absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white shadow bg-amber-500"
                      />
                    )}
                  </div>

                  {/* Title + meta */}
                  <div className="min-w-0 pt-1 sm:pt-4">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      {form.title || 'Untitled Job'}
                    </h2>
                    <p className="text-sm sm:text-base font-bold text-orange-600 mt-0.5">
                      {companyName}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin size={12} className="text-orange-500" />
                        {locationLabel}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1">
                        <FiClock size={12} className="text-orange-500" />
                        {expRange} experience
                      </span>
                    </div>
                  </div>
                </div>

                {/* Edit button */}
                <div className="flex items-center gap-2 pt-2 sm:pt-6">
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
                  >
                    <FiEdit3 size={14} />
                    Edit Job
                  </button>
                </div>
              </div>

              {/* Badges */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700 uppercase tracking-wide">
                  {formatEnum(form.jobCategory)}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700">
                  {formatEnum(form.employmentType)}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700">
                  <FiClock size={11} /> {formatEnum(form.shiftType)}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700">
                  {formatExperienceLevel(form.experienceLevel)}
                </span>
                {form.publishImmediately ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                    <FiCheckCircle size={11} /> Published
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-700">
                    <FiFileText size={11} /> Draft
                  </span>
                )}
                {form.accommodationProvided && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700">
                    <FiMapPin size={11} /> Accommodation
                  </span>
                )}
                {form.mealsProvided && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                    <FiGift size={11} /> Duty Meals
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* QUICK STATS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FiDollarSign size={12} className="text-orange-500" />
                Salary Range
              </span>
              <p className="text-base sm:text-lg font-extrabold text-orange-700 mt-1">
                {salaryLabel}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FiUsers size={12} className="text-orange-500" />
                Openings
              </span>
              <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1">
                {form.openingsCount || 1} positions
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FiBriefcase size={12} className="text-orange-500" />
                Experience
              </span>
              <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1">
                {expRange}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FiCalendar size={12} className="text-orange-500" />
                Apply By
              </span>
              <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1">
                {form.applicationDeadline
                  ? formatDate(form.applicationDeadline)
                  : 'Open'}
              </p>
            </div>
          </div>

          {/* DESCRIPTION SECTION */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <FiFileText size={15} />
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Job Description
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {form.description || (
                <span className="text-slate-400 italic">
                  No description added yet.
                </span>
              )}
            </p>
          </section>

          {/* RESPONSIBILITIES + REQUIREMENTS */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                  <FiCheck size={15} />
                </div>
                <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  Key Responsibilities
                </h2>
              </div>
              {responsibilityLines.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No responsibilities added.
                </p>
              ) : (
                <ul className="space-y-2">
                  {responsibilityLines.map((line, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <FiCheck
                        size={14}
                        className="text-orange-500 mt-0.5 shrink-0"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                  <FiShield size={15} />
                </div>
                <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                  Candidate Requirements
                </h2>
              </div>
              {requirementLines.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  No requirements added.
                </p>
              ) : (
                <ul className="space-y-2">
                  {requirementLines.map((line, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <FiCheck
                        size={14}
                        className="text-slate-500 mt-0.5 shrink-0"
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* CUISINES + SKILLS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                <FiTag size={12} className="text-orange-500" />
                Cuisine Tags
              </span>
              {cuisines.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {cuisines.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-orange-50/70 border border-orange-100 text-xs font-semibold text-orange-800"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not specified</p>
              )}
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                <FiLayers size={12} className="text-orange-500" />
                Required Skills
              </span>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Not specified</p>
              )}
            </section>
          </div>

          {/* BENEFITS + PERKS */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <FiGift size={15} />
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Benefits &amp; Perks
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {benefits.length > 0 ? (
                benefits.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800"
                  >
                    <FiCheck size={12} />
                    {item}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">
                  No benefits added.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs">
                {form.mealsProvided ? (
                  <FiCheckCircle className="text-emerald-500" size={14} />
                ) : (
                  <FiXCircle className="text-slate-300" size={14} />
                )}
                <span className="font-semibold text-slate-700">
                  Duty Meals
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {form.accommodationProvided ? (
                  <FiCheckCircle className="text-emerald-500" size={14} />
                ) : (
                  <FiXCircle className="text-slate-300" size={14} />
                )}
                <span className="font-semibold text-slate-700">
                  Accommodation
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {form.salaryDisclosed ? (
                  <FiCheckCircle className="text-emerald-500" size={14} />
                ) : (
                  <FiXCircle className="text-slate-300" size={14} />
                )}
                <span className="font-semibold text-slate-700">
                  Salary Disclosed
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {form.publishImmediately ? (
                  <FiCheckCircle className="text-emerald-500" size={14} />
                ) : (
                  <FiXCircle className="text-slate-300" size={14} />
                )}
                <span className="font-semibold text-slate-700">
                  Published
                </span>
              </div>
            </div>
          </section>

          {/* WORK LOCATION */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                <FiMapPin size={15} />
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Work Location
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  City / State / Country
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {locationLabel}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Work Address
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {form.workAddress || 'Not specified'}
                </span>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ========================================================= */}
      {/* EDIT MODE — POSTING FORM                                  */}
      {/* ========================================================= */}
      {isEditing && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {!editJobId && companies.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Company / Property
                </label>
                <select
                  value={form.companyId}
                  onChange={(e) =>
                    setForm({ ...form, companyId: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.city})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Job Title *
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={200}
                placeholder="e.g. Executive Sous Chef - Indian & Tandoor"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Hospitality Category *
              </label>
              <select
                value={form.jobCategory}
                onChange={(e) =>
                  setForm({ ...form, jobCategory: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
              >
                {JOB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {formatEnum(cat)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Employment Type *
              </label>
              <select
                value={form.employmentType}
                onChange={(e) =>
                  setForm({ ...form, employmentType: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {formatEnum(type)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Shift Type *
              </label>
              <select
                value={form.shiftType}
                onChange={(e) =>
                  setForm({ ...form, shiftType: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
              >
                {SHIFT_TYPES.map((shift) => (
                  <option key={shift} value={shift}>
                    {formatEnum(shift)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Experience Level *
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) =>
                  setForm({ ...form, experienceLevel: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
              >
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {formatExperienceLevel(lvl)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Min Exp (Years) *
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={50}
                  required
                  value={form.minExperienceYears}
                  onChange={(e) =>
                    setForm({ ...form, minExperienceYears: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Max Exp (Years)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  max={60}
                  value={form.maxExperienceYears}
                  onChange={(e) =>
                    setForm({ ...form, maxExperienceYears: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Openings Count *
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  required
                  value={form.openingsCount}
                  onChange={(e) =>
                    setForm({ ...form, openingsCount: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Application Deadline
                </label>
                <input
                  type="date"
                  value={form.applicationDeadline}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      applicationDeadline: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={form.state}
                  onChange={(e) =>
                    setForm({ ...form, state: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={form.country}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Property / Kitchen Work Address
              </label>
              <input
                type="text"
                maxLength={300}
                placeholder="Plot 42, Jubilee Hills Road No. 36, Hyderabad"
                value={form.workAddress}
                onChange={(e) =>
                  setForm({ ...form, workAddress: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 md:col-span-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Min Salary / Mo
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="35000"
                  value={form.minSalaryMonthly}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      minSalaryMonthly: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Max Salary / Mo
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="55000"
                  value={form.maxSalaryMonthly}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      maxSalaryMonthly: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Currency
                </label>
                <select
                  value={form.currency}
                  onChange={(e) =>
                    setForm({ ...form, currency: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="AED">AED</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Cuisine Tags (comma-separated)
              </label>
              <input
                type="text"
                placeholder="Hyderabadi, North Indian, Tandoor"
                value={form.cuisineTagsInput}
                onChange={(e) =>
                  setForm({ ...form, cuisineTagsInput: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                placeholder="Menu Engineering, HACCP, Food Cost Control"
                value={form.requiredSkillsInput}
                onChange={(e) =>
                  setForm({ ...form, requiredSkillsInput: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Benefits (comma-separated)
              </label>
              <input
                type="text"
                placeholder="Duty Meals, Staff Accommodation, Health Insurance"
                value={form.benefitsInput}
                onChange={(e) =>
                  setForm({ ...form, benefitsInput: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Job Description * (minimum 20 characters)
            </label>
            <textarea
              rows={4}
              required
              minLength={20}
              maxLength={6000}
              placeholder="Describe the kitchen/hotel role, brigade structure, and property standards..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Key Responsibilities (one per line)
              </label>
              <textarea
                rows={4}
                maxLength={4000}
                value={form.responsibilities}
                onChange={(e) =>
                  setForm({ ...form, responsibilities: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Candidate Requirements (one per line)
              </label>
              <textarea
                rows={4}
                maxLength={4000}
                value={form.requirements}
                onChange={(e) =>
                  setForm({ ...form, requirements: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>
          </div>

          {/* Boolean flags */}
          <div className="flex flex-wrap gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.mealsProvided}
                onChange={(e) =>
                  setForm({ ...form, mealsProvided: e.target.checked })
                }
                className="w-4 h-4 accent-orange-500"
              />
              Duty Meals Provided
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.accommodationProvided}
                onChange={(e) =>
                  setForm({
                    ...form,
                    accommodationProvided: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-orange-500"
              />
              Staff Accommodation Provided
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.salaryDisclosed}
                onChange={(e) =>
                  setForm({ ...form, salaryDisclosed: e.target.checked })
                }
                className="w-4 h-4 accent-orange-500"
              />
              Disclose Salary Publicly
            </label>

            {!editJobId && (
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.publishImmediately}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      publishImmediately: e.target.checked,
                    })
                  }
                  className="w-4 h-4 accent-orange-500"
                />
                Publish Immediately
              </label>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100">
            {editJobId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
              >
                <FiX size={15} />
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition-colors cursor-pointer"
            >
              <FiSave size={16} />
              {submitting
                ? editJobId
                  ? 'Saving Changes...'
                  : 'Publishing Job...'
                : editJobId
                ? 'Save Job Updates'
                : 'Submit & Publish Job'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EmployerPostJobPage;