import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { jobsApi } from '../../api/jobsApi';
import { extractApiError } from '../../utils/errorHandler';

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

const SHIFT_TYPES = ['DAY_SHIFT', 'NIGHT_SHIFT', 'SPLIT_SHIFT', 'ROTATIONAL', 'FLEXIBLE'];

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

const EmployerPostJobPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editJobId = searchParams.get('edit') || '';
  const { companies, selectedCompanyId } = useOutletContext();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loadingEdit, setLoadingEdit] = useState(Boolean(editJobId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!editJobId && selectedCompanyId) {
      setForm((prev) => ({ ...prev, companyId: prev.companyId || selectedCompanyId }));
    }
  }, [editJobId, selectedCompanyId]);

  // Prefill form when editing an existing job (?edit=<jobId>)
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
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(extractApiError(err, 'Unable to load job details for editing.'));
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
        cuisineTags: form.cuisineTagsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        requiredSkills: form.requiredSkillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: form.description.trim(),
        ...(form.responsibilities.trim() ? { responsibilities: form.responsibilities.trim() } : {}),
        ...(form.requirements.trim() ? { requirements: form.requirements.trim() } : {}),
        benefits: form.benefitsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        accommodationProvided: Boolean(form.accommodationProvided),
        mealsProvided: Boolean(form.mealsProvided),
        city: form.city.trim(),
        ...(form.state.trim() ? { state: form.state.trim() } : {}),
        ...(form.country.trim() ? { country: form.country.trim() } : {}),
        ...(form.workAddress.trim() ? { workAddress: form.workAddress.trim() } : {}),
        ...(form.minSalaryMonthly !== ''
          ? { minSalaryMonthly: Number(form.minSalaryMonthly) }
          : {}),
        ...(form.maxSalaryMonthly !== ''
          ? { maxSalaryMonthly: Number(form.maxSalaryMonthly) }
          : {}),
        currency: form.currency || 'INR',
        salaryDisclosed: Boolean(form.salaryDisclosed),
        openingsCount: Number(form.openingsCount) || 1,
        ...(form.applicationDeadline ? { applicationDeadline: form.applicationDeadline } : {}),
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
        extractApiError(err, editJobId ? 'Failed to update job.' : 'Failed to publish job.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingEdit) {
    return (
      <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center text-slate-500">
        Loading job posting details...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {editJobId ? 'Edit Hospitality Job Opening' : 'Post a New Hospitality Job'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Specify brigade role requirements, shift pattern, monthly compensation, and staff perks
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/employer/dashboard/jobs')}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 bg-white hover:border-slate-900 text-slate-700 text-xs font-bold rounded-xl"
        >
          <FiArrowLeft /> Back to My Jobs
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <FiAlertCircle />
          <span>{errorMsg}</span>
        </div>
      )}

      {errorMsg && (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <FiAlertCircle className="shrink-0" />
          <span>{errorMsg}</span>
        </span>
        <button
          type="button"
          onClick={() => navigate('/employer/dashboard/subscription')}
          className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg"
        >
          View / Upgrade Plan →
        </button>
      </div>
      )}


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
                onChange={(e) => setForm({ ...form, companyId: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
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
            <label className="block text-sm font-semibold text-slate-700 mb-1">Job Title *</label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={200}
              placeholder="e.g. Executive Sous Chef - Indian & Tandoor"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Hospitality Category *
            </label>
            <select
              value={form.jobCategory}
              onChange={(e) => setForm({ ...form, jobCategory: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.replace(/_/g, ' ')}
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
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Shift Type *</label>
            <select
              value={form.shiftType}
              onChange={(e) => setForm({ ...form, shiftType: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {SHIFT_TYPES.map((shift) => (
                <option key={shift} value={shift}>
                  {shift.replace(/_/g, ' ')}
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
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl.replace(/_/g, ' ')}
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
                onChange={(e) => setForm({ ...form, minExperienceYears: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
                onChange={(e) => setForm({ ...form, maxExperienceYears: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
                onChange={(e) => setForm({ ...form, openingsCount: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Application Deadline
              </label>
              <input
                type="date"
                value={form.applicationDeadline}
                onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">City *</label>
            <input
              type="text"
              required
              maxLength={100}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">State</label>
              <input
                type="text"
                maxLength={100}
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Country</label>
              <input
                type="text"
                maxLength={100}
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
              onChange={(e) => setForm({ ...form, workAddress: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Min Salary / Mo
              </label>
              <input
                type="number"
                min={0}
                placeholder="35000"
                value={form.minSalaryMonthly}
                onChange={(e) => setForm({ ...form, minSalaryMonthly: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
                onChange={(e) => setForm({ ...form, maxSalaryMonthly: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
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
              onChange={(e) => setForm({ ...form, cuisineTagsInput: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
              onChange={(e) => setForm({ ...form, requiredSkillsInput: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Benefits (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Duty Meals, Staff Accommodation, Health Insurance"
              value={form.benefitsInput}
              onChange={(e) => setForm({ ...form, benefitsInput: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
              onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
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
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* Boolean Flags */}
        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.mealsProvided}
              onChange={(e) => setForm({ ...form, mealsProvided: e.target.checked })}
              className="rounded text-orange-500"
            />
            Duty Meals Provided
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.accommodationProvided}
              onChange={(e) => setForm({ ...form, accommodationProvided: e.target.checked })}
              className="rounded text-orange-500"
            />
            Staff Accommodation Provided
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.salaryDisclosed}
              onChange={(e) => setForm({ ...form, salaryDisclosed: e.target.checked })}
              className="rounded text-orange-500"
            />
            Disclose Salary Publicly
          </label>

          {!editJobId && (
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.publishImmediately}
                onChange={(e) => setForm({ ...form, publishImmediately: e.target.checked })}
                className="rounded text-orange-500"
              />
              Publish Immediately
            </label>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-8 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition-colors"
          >
            <FiCheckCircle />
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
    </div>
  );
};

export default EmployerPostJobPage;