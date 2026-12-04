import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { FiCheckCircle, FiAlertCircle, FiArrowRight } from 'react-icons/fi';
import { jobseekerApi } from '../../api/jobseekerApi';
import { extractApiError } from '../../utils/errorHandler';

const HOSPITALITY_CATEGORIES = [
  'CULINARY',
  'BAKERY_PASTRY',
  'FOOD_AND_BEVERAGE',
  'BAR_AND_BEVERAGE',
  'FRONT_OFFICE',
  'HOUSEKEEPING',
  'HOTEL_MANAGEMENT',
  'CATERING',
  'OTHER',
];

const AVAILABILITY_STATUSES = [
  'IMMEDIATE',
  'WITHIN_15_DAYS',
  'WITHIN_30_DAYS',
  'WITHIN_60_DAYS',
  'NOT_AVAILABLE',
];

const EMPLOYMENT_STATUSES = [
  'FRESHER',
  'ACTIVELY_LOOKING',
  'EMPLOYED_OPEN_TO_OFFERS',
  'NOT_LOOKING',
];

const GENDERS = ['MALE', 'FEMALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY'];

const JobseekerProfilePage = () => {
  const { careerProfile, userProfile, reloadCandidateWorkspace } = useOutletContext();
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [savingCareer, setSavingCareer] = useState(false);
  const [savingPersonal, setSavingPersonal] = useState(false);

  const [careerForm, setCareerForm] = useState({
    primaryRoleTitle: '',
    hospitalityCategory: 'CULINARY',
    cuisineSpecialtiesInput: '',
    totalExperienceYears: 1,
    currentCity: 'Hyderabad',
    preferredLocationsInput: 'Hyderabad, Bengaluru',
    currentSalaryMonthly: '',
    expectedSalaryMonthly: '',
    currency: 'INR',
    availabilityStatus: 'IMMEDIATE',
    employmentStatus: 'ACTIVELY_LOOKING',
    willingToRelocate: true,
    openToWork: true,
    summary: '',
  });

  const [personalForm, setPersonalForm] = useState({
    displayName: '',
    headline: '',
    bio: '',
    gender: 'PREFER_NOT_TO_SAY',
    dateOfBirth: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    preferredLanguage: 'English, Hindi',
    linkedinUrl: '',
    portfolioUrl: '',
  });

  useEffect(() => {
    if (careerProfile) {
      setCareerForm({
        primaryRoleTitle: careerProfile.primaryRoleTitle || '',
        hospitalityCategory: careerProfile.hospitalityCategory || 'CULINARY',
        cuisineSpecialtiesInput: (careerProfile.cuisineSpecialties || []).join(', '),
        totalExperienceYears: careerProfile.totalExperienceYears ?? 1,
        currentCity: careerProfile.currentCity || '',
        preferredLocationsInput: (careerProfile.preferredLocations || []).join(', '),
        currentSalaryMonthly: careerProfile.currentSalaryMonthly ?? '',
        expectedSalaryMonthly: careerProfile.expectedSalaryMonthly ?? '',
        currency: careerProfile.currency || 'INR',
        availabilityStatus: careerProfile.availabilityStatus || 'IMMEDIATE',
        employmentStatus: careerProfile.employmentStatus || 'ACTIVELY_LOOKING',
        willingToRelocate: careerProfile.willingToRelocate ?? true,
        openToWork: careerProfile.openToWork ?? true,
        summary: careerProfile.summary || '',
      });
    }
  }, [careerProfile]);

  useEffect(() => {
    if (userProfile) {
      setPersonalForm({
        displayName: userProfile.displayName || userProfile.fullName || '',
        headline: userProfile.headline || '',
        bio: userProfile.bio || '',
        gender: userProfile.gender || 'PREFER_NOT_TO_SAY',
        dateOfBirth: userProfile.dateOfBirth || '',
        city: userProfile.city || '',
        state: userProfile.state || '',
        country: userProfile.country || 'India',
        postalCode: userProfile.postalCode || '',
        preferredLanguage: userProfile.preferredLanguage || '',
        linkedinUrl: userProfile.linkedinUrl || '',
        portfolioUrl: userProfile.portfolioUrl || '',
      });
    }
  }, [userProfile]);

  const handleSaveCareer = async (e) => {
    e.preventDefault();
    setSavingCareer(true);
    setBanner({ type: '', text: '' });
    try {
      await jobseekerApi.upsertMyProfile({
        primaryRoleTitle: careerForm.primaryRoleTitle.trim(),
        hospitalityCategory: careerForm.hospitalityCategory,
        cuisineSpecialties: careerForm.cuisineSpecialtiesInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        totalExperienceYears: Number(careerForm.totalExperienceYears),
        currentCity: careerForm.currentCity.trim() || undefined,
        preferredLocations: careerForm.preferredLocationsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        ...(careerForm.currentSalaryMonthly !== ''
          ? { currentSalaryMonthly: Number(careerForm.currentSalaryMonthly) }
          : {}),
        ...(careerForm.expectedSalaryMonthly !== ''
          ? { expectedSalaryMonthly: Number(careerForm.expectedSalaryMonthly) }
          : {}),
        currency: careerForm.currency || 'INR',
        availabilityStatus: careerForm.availabilityStatus,
        employmentStatus: careerForm.employmentStatus,
        willingToRelocate: Boolean(careerForm.willingToRelocate),
        openToWork: Boolean(careerForm.openToWork),
        summary: careerForm.summary.trim() || undefined,
      });
      setBanner({ type: 'success', text: 'Hospitality career profile saved successfully!' });
      await reloadCandidateWorkspace();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to save career profile.') });
    } finally {
      setSavingCareer(false);
    }
  };

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setSavingPersonal(true);
    setBanner({ type: '', text: '' });
    try {
      await jobseekerApi.upsertMyProfile({
        displayName: personalForm.displayName.trim() || undefined,
        headline: personalForm.headline.trim() || undefined,
        bio: personalForm.bio.trim() || undefined,
        gender: personalForm.gender || undefined,
        dateOfBirth: personalForm.dateOfBirth || undefined,
        city: personalForm.city.trim() || undefined,
        state: personalForm.state.trim() || undefined,
        country: personalForm.country.trim() || undefined,
        postalCode: personalForm.postalCode.trim() || undefined,
        preferredLanguage: personalForm.preferredLanguage.trim() || undefined,
        linkedinUrl: personalForm.linkedinUrl.trim() || undefined,
        portfolioUrl: personalForm.portfolioUrl.trim() || undefined,
      });
      setBanner({ type: 'success', text: 'Personal identity & portfolio links updated!' });
      await reloadCandidateWorkspace();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to save account details.') });
    } finally {
      setSavingPersonal(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Hospitality Career Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Keep your role, cuisines, availability, and salary expectations up to date for recruiters
          </p>
        </div>

        <Link
          to="/jobseeker/dashboard/resume"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
        >
          Manage Resume &amp; Skills <FiArrowRight />
        </Link>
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

      {/* Career Profile Form */}
      <form
        onSubmit={handleSaveCareer}
        className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5"
      >
        <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          Culinary &amp; Hospitality Specialization
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Primary Role Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Executive Sous Chef / Barista / F&B Captain"
              value={careerForm.primaryRoleTitle}
              onChange={(e) => setCareerForm({ ...careerForm, primaryRoleTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Hospitality Category *
            </label>
            <select
              value={careerForm.hospitalityCategory}
              onChange={(e) =>
                setCareerForm({ ...careerForm, hospitalityCategory: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {HOSPITALITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Total Experience (Years) *
            </label>
            <input
              type="number"
              step="0.5"
              min={0}
              max={60}
              required
              value={careerForm.totalExperienceYears}
              onChange={(e) =>
                setCareerForm({ ...careerForm, totalExperienceYears: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current City</label>
            <input
              type="text"
              value={careerForm.currentCity}
              onChange={(e) => setCareerForm({ ...careerForm, currentCity: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Availability Status *
            </label>
            <select
              value={careerForm.availabilityStatus}
              onChange={(e) =>
                setCareerForm({ ...careerForm, availabilityStatus: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {AVAILABILITY_STATUSES.map((a) => (
                <option key={a} value={a}>
                  {a.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Employment Status *
            </label>
            <select
              value={careerForm.employmentStatus}
              onChange={(e) => setCareerForm({ ...careerForm, employmentStatus: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {EMPLOYMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Current Monthly Salary (INR)
            </label>
            <input
              type="number"
              min={0}
              value={careerForm.currentSalaryMonthly}
              onChange={(e) =>
                setCareerForm({ ...careerForm, currentSalaryMonthly: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Expected Monthly Salary (INR)
            </label>
            <input
              type="number"
              min={0}
              value={careerForm.expectedSalaryMonthly}
              onChange={(e) =>
                setCareerForm({ ...careerForm, expectedSalaryMonthly: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Cuisine Specialties (comma-separated)
            </label>
            <input
              type="text"
              placeholder="North Indian, Tandoor, Continental"
              value={careerForm.cuisineSpecialtiesInput}
              onChange={(e) =>
                setCareerForm({ ...careerForm, cuisineSpecialtiesInput: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Preferred Cities (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Hyderabad, Bengaluru, Mumbai"
              value={careerForm.preferredLocationsInput}
              onChange={(e) =>
                setCareerForm({ ...careerForm, preferredLocationsInput: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Professional Summary
          </label>
          <textarea
            rows={3}
            maxLength={3000}
            value={careerForm.summary}
            onChange={(e) => setCareerForm({ ...careerForm, summary: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={careerForm.openToWork}
              onChange={(e) => setCareerForm({ ...careerForm, openToWork: e.target.checked })}
            />
            Actively Open to Opportunities
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={careerForm.willingToRelocate}
              onChange={(e) =>
                setCareerForm({ ...careerForm, willingToRelocate: e.target.checked })
              }
            />
            Willing to Relocate
          </label>
        </div>

        <button
          type="submit"
          disabled={savingCareer}
          className="px-7 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm shadow-sm"
        >
          {savingCareer ? 'Saving Career Profile...' : 'Save Career Profile'}
        </button>
      </form>

      {/* General Account & Portfolio Links */}
      <form
        onSubmit={handleSavePersonal}
        className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5"
      >
        <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
          Personal Identity &amp; Portfolio Links
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Display Name</label>
            <input
              type="text"
              value={personalForm.displayName}
              onChange={(e) => setPersonalForm({ ...personalForm, displayName: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Headline</label>
            <input
              type="text"
              placeholder="Executive Sous Chef | Contemporary Indian & Tandoor"
              value={personalForm.headline}
              onChange={(e) => setPersonalForm({ ...personalForm, headline: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
            <select
              value={personalForm.gender}
              onChange={(e) => setPersonalForm({ ...personalForm, gender: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Preferred Languages
            </label>
            <input
              type="text"
              placeholder="English, Hindi, Telugu"
              value={personalForm.preferredLanguage}
              onChange={(e) =>
                setPersonalForm({ ...personalForm, preferredLanguage: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={personalForm.linkedinUrl}
              onChange={(e) => setPersonalForm({ ...personalForm, linkedinUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Culinary Portfolio URL
            </label>
            <input
              type="url"
              value={personalForm.portfolioUrl}
              onChange={(e) => setPersonalForm({ ...personalForm, portfolioUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingPersonal}
          className="px-7 py-3 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl text-sm transition-colors"
        >
          {savingPersonal ? 'Saving...' : 'Save Personal Details'}
        </button>
      </form>
    </div>
  );
};

export default JobseekerProfilePage;