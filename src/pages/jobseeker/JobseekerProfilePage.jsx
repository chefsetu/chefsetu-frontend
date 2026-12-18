import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  FiCheckCircle,
  FiAlertCircle,
  FiArrowRight,
  FiEdit3,
  FiSave,
  FiX,
  FiBriefcase,
  FiMapPin,
  FiClock,
  FiTag,
  FiUser,
  FiGlobe,
  FiLink,
  FiCheck,
  FiXCircle,
  FiMail,
  FiPhone,
  FiDollarSign,
  FiFileText,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiExternalLink,
  FiTrendingUp,
  FiLayers,
} from 'react-icons/fi';
import { jobseekerApi } from '../../api/jobseekerApi';
import { documentsApi } from '../../api/documentsApi';
import { extractApiError } from '../../utils/errorHandler';

/* ----------------------------- Constants ----------------------------- */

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

const PERSONAL_CACHE_KEY = 'chefsetu_personal_identity_v1';

/* ----------------------------- Helpers ----------------------------- */

const readPersonalCache = () => {
  try {
    const raw = localStorage.getItem(PERSONAL_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const writePersonalCache = (data) => {
  try {
    localStorage.setItem(PERSONAL_CACHE_KEY, JSON.stringify(data || {}));
  } catch {
    // ignore storage errors
  }
};

const formatEnum = (value = '') =>
  String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatSalary = (amount, currency = 'INR') => {
  if (amount === '' || amount === null || amount === undefined) {
    return 'Not specified';
  }
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'Not specified';
  return `₹${num.toLocaleString('en-IN')} / month`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};

const formatFullDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatFileSize = (bytes) => {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'JS';

const getProficiencyStyle = (level = '') => {
  const l = String(level).toUpperCase();
  if (l === 'EXPERT') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (l === 'ADVANCED') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (l === 'INTERMEDIATE') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const pickLatestResume = (docs = []) => {
  const resumes = (docs || []).filter(
    (d) =>
      String(d.documentType || '').toUpperCase() === 'RESUME' &&
      String(d.uploadStatus || '').toUpperCase() === 'UPLOADED'
  );
  if (!resumes.length) return null;
  const sorted = [...resumes].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );
  return sorted[0];
};

/* ----------------------------- Snapshots ----------------------------- */

const getCareerSnapshot = (profile) => ({
  primaryRoleTitle: profile?.primaryRoleTitle || '',
  hospitalityCategory: profile?.hospitalityCategory || 'CULINARY',
  cuisineSpecialtiesInput: Array.isArray(profile?.cuisineSpecialties)
  ? profile.cuisineSpecialties.join(', ')
  : '',
  totalExperienceYears: profile?.totalExperienceYears ?? 0,
  currentCity: profile?.currentCity || profile?.city || '',
  preferredLocationsInput: Array.isArray(profile?.preferredLocations)
  ? profile.preferredLocations.join(', ')
  : '',
  currentSalaryMonthly: profile?.currentSalaryMonthly ?? '',
  expectedSalaryMonthly: profile?.expectedSalaryMonthly ?? '',
  currency: profile?.currency || 'INR',
  availabilityStatus: profile?.availabilityStatus || 'IMMEDIATE',
  employmentStatus: profile?.employmentStatus || 'ACTIVELY_LOOKING',
  willingToRelocate: profile?.willingToRelocate ?? true,
  openToWork: profile?.openToWork ?? true,
  summary: profile?.summary || profile?.bio || '',
});

const getPersonalSnapshot = (profile) => ({
  displayName: profile?.displayName || profile?.fullName || '',
  headline: profile?.headline || profile?.primaryRoleTitle || '',
  bio: profile?.bio || profile?.summary || '',
  gender: profile?.gender || 'PREFER_NOT_TO_SAY',
  dateOfBirth: profile?.dateOfBirth || '',
  city: profile?.city || profile?.currentCity || '',
  state: profile?.state || '',
  country: profile?.country || 'India',
  postalCode: profile?.postalCode || '',
  preferredLanguage: profile?.preferredLanguage || '',
  linkedinUrl: profile?.linkedinUrl || '',
  portfolioUrl: profile?.portfolioUrl || '',
});

const buildCareerPayload = (source = {}) => ({
  primaryRoleTitle:
    (source.primaryRoleTitle || '').trim() || 'Hospitality Professional',
  hospitalityCategory: source.hospitalityCategory || 'OTHER',
  cuisineSpecialties: (source.cuisineSpecialtiesInput || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  totalExperienceYears: Number(source.totalExperienceYears ?? 0),
  currentCity: (source.currentCity || '').trim() || undefined,
  preferredLocations: (source.preferredLocationsInput || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  ...(source.currentSalaryMonthly !== '' &&
  source.currentSalaryMonthly !== null &&
  source.currentSalaryMonthly !== undefined
    ? { currentSalaryMonthly: Number(source.currentSalaryMonthly) }
    : {}),
  ...(source.expectedSalaryMonthly !== '' &&
  source.expectedSalaryMonthly !== null &&
  source.expectedSalaryMonthly !== undefined
    ? { expectedSalaryMonthly: Number(source.expectedSalaryMonthly) }
    : {}),
  currency: source.currency || 'INR',
  availabilityStatus: source.availabilityStatus || 'IMMEDIATE',
  employmentStatus: source.employmentStatus || 'ACTIVELY_LOOKING',
  willingToRelocate: Boolean(source.willingToRelocate),
  openToWork: Boolean(source.openToWork),
  summary: (source.summary || '').trim() || undefined,
});

const buildPersonalPayload = (source = {}) => ({
  displayName: (source.displayName || '').trim() || undefined,
  headline: (source.headline || '').trim() || undefined,
  bio: (source.bio || '').trim() || undefined,
  gender: source.gender || undefined,
  dateOfBirth: source.dateOfBirth || undefined,
  city: (source.city || '').trim() || undefined,
  state: (source.state || '').trim() || undefined,
  country: (source.country || '').trim() || undefined,
  postalCode: (source.postalCode || '').trim() || undefined,
  preferredLanguage: (source.preferredLanguage || '').trim() || undefined,
  linkedinUrl: (source.linkedinUrl || '').trim() || undefined,
  portfolioUrl: (source.portfolioUrl || '').trim() || undefined,
});

const buildMergedProfile = (userProfile, careerProfile) => {
  const cache = readPersonalCache();
  const baseUser = userProfile || {};
  const baseCareer = careerProfile || {};

  return {
    ...baseUser,
    ...baseCareer,
    fullName:
      baseUser.fullName ||
      baseCareer.fullName ||
      baseUser.displayName ||
      '',
    displayName:
      baseUser.displayName ||
      baseUser.fullName ||
      baseCareer.fullName ||
      cache.displayName ||
      '',
    email: baseUser.email || baseCareer.email || '',
    phone: baseUser.phone || baseCareer.phone || '',
    profilePhotoUrl:
      baseUser.profilePhotoUrl || baseCareer.profilePhotoUrl || '',
    headline:
      baseUser.headline ||
      cache.headline ||
      baseCareer.primaryRoleTitle ||
      '',
    bio:
      baseUser.bio ||
      cache.bio ||
      baseCareer.summary ||
      '',
    gender:
      baseUser.gender || cache.gender || 'PREFER_NOT_TO_SAY',
    dateOfBirth: baseUser.dateOfBirth || cache.dateOfBirth || '',
    city:
      baseUser.city ||
      cache.city ||
      baseCareer.currentCity ||
      baseUser.currentCity ||
      '',
    state: baseUser.state || cache.state || '',
    country: baseUser.country || cache.country || 'India',
    postalCode: baseUser.postalCode || cache.postalCode || '',
    preferredLanguage:
      baseUser.preferredLanguage || cache.preferredLanguage || '',
    linkedinUrl: baseUser.linkedinUrl || cache.linkedinUrl || '',
    portfolioUrl: baseUser.portfolioUrl || cache.portfolioUrl || '',
    primaryRoleTitle:
      baseCareer.primaryRoleTitle || baseUser.primaryRoleTitle || '',
    hospitalityCategory:
      baseCareer.hospitalityCategory || baseUser.hospitalityCategory || 'OTHER',
    cuisineSpecialties:
      baseCareer.cuisineSpecialties || baseUser.cuisineSpecialties || [],
    preferredLocations:
      baseCareer.preferredLocations || baseUser.preferredLocations || [],
    currentCity:
      baseCareer.currentCity ||
      baseUser.currentCity ||
      baseUser.city ||
      cache.city ||
      '',
    totalExperienceYears:
      baseCareer.totalExperienceYears ?? baseUser.totalExperienceYears ?? 0,
    currentSalaryMonthly:
      baseCareer.currentSalaryMonthly ?? baseUser.currentSalaryMonthly ?? '',
    expectedSalaryMonthly:
      baseCareer.expectedSalaryMonthly ?? baseUser.expectedSalaryMonthly ?? '',
    currency: baseCareer.currency || baseUser.currency || 'INR',
    availabilityStatus:
      baseCareer.availabilityStatus ||
      baseUser.availabilityStatus ||
      'IMMEDIATE',
    employmentStatus:
      baseCareer.employmentStatus ||
      baseUser.employmentStatus ||
      'ACTIVELY_LOOKING',
    willingToRelocate:
      baseCareer.willingToRelocate ?? baseUser.willingToRelocate ?? true,
    openToWork: baseCareer.openToWork ?? baseUser.openToWork ?? true,
    summary:
      baseCareer.summary || baseUser.summary || baseUser.bio || cache.bio || '',
    profileCompletionPercentage:
      baseCareer.profileCompletionPercentage ??
      baseUser.profileCompletionPercentage ??
      0,
    educations: baseCareer.educations || baseUser.educations || [],
    experiences: baseCareer.experiences || baseUser.experiences || [],
    skills: baseCareer.skills || baseUser.skills || [],
    resumeUrl: baseCareer.resumeUrl || baseUser.resumeUrl || null,
    updatedAt: baseCareer.updatedAt || baseUser.updatedAt || null,
    profileId: baseCareer.profileId || baseUser.profileId || '',
    userId: baseCareer.userId || baseUser.userId || '',
  };
};

/* ----------------------------- Component ----------------------------- */

const JobseekerProfilePage = () => {
  const outletContext = useOutletContext() || {};

const {
  careerProfile = {},
  userProfile = {},
  reloadCandidateWorkspace = async () => {},
} = outletContext;

  const [banner, setBanner] = useState({ type: '', text: '' });
  const [savingCareer, setSavingCareer] = useState(false);
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [isEditingCareer, setIsEditingCareer] = useState(false);
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);

  const [latestResume, setLatestResume] = useState(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
  const [loadingResume, setLoadingResume] = useState(true);
  const [openingResume, setOpeningResume] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const mergedInit = buildMergedProfile(userProfile, careerProfile);

  const [careerForm, setCareerForm] = useState(() => getCareerSnapshot(mergedInit));
  const [personalForm, setPersonalForm] = useState(() => getPersonalSnapshot(mergedInit));

  const profile = buildMergedProfile(userProfile, careerProfile);

  useEffect(() => {
    if (!isEditingCareer) {
      setCareerForm(getCareerSnapshot(profile));
    }
  }, [userProfile, careerProfile, isEditingCareer]); // eslint-disable-line

  useEffect(() => {
    if (!isEditingPersonal) {
      setPersonalForm(getPersonalSnapshot(profile));
    }
  }, [userProfile, careerProfile, isEditingPersonal]); // eslint-disable-line

  const fetchLatestResume = useCallback(async () => {
  setLoadingResume(true);

  try {
    const res = await documentsApi.getMyDocuments({
      page: 0,
      size: 20,
    });

    const pageData = res?.data?.data ?? res?.data ?? res;
    const content = Array.isArray(pageData?.content)
  ? pageData.content
  : Array.isArray(pageData)
    ? pageData
    : [];

    // Latest resume
    setLatestResume(pickLatestResume(content));

    // Primary profile photo
    const photo = content.find(
      (doc) =>
        doc.documentType === 'PROFILE_PHOTO' &&
        doc.primaryDocument === true &&
        doc.uploadStatus === 'UPLOADED'
    );

    if (photo?.id) {
      const urlData = await documentsApi.getDownloadUrl(photo.id);

      const downloadUrl =
        urlData?.data?.downloadUrl ||
        urlData?.downloadUrl ||
        urlData?.data?.data?.downloadUrl;

      setProfilePhotoUrl(downloadUrl || '');
    } else {
      setProfilePhotoUrl('');
    }
  } catch (error) {
    console.error('Failed to load profile photo:', error);
    setProfilePhotoUrl('');
    setLatestResume(null);
  } finally {
    setLoadingResume(false);
  }
}, []);

  useEffect(() => {
    fetchLatestResume();
  }, [fetchLatestResume, profile.userId]);

  const handleViewLatestResume = async () => {
  if (!latestResume?.id) {
    setBanner({
      type: 'error',
      text: 'Resume document not found.',
    });
    return;
  }

  setOpeningResume(true);

  try {
    const response = await documentsApi.getDownloadUrl(latestResume.id);

    const downloadUrl =
      response?.data?.downloadUrl ||
      response?.downloadUrl ||
      response?.data?.data?.downloadUrl;

    if (!downloadUrl) {
      throw new Error('Resume download URL not available.');
    }

    window.open(downloadUrl, '_blank', 'noopener,noreferrer');
  } catch (error) {
    console.error('Failed to open resume:', error);

    setBanner({
      type: 'error',
      text: extractApiError(error, 'Unable to open resume.'),
    });
  } finally {
    setOpeningResume(false);
  }
};

  const handleProfilePhotoUpload = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    setBanner({
      type: 'error',
      text: 'Please upload JPG, PNG, or WEBP image.',
    });
    e.target.value = '';
    return;
  }

  setUploadingPhoto(true);
  setBanner({ type: '', text: '' });

  try {
    const uploaded = await documentsApi.uploadDocument({
      file,
      documentType: 'PROFILE_PHOTO',
      setAsPrimary: true,
    });

    // Extract document ID from upload response
    const documentId =
      uploaded?.id ||
      uploaded?.documentId ||
      uploaded?.data?.id;

    if (!documentId) {
      throw new Error('Photo uploaded, but document ID was not returned.');
    }

    // Get fresh image URL
    const urlData = await documentsApi.getDownloadUrl(documentId);

    const downloadUrl =
      urlData?.downloadUrl ||
      urlData?.url ||
      urlData?.data?.downloadUrl;

    if (!downloadUrl) {
      throw new Error('Photo uploaded, but download URL was not returned.');
    }

    // Immediately update displayed image
    setProfilePhotoUrl(downloadUrl);

    // Refresh document list without losing the new photo
    await fetchLatestResume();

    // Restore uploaded URL in case document list is delayed
    setProfilePhotoUrl(downloadUrl);

    setBanner({
      type: 'success',
      text: 'Profile photo updated successfully.',
    });

  } catch (err) {
    console.error('Profile photo upload error:', err);

    setBanner({
      type: 'error',
      text: extractApiError(err, 'Failed to upload profile photo.'),
    });

  } finally {
    setUploadingPhoto(false);
    e.target.value = '';
  }
};

  const handleSaveCareer = async (e) => {
    e.preventDefault();
    setSavingCareer(true);
    setBanner({ type: '', text: '' });
    const personalSource = isEditingPersonal
      ? personalForm
      : getPersonalSnapshot(profile);
    try {
      await jobseekerApi.upsertMyProfile({
        ...buildPersonalPayload(personalSource),
        ...buildCareerPayload(careerForm),
      });
      await reloadCandidateWorkspace();
      setIsEditingCareer(false);
      setBanner({ type: 'success', text: 'Career profile updated successfully.' });
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to save career profile.'),
      });
    } finally {
      setSavingCareer(false);
    }
  };

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setSavingPersonal(true);
    setBanner({ type: '', text: '' });
    const careerSource = isEditingCareer ? careerForm : getCareerSnapshot(profile);
    const personalPayload = buildPersonalPayload(personalForm);

    writePersonalCache({
      ...readPersonalCache(),
      displayName: personalPayload.displayName,
      headline: personalPayload.headline,
      bio: personalPayload.bio,
      gender: personalPayload.gender,
      dateOfBirth: personalPayload.dateOfBirth,
      city: personalPayload.city,
      state: personalPayload.state,
      country: personalPayload.country,
      postalCode: personalPayload.postalCode,
      preferredLanguage: personalPayload.preferredLanguage,
      linkedinUrl: personalPayload.linkedinUrl,
      portfolioUrl: personalPayload.portfolioUrl,
    });

    try {
      await jobseekerApi.upsertMyProfile({
        ...personalPayload,
        ...buildCareerPayload(careerSource),
      });
      await reloadCandidateWorkspace();
      setIsEditingPersonal(false);
      setBanner({
        type: 'success',
        text: 'Personal identity & portfolio links updated successfully.',
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to save personal details.'),
      });
    } finally {
      setSavingPersonal(false);
    }
  };

  const cancelCareerEdit = () => {
    setCareerForm(getCareerSnapshot(profile));
    setIsEditingCareer(false);
    setBanner({ type: '', text: '' });
  };

  const cancelPersonalEdit = () => {
    setPersonalForm(getPersonalSnapshot(profile));
    setIsEditingPersonal(false);
    setBanner({ type: '', text: '' });
  };

  const isLooking =
    String(profile.availabilityStatus || '').toUpperCase() === 'IMMEDIATE' ||
    String(profile.employmentStatus || '').toUpperCase() === 'ACTIVELY_LOOKING';

  const completion = Math.min(
    100,
    Math.max(0, Number(profile.profileCompletionPercentage ?? 0))
  );

  const cuisineList = Array.isArray(profile.cuisineSpecialties)
  ? profile.cuisineSpecialties.filter(Boolean)
  : [];

const preferredCitiesList = Array.isArray(profile.preferredLocations)
  ? profile.preferredLocations.filter(Boolean)
  : [];

const experiences = Array.isArray(profile.experiences)
  ? profile.experiences
  : [];

const educations = Array.isArray(profile.educations)
  ? profile.educations
  : [];

const skills = Array.isArray(profile.skills)
  ? profile.skills
  : [];

  return (
    <div className="space-y-8">
      {/* ============ PAGE HEADER ============ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Hospitality Career Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review your professional details. Click Edit to update any section.
          </p>
        </div>

        <Link
          to="/jobseeker/dashboard/resume"
          className="inline-flex w-fit items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
        >
          Manage Resume &amp; Skills <FiArrowRight />
        </Link>
      </div>

      {/* ============ BANNER ============ */}
      {banner.text && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
            banner.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {banner.type === 'error' ? (
            <FiAlertCircle className="shrink-0" size={18} />
          ) : (
            <FiCheckCircle className="shrink-0" size={18} />
          )}
          <span className="font-medium">{banner.text}</span>
        </div>
      )}

      {/* ============ HERO / IDENTITY CARD ============ */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Cover */}
        <div className="h-20 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
        </div>

        {/* Body */}
        <div className="px-6 sm:px-8 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            {/* Left: avatar + name */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">

              {/* Avatar + Upload Photo */}
              <div className="shrink-0 -mt-10 sm:-mt-12 flex flex-col items-center">

                {/* Profile Image and Availability Dot */}
                <div className="relative">
                  <div className="p-1 rounded-full bg-white shadow-md">
                    {profilePhotoUrl || profile.profilePhotoUrl ? (
                      <img
                        src={profilePhotoUrl || profile.profilePhotoUrl}
                        alt={profile.fullName}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-white"
                      />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 text-orange-700 font-extrabold text-2xl flex items-center justify-center">
                        {getInitials(profile.fullName)}
                      </div>
                    )}
                  </div>

                  {/* Availability Indicator */}
                  <span
                    title={isLooking ? 'Actively looking' : 'Currently working'}
                    className={`absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white shadow ${
                      isLooking ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                </div>

                {/* Upload / Change Photo Button */}
                <label
                  className={`mt-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold whitespace-nowrap transition ${
                    uploadingPhoto
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100 cursor-pointer'
                  }`}
                >
                  <FiEdit3 size={13} />

                  {uploadingPhoto
                    ? 'Uploading...'
                    : profilePhotoUrl || profile.profilePhotoUrl
                      ? 'Change Photo'
                      : 'Upload Photo'}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingPhoto}
                    onChange={handleProfilePhotoUpload}
                  />
                </label>
              </div>


              {/* Name block below the cover */}
              <div className="min-w-0 pt-1 sm:pt-4">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
                  {profile.fullName || 'Unnamed Professional'}
                </h2>
                <p className="text-sm sm:text-base font-bold text-orange-600 mt-0.5">
                  {profile.primaryRoleTitle || 'Hospitality Professional'}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin size={12} className="text-orange-500" />
                    {profile.currentCity || 'Location not specified'}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <FiClock size={12} className="text-orange-500" />
                    {profile.totalExperienceYears ?? 0} Years Experience
                  </span>
                </div>
              </div>
            </div>

            {/* Right: resume button */}
            <div className="flex flex-col items-end gap-2 pt-2 sm:pt-6">
              {loadingResume ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-semibold animate-pulse">
                  <FiFileText size={14} />
                  Checking resume...
                </span>
              ) : latestResume ? (
                <>
                  <button
                    type="button"
                    onClick={handleViewLatestResume}
                    disabled={openingResume}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-500 disabled:opacity-60 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
                  >
                    <FiFileText size={14} />
                    {openingResume ? 'Opening...' : 'View Resume'}
                    <FiExternalLink size={12} />
                  </button>
                  <div className="text-right max-w-[230px] text-[11px] text-slate-500 leading-tight">
                    <p
                      className="truncate font-semibold text-slate-700"
                      title={latestResume.title || latestResume.originalFileName}
                    >
                      {latestResume.title || latestResume.originalFileName}
                    </p>
                    <p className="truncate">
                      {latestResume.originalFileName}
                      {latestResume.fileSizeBytes
                        ? ` • ${formatFileSize(latestResume.fileSizeBytes)}`
                        : ''}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Uploaded {formatFullDate(latestResume.createdAt) || '—'}
                    </p>
                  </div>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-semibold">
                  <FiFileText size={14} />
                  No Resume Uploaded
                </span>
              )}
            </div>
          </div>

          {/* Badges */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700 uppercase tracking-wide">
              {formatEnum(profile.hospitalityCategory || 'OTHER')}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                isLooking
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {isLooking ? <FiCheckCircle size={11} /> : <FiClock size={11} />}
              {formatEnum(profile.availabilityStatus || 'IMMEDIATE')}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700">
              {formatEnum(profile.employmentStatus || 'ACTIVELY_LOOKING')}
            </span>
            {profile.openToWork ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                <FiCheckCircle size={11} /> Open to Work
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-600">
                <FiXCircle size={11} /> Not Looking
              </span>
            )}
            {profile.willingToRelocate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-bold text-blue-700">
                <FiMapPin size={11} /> Willing to Relocate
              </span>
            )}
          </div>

          {/* Contact + completion */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="lg:col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs">
              <a
                href={`mailto:${profile.email || ''}`}
                className="inline-flex items-center gap-2 text-slate-700 hover:text-orange-600 font-medium truncate"
              >
                <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-500 shrink-0">
                  <FiMail size={12} />
                </span>
                {profile.email || 'Email not provided'}
              </a>
              <a
                href={`tel:${profile.phone || ''}`}
                className="inline-flex items-center gap-2 text-slate-700 hover:text-orange-600 font-medium"
              >
                <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-500 shrink-0">
                  <FiPhone size={12} />
                </span>
                {profile.phone || 'Phone not provided'}
              </a>
              <span className="inline-flex items-center gap-2 text-slate-500">
                <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                  <FiCalendar size={12} />
                </span>
                Updated {formatFullDate(profile.updatedAt) || '—'}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <FiTrendingUp size={12} className="text-orange-500" />
                  Profile Completion
                </span>
                <span className="text-orange-600">{completion}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============ QUICK STATS ============ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiDollarSign size={12} className="text-orange-500" />
            Expected Salary
          </span>
          <p className="text-base sm:text-lg font-extrabold text-orange-700 mt-1">
            {formatSalary(profile.expectedSalaryMonthly, profile.currency)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiDollarSign size={12} className="text-slate-400" />
            Current Salary
          </span>
          <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1">
            {formatSalary(profile.currentSalaryMonthly, profile.currency)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiBriefcase size={12} className="text-orange-500" />
            Total Experience
          </span>
          <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1">
            {profile.totalExperienceYears ?? 0} Years
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FiLayers size={12} className="text-orange-500" />
            Skills &amp; Cuisines
          </span>
          <p className="text-base sm:text-lg font-extrabold text-slate-800 mt-1">
            {skills.length} Skills • {cuisineList.length} Cuisines
          </p>
        </div>
      </div>

      {/* ============ CAREER SECTION ============ */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <FiBriefcase size={19} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Culinary &amp; Hospitality Specialization
              </h2>
              <p className="text-xs text-slate-500">
                Role, category, experience, salary &amp; availability
              </p>
            </div>
          </div>
          {!isEditingCareer ? (
            <button
              type="button"
              onClick={() => setIsEditingCareer(true)}
              className="inline-flex w-fit items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 transition-all shadow-xs cursor-pointer"
            >
              <FiEdit3 size={14} />
              Edit Career Details
            </button>
          ) : (
            <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700">
              Editing Mode
            </span>
          )}
        </div>

        {!isEditingCareer ? (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-gradient-to-br from-orange-50/70 to-amber-50/40 border border-orange-100 rounded-2xl p-5">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase tracking-wider">
                    {formatEnum(profile.hospitalityCategory || 'CULINARY')}
                  </span>
                  {profile.openToWork ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      <FiCheck size={11} /> Open to Work
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold">
                      <FiXCircle size={11} /> Not Looking
                    </span>
                  )}
                  {profile.willingToRelocate && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                      <FiMapPin size={11} /> Willing to Relocate
                    </span>
                  )}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {profile.primaryRoleTitle || 'Role not specified'}
                </h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <FiMapPin className="text-orange-500" size={13} />
                    {profile.currentCity || 'Location not specified'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FiClock className="text-orange-500" size={13} />
                    {profile.totalExperienceYears ?? 0} Years Experience
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Expected Salary
                  </span>
                  <p className="text-lg font-extrabold text-orange-700 mt-0.5">
                    {formatSalary(profile.expectedSalaryMonthly, profile.currency)}
                  </p>
                  <span className="text-[11px] text-slate-500 block mt-1">
                    Current:{' '}
                    <span className="font-semibold text-slate-700">
                      {formatSalary(profile.currentSalaryMonthly, profile.currency)}
                    </span>
                  </span>
                </div>
                <div className="border-t border-slate-200/70 pt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Availability</span>
                    <span className="font-bold text-slate-800">
                      {formatEnum(profile.availabilityStatus || 'IMMEDIATE')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Employment</span>
                    <span className="font-bold text-slate-800">
                      {formatEnum(profile.employmentStatus || 'ACTIVELY_LOOKING')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <FiTag size={12} className="text-orange-500" />
                  Cuisine Specialties
                </span>
                {cuisineList.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {cuisineList.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Not specified</p>
                )}
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <FiMapPin size={12} className="text-orange-500" />
                  Preferred Locations
                </span>
                {preferredCitiesList.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {preferredCitiesList.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">Not specified</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Professional Summary
              </span>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {profile.summary || (
                  <span className="text-slate-400 italic">
                    No summary added yet. Click Edit to write a short introduction.
                  </span>
                )}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveCareer} className="p-6 space-y-5">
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
                  onChange={(e) =>
                    setCareerForm({ ...careerForm, primaryRoleTitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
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
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                >
                  {HOSPITALITY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {formatEnum(c)}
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
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current City
                </label>
                <input
                  type="text"
                  value={careerForm.currentCity}
                  onChange={(e) =>
                    setCareerForm({ ...careerForm, currentCity: e.target.value })
                  }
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
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                >
                  {AVAILABILITY_STATUSES.map((a) => (
                    <option key={a} value={a}>
                      {formatEnum(a)}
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
                  onChange={(e) =>
                    setCareerForm({ ...careerForm, employmentStatus: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                >
                  {EMPLOYMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {formatEnum(st)}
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
                    setCareerForm({
                      ...careerForm,
                      preferredLocationsInput: e.target.value,
                    })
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
                placeholder="Brief summary of your hospitality experience, strengths, and career goals..."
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
                  onChange={(e) =>
                    setCareerForm({ ...careerForm, openToWork: e.target.checked })
                  }
                  className="w-4 h-4 accent-orange-500"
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
                  className="w-4 h-4 accent-orange-500"
                />
                Willing to Relocate
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="submit"
                disabled={savingCareer}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-sm cursor-pointer"
              >
                <FiSave size={15} />
                {savingCareer ? 'Saving...' : 'Save Career Profile'}
              </button>
              <button
                type="button"
                onClick={cancelCareerEdit}
                disabled={savingCareer}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
              >
                <FiX size={15} />
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* ============ WORK EXPERIENCE ============ */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
            <FiBriefcase size={15} />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
            Work Experience ({experiences.length})
          </h2>
        </div>
        {experiences.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No work experience added.</p>
        ) : (
          <div className="relative space-y-5 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative pl-9">
                <span className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-orange-500 border-2 border-white shadow" />
                <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {exp.jobTitle || 'Role'}
                      </h3>
                      <p className="text-xs font-semibold text-orange-600 mt-0.5">
                        {exp.organizationName || 'Organization'}
                        {exp.propertyType ? ` • ${exp.propertyType}` : ''}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 rounded-lg px-2.5 py-1 shrink-0">
                      <FiCalendar size={11} className="text-orange-500" />
                      {formatDate(exp.startDate)} –{' '}
                      {exp.currentlyWorking
                        ? 'Present'
                        : formatDate(exp.endDate) || 'Present'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[11px] text-slate-500">
                    {exp.location && (
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin size={11} className="text-orange-500" />
                        {exp.location}
                      </span>
                    )}
                    {exp.currentlyWorking && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        Currently Working
                      </span>
                    )}
                  </div>
                  {exp.responsibilities && (
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                      {exp.responsibilities}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============ EDUCATION ============ */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
            <FiBookOpen size={15} />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
            Education ({educations.length})
          </h2>
        </div>
        {educations.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No education details added.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {educations.map((edu) => (
              <div
                key={edu.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {edu.degreeOrDiploma || 'Degree / Diploma'}
                    </h3>
                    <p className="text-xs font-semibold text-orange-600 mt-0.5">
                      {edu.institutionName || 'Institution'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg px-2 py-1 shrink-0">
                    <FiCalendar size={11} className="text-orange-500" />
                    {edu.startYear} –{' '}
                    {edu.currentlyStudying ? 'Present' : edu.endYear || '—'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px]">
                  {edu.fieldOfStudy && (
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-medium">
                      {edu.fieldOfStudy}
                    </span>
                  )}
                  {edu.gradeOrPercentage && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                      <FiAward size={11} />
                      Grade: {edu.gradeOrPercentage}
                    </span>
                  )}
                  {edu.currentlyStudying && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold">
                      Currently Studying
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============ SKILLS ============ */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
            <FiLayers size={15} />
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
            Skills &amp; Competencies ({skills.length})
          </h2>
        </div>
        {skills.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No skills added.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-800 truncate">
                    {skill.skillName || 'Skill'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {skill.yearsOfExperience ?? 0} yrs experience
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full border text-[10px] font-bold ${getProficiencyStyle(
                    skill.proficiencyLevel
                  )}`}
                >
                  {formatEnum(skill.proficiencyLevel || 'BEGINNER')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ============ PERSONAL SECTION ============ */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <FiUser size={19} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Personal Identity &amp; Portfolio Links
              </h2>
              <p className="text-xs text-slate-500">
                Display name, location, bio &amp; professional links
              </p>
            </div>
          </div>
          {!isEditingPersonal ? (
            <button
              type="button"
              onClick={() => setIsEditingPersonal(true)}
              className="inline-flex w-fit items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 transition-all shadow-xs cursor-pointer"
            >
              <FiEdit3 size={14} />
              Edit Personal Details
            </button>
          ) : (
            <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700">
              Editing Mode
            </span>
          )}
        </div>

        {!isEditingPersonal ? (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-5">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-sm">
                {getInitials(profile.displayName || profile.fullName)}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-slate-900 truncate">
                  {profile.displayName || profile.fullName || 'Name not set'}
                </h3>
                <p className="text-sm font-semibold text-orange-600">
                  {profile.headline || 'No headline added'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {[profile.city, profile.state, profile.country]
                    .filter(Boolean)
                    .join(', ') || 'Location not specified'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Email
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                  {profile.email || 'Not specified'}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Phone
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {profile.phone || 'Not specified'}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Current City
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {profile.city || profile.currentCity || 'Not specified'}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Gender
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {formatEnum(profile.gender || 'PREFER_NOT_TO_SAY')}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Date of Birth
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {profile.dateOfBirth || 'Not specified'}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Preferred Languages
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {profile.preferredLanguage || 'Not specified'}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Postal Code
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {profile.postalCode || 'Not specified'}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  LinkedIn
                </span>
                {profile.linkedinUrl ? (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline mt-0.5 truncate"
                  >
                    <FiLink size={13} /> View LinkedIn Profile
                  </a>
                ) : (
                  <span className="text-sm text-slate-400 italic block mt-0.5">
                    Not linked
                  </span>
                )}
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Culinary Portfolio
                </span>
                {profile.portfolioUrl ? (
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 hover:underline mt-0.5 truncate"
                  >
                    <FiGlobe size={13} /> Visit Portfolio
                  </a>
                ) : (
                  <span className="text-sm text-slate-400 italic block mt-0.5">
                    Not linked
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Bio
              </span>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {profile.bio || (
                  <span className="text-slate-400 italic">No bio written yet.</span>
                )}
              </p>
            </div>

            {(profile.profileId || profile.userId) && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/40 px-4 py-3 text-xs">
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-slate-500">
                  {profile.profileId && (
                    <span>
                      <span className="font-bold uppercase text-[10px] text-slate-400">
                        Profile ID:
                      </span>{' '}
                      <span className="font-mono text-slate-700">
                        {profile.profileId}
                      </span>
                    </span>
                  )}
                  {profile.userId && (
                    <span>
                      <span className="font-bold uppercase text-[10px] text-slate-400">
                        User ID:
                      </span>{' '}
                      <span className="font-mono text-slate-700">
                        {profile.userId}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSavePersonal} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={personalForm.displayName}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, displayName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  placeholder="Executive Sous Chef | Contemporary Indian & Tandoor"
                  value={personalForm.headline}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, headline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  value={personalForm.gender}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, gender: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {formatEnum(g)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={personalForm.dateOfBirth}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, dateOfBirth: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={personalForm.city}
                  onChange={(e) => setPersonalForm({ ...personalForm, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  value={personalForm.state}
                  onChange={(e) => setPersonalForm({ ...personalForm, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={personalForm.country}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, country: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={personalForm.postalCode}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, postalCode: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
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
                    setPersonalForm({
                      ...personalForm,
                      preferredLanguage: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={personalForm.linkedinUrl}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, linkedinUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Culinary Portfolio URL
                </label>
                <input
                  type="url"
                  placeholder="https://yourportfolio.com"
                  value={personalForm.portfolioUrl}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, portfolioUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Short Bio
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                placeholder="Tell recruiters about your culinary journey and specialties..."
                value={personalForm.bio}
                onChange={(e) => setPersonalForm({ ...personalForm, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="submit"
                disabled={savingPersonal}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 hover:bg-orange-500 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-sm cursor-pointer"
              >
                <FiSave size={15} />
                {savingPersonal ? 'Saving...' : 'Save Personal Details'}
              </button>
              <button
                type="button"
                onClick={cancelPersonalEdit}
                disabled={savingPersonal}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
              >
                <FiX size={15} />
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};

export default JobseekerProfilePage;