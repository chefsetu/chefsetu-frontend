import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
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

const AdminPostJobPage = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    companyId: '',
    title: '',
    jobCategory: 'CULINARY',
    employmentType: 'FULL_TIME',
    shiftType: 'DAY_SHIFT',
    experienceLevel: 'SENIOR_5_10_YRS',
    minExperienceYears: 5,
    maxExperienceYears: 10,
    cuisineTagsInput: 'South Indian, Hyderabadi, Contemporary Indian',
    requiredSkillsInput: 'Multi-Unit Kitchen Operations, Menu Engineering, HACCP',
    description: '',
    responsibilities: '',
    requirements: '',
    benefitsInput: 'Duty Meals, Health Insurance, Performance Bonus',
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
  });

  useEffect(() => {
    adminApi
      .searchCompanies({ page: 0, size: 100 })
      .then((res) => setCompanies(res?.content || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.description.trim().length < 20) {
      setErrorMsg('Job description must be at least 20 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await adminApi.createAdminJob({
        ...(form.companyId ? { companyId: form.companyId } : {}),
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
        publishImmediately: Boolean(form.publishImmediately),
      });

      navigate('/admin/dashboard/jobs');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to publish Admin job.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Post Job Opening as Admin
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Leave Company blank to publish under <strong>ChefSetu Official Hiring</strong>, or assign
          to any hospitality company.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <FiAlertCircle />
          <span>{errorMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Target Company (Optional)
            </label>
            <select
              value={form.companyId}
              onChange={(e) => setForm({ ...form, companyId: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              <option value="">ChefSetu Official Hiring (Default)</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Job Title *</label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={200}
              placeholder="Corporate Executive Chef - South India"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Category *</label>
            <select
              value={form.jobCategory}
              onChange={(e) => setForm({ ...form, jobCategory: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replace(/_/g, ' ')}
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
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, ' ')}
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
              {SHIFT_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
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
              {EXPERIENCE_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Min Exp (Yrs) *
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                required
                value={form.minExperienceYears}
                onChange={(e) => setForm({ ...form, minExperienceYears: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Max Exp (Yrs)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={form.maxExperienceYears}
                onChange={(e) => setForm({ ...form, maxExperienceYears: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">City *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Min Salary / Mo
              </label>
              <input
                type="number"
                min={0}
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
                value={form.maxSalaryMonthly}
                onChange={(e) => setForm({ ...form, maxSalaryMonthly: e.target.value })}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Cuisine Tags</label>
            <input
              type="text"
              value={form.cuisineTagsInput}
              onChange={(e) => setForm({ ...form, cuisineTagsInput: e.target.value })}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Job Description * (min 20 characters)
          </label>
          <textarea
            rows={4}
            required
            minLength={20}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.mealsProvided}
              onChange={(e) => setForm({ ...form, mealsProvided: e.target.checked })}
            />
            Duty Meals
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.accommodationProvided}
              onChange={(e) => setForm({ ...form, accommodationProvided: e.target.checked })}
            />
            Accommodation
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.salaryDisclosed}
              onChange={(e) => setForm({ ...form, salaryDisclosed: e.target.checked })}
            />
            Disclose Salary
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.publishImmediately}
              onChange={(e) => setForm({ ...form, publishImmediately: e.target.checked })}
            />
            Publish Immediately
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm shadow-md"
          >
            <FiCheckCircle />
            {submitting ? 'Publishing...' : 'Publish Job Opening'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminPostJobPage;