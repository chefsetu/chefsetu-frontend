import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  FiUpload,
  FiCheckCircle,
  FiAlertCircle,
  FiEdit3,
  FiSave,
  FiX,
  FiBriefcase,
  FiMapPin,
  FiGlobe,
  FiMail,
  FiPhone,
  FiUsers,
  FiCalendar,
  FiTag,
  FiUser,
  FiShield,
  FiCheck,
  FiXCircle,
  FiExternalLink,
  FiFileText,
  FiLayers,
} from 'react-icons/fi';
import { employerApi } from '../../api/employerApi';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../utils/errorHandler';

const HOSPITALITY_TYPES = [
  'HOTEL_RESORT',
  'FINE_DINING_RESTAURANT',
  'CASUAL_DINING',
  'CLOUD_KITCHEN',
  'QSR_CHAIN',
  'CAFE_BAKERY',
  'CATERING_EVENTS',
  'BAR_NIGHTLIFE',
  'CRUISE_AVIATION',
  'HOSPITALITY_GROUP',
  'OTHER',
];

const COMPANY_SIZES = [
  'SIZE_1_10',
  'SIZE_11_50',
  'SIZE_51_200',
  'SIZE_201_500',
  'SIZE_500_PLUS',
];

const formatEnum = (value = '') =>
  String(value)
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatCompanySize = (size = '') => {
  const map = {
    SIZE_1_10: '1–10 Staff',
    SIZE_11_50: '11–50 Staff',
    SIZE_51_200: '51–200 Staff',
    SIZE_201_500: '201–500 Staff',
    SIZE_500_PLUS: '500+ Staff',
  };
  return map[size] || formatEnum(size);
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'CO';

const ensureUrl = (url = '') => {
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const getCompanySnapshot = (company) => ({
  name: company?.name || '',
  hospitalityType: company?.hospitalityType || 'FINE_DINING_RESTAURANT',
  tagline: company?.tagline || '',
  description: company?.description || '',
  cuisineFocusInput: (company?.cuisineFocus || []).join(', '),
  companySize: company?.companySize || 'SIZE_11_50',
  foundedYear: company?.foundedYear || '',
  websiteUrl: company?.websiteUrl || '',
  officialEmail: company?.officialEmail || '',
  contactPhone: company?.contactPhone || '',
  addressLine: company?.addressLine || '',
  city: company?.city || '',
  state: company?.state || '',
  country: company?.country || 'India',
  postalCode: company?.postalCode || '',
  gstOrRegistrationNumber: company?.gstOrRegistrationNumber || '',
  fssaiLicenseNumber: company?.fssaiLicenseNumber || '',
});

const getRecruiterSnapshot = (profile, user) => ({
  designation: profile?.designation || '',
  department: profile?.department || '',
  workEmail: profile?.workEmail || user?.email || '',
  workPhone: profile?.workPhone || user?.phone || '',
  hiringAuthority: profile?.hiringAuthority ?? true,
  bio: profile?.bio || '',
});

const EmployerCompanyPage = () => {
  const { user } = useAuth();
  const {
    activeCompany,
    employerProfile,
    selectedCompanyId,
    reloadWorkspace,
  } = useOutletContext();

  const [banner, setBanner] = useState({ type: '', text: '' });
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingRecruiter, setSavingRecruiter] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState(false);

  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [isEditingRecruiter, setIsEditingRecruiter] = useState(false);

  const [companyForm, setCompanyForm] = useState(() =>
    getCompanySnapshot(activeCompany)
  );
  const [recruiterForm, setRecruiterForm] = useState(() =>
    getRecruiterSnapshot(employerProfile, user)
  );

  useEffect(() => {
    if (activeCompany && !isEditingCompany) {
      setCompanyForm(getCompanySnapshot(activeCompany));
    }
  }, [activeCompany, isEditingCompany]);

  useEffect(() => {
    if ((employerProfile || user) && !isEditingRecruiter) {
      setRecruiterForm(getRecruiterSnapshot(employerProfile, user));
    }
  }, [employerProfile, user, isEditingRecruiter]);

  const hasCompany = Boolean(activeCompany || selectedCompanyId);

  const company = activeCompany || {};
  const recruiter = {
    ...employerProfile,
    workEmail: employerProfile?.workEmail || user?.email || '',
    workPhone: employerProfile?.workPhone || user?.phone || '',
    designation: employerProfile?.designation || 'Hiring Manager',
    fullName: user?.fullName || user?.displayName || '',
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    setBanner({ type: '', text: '' });

    try {
      const payload = {
        name: companyForm.name.trim(),
        hospitalityType: companyForm.hospitalityType,
        tagline: companyForm.tagline.trim() || undefined,
        description: companyForm.description.trim() || undefined,
        cuisineFocus: companyForm.cuisineFocusInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        companySize: companyForm.companySize,
        foundedYear: companyForm.foundedYear
          ? Number(companyForm.foundedYear)
          : undefined,
        websiteUrl: companyForm.websiteUrl.trim() || undefined,
        officialEmail: companyForm.officialEmail.trim() || undefined,
        contactPhone: companyForm.contactPhone.trim() || undefined,
        addressLine: companyForm.addressLine.trim() || undefined,
        city: companyForm.city.trim() || undefined,
        state: companyForm.state.trim() || undefined,
        country: companyForm.country.trim() || 'India',
        postalCode: companyForm.postalCode.trim() || undefined,
        gstOrRegistrationNumber:
          companyForm.gstOrRegistrationNumber.trim() || undefined,
        fssaiLicenseNumber:
          companyForm.fssaiLicenseNumber.trim() || undefined,
      };

      const saved = selectedCompanyId
        ? await employerApi.updateCompany(selectedCompanyId, payload)
        : await employerApi.createCompany(payload);

      await employerApi.upsertMyProfile({
        companyId: saved.id,
        designation: recruiterForm.designation.trim() || 'Hiring Manager',
        department: recruiterForm.department.trim() || undefined,
        workEmail: recruiterForm.workEmail.trim() || undefined,
        workPhone: recruiterForm.workPhone.trim() || undefined,
        hiringAuthority: Boolean(recruiterForm.hiringAuthority),
        bio: recruiterForm.bio.trim() || undefined,
      });

      await reloadWorkspace();
      setIsEditingCompany(false);
      setBanner({
        type: 'success',
        text: `Company "${saved.name}" saved & linked!`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to save company details.'),
      });
    } finally {
      setSavingCompany(false);
    }
  };

  const handleSaveRecruiter = async (e) => {
    e.preventDefault();
    setSavingRecruiter(true);
    setBanner({ type: '', text: '' });

    try {
      await employerApi.upsertMyProfile({
        ...(selectedCompanyId ? { companyId: selectedCompanyId } : {}),
        designation: recruiterForm.designation.trim() || 'Hiring Manager',
        department: recruiterForm.department.trim() || undefined,
        workEmail: recruiterForm.workEmail.trim() || undefined,
        workPhone: recruiterForm.workPhone.trim() || undefined,
        hiringAuthority: Boolean(recruiterForm.hiringAuthority),
        bio: recruiterForm.bio.trim() || undefined,
      });

      await reloadWorkspace();
      setIsEditingRecruiter(false);
      setBanner({ type: 'success', text: 'Recruiter profile updated.' });
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Failed to update recruiter profile.'),
      });
    } finally {
      setSavingRecruiter(false);
    }
  };

  const handleUploadAsset = async (e, documentType) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCompanyId) return;
    setUploadingAsset(true);
    setBanner({ type: '', text: '' });

    try {
      await employerApi.uploadCompanyDocument({
        file,
        documentType,
        companyId: selectedCompanyId,
        title: `${companyForm.name || company.name || 'Company'} ${documentType}`,
        setAsPrimary: true,
      });
      setBanner({ type: 'success', text: `${documentType} uploaded successfully!` });
      await reloadWorkspace();
    } catch (err) {
      setBanner({
        type: 'error',
        text: extractApiError(err, 'Document upload failed.'),
      });
    } finally {
      setUploadingAsset(false);
      e.target.value = '';
    }
  };

  const cancelCompanyEdit = () => {
    setCompanyForm(getCompanySnapshot(activeCompany));
    setIsEditingCompany(false);
    setBanner({ type: '', text: '' });
  };

  const cancelRecruiterEdit = () => {
    setRecruiterForm(getRecruiterSnapshot(employerProfile, user));
    setIsEditingRecruiter(false);
    setBanner({ type: '', text: '' });
  };

  const cuisineList = (company.cuisineFocus || []).filter(Boolean);
  const logoUrl =
    company.logoUrl ||
    company.companyLogoUrl ||
    company.logoDocumentUrl ||
    '';
  const fullAddress =
    [
      company.addressLine,
      company.city,
      company.state,
      company.postalCode,
      company.country,
    ]
      .filter(Boolean)
      .join(', ') || 'Address not specified';

  return (
    <div className="space-y-8">
      {/* ============ PAGE HEADER ============ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Company &amp; Recruiter Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review your hospitality property branding, compliance credentials, and recruiter details. Click Edit to update any section.
          </p>
        </div>
      </div>

      {/* ============ STATUS BANNER ============ */}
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

      {/* ============ COMPANY HERO CARD ============ */}
      {hasCompany ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-20 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
          </div>

          <div className="px-6 sm:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Avatar only overlaps cover */}
                <div className="relative shrink-0 -mt-10 sm:-mt-12">
                  <div className="p-1 rounded-full bg-white shadow-md">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={company.name}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-white bg-white"
                      />
                    ) : (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 text-orange-700 font-extrabold text-2xl flex items-center justify-center border-2 border-white">
                        {getInitials(company.name)}
                      </div>
                    )}
                  </div>
                  <span
                    title="Verified Hospitality Employer"
                    className="absolute bottom-2 right-2 w-4 h-4 rounded-full border-2 border-white shadow bg-emerald-500"
                  />
                </div>

                <div className="min-w-0 pt-1 sm:pt-4">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
                    {company.name || 'Hospitality Company'}
                  </h2>
                  <p className="text-sm sm:text-base font-bold text-orange-600 mt-0.5">
                    {company.tagline || formatEnum(company.hospitalityType || 'OTHER')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <FiMapPin size={12} className="text-orange-500" />
                      {[company.city, company.state, company.country]
                        .filter(Boolean)
                        .join(', ') || 'Location not specified'}
                    </span>
                    {company.foundedYear && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1">
                          <FiCalendar size={12} className="text-orange-500" />
                          Founded {company.foundedYear}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Website button */}
              <div className="flex items-center gap-2 pt-2 sm:pt-6">
                {company.websiteUrl ? (
                  <a
                    href={ensureUrl(company.websiteUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold transition-colors shadow-sm"
                  >
                    <FiGlobe size={14} />
                    Visit Website
                    <FiExternalLink size={12} />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-semibold">
                    <FiGlobe size={14} />
                    No Website
                  </span>
                )}
              </div>
            </div>

            {/* Badges */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700 uppercase tracking-wide">
                {formatEnum(company.hospitalityType || 'OTHER')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700">
                <FiUsers size={11} /> {formatCompanySize(company.companySize)}
              </span>
              {company.gstOrRegistrationNumber && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                  <FiShield size={11} /> GST Verified
                </span>
              )}
              {company.fssaiLicenseNumber && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                  <FiShield size={11} /> FSSAI Verified
                </span>
              )}
            </div>

            {/* Contact strip */}
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs">
                <a
                  href={`mailto:${company.officialEmail || ''}`}
                  className="inline-flex items-center gap-2 text-slate-700 hover:text-orange-600 font-medium truncate"
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-500 shrink-0">
                    <FiMail size={12} />
                  </span>
                  {company.officialEmail || 'Email not provided'}
                </a>
                <a
                  href={`tel:${company.contactPhone || ''}`}
                  className="inline-flex items-center gap-2 text-slate-700 hover:text-orange-600 font-medium"
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-500 shrink-0">
                    <FiPhone size={12} />
                  </span>
                  {company.contactPhone || 'Phone not provided'}
                </a>
              </div>

              <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs text-slate-600">
                <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-orange-500 shrink-0">
                  <FiMapPin size={12} />
                </span>
                <span className="truncate" title={fullAddress}>
                  {fullAddress}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-orange-100 shadow-sm p-8 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
            <FiBriefcase size={24} />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Register your hospitality company
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            Add your hotel, restaurant, or hospitality brand details to start posting jobs and managing candidates.
          </p>
          <button
            type="button"
            onClick={() => setIsEditingCompany(true)}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm shadow-sm cursor-pointer"
          >
            <FiEdit3 size={15} />
            Register Company
          </button>
        </div>
      )}

      {/* ============ HOSPITALITY PROPERTY DETAILS SECTION ============ */}
      {(hasCompany || isEditingCompany) && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 border-b border-slate-100 bg-slate-50/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <FiBriefcase size={19} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Hospitality Property Details
                </h2>
                <p className="text-xs text-slate-500">
                  Branding, location, contact &amp; compliance credentials
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedCompanyId && (
                <>
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 text-xs font-bold cursor-pointer hover:bg-orange-100 transition ${
                      uploadingAsset ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <FiUpload size={13} /> Logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => handleUploadAsset(e, 'COMPANY_LOGO')}
                      className="hidden"
                    />
                  </label>
                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-200 transition ${
                      uploadingAsset ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <FiUpload size={13} /> FSSAI/GST Doc
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleUploadAsset(e, 'COMPANY_LICENSE')}
                      className="hidden"
                    />
                  </label>
                </>
              )}

              {!isEditingCompany ? (
                <button
                  type="button"
                  onClick={() => setIsEditingCompany(true)}
                  className="inline-flex w-fit items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 transition-all shadow-xs cursor-pointer"
                >
                  <FiEdit3 size={14} />
                  Edit Company Details
                </button>
              ) : (
                <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700">
                  Editing Mode
                </span>
              )}
            </div>
          </div>

          {/* VIEW MODE */}
          {!isEditingCompany ? (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Description card */}
                <div className="lg:col-span-2 bg-gradient-to-br from-orange-50/70 to-amber-50/40 border border-orange-100 rounded-2xl p-5">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      {formatEnum(company.hospitalityType || 'OTHER')}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-700">
                      <FiUsers size={11} /> {formatCompanySize(company.companySize)}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {company.name || 'Company Name'}
                  </h3>
                  <p className="text-xs font-semibold text-orange-700 mt-0.5">
                    {company.tagline || 'Hospitality Brand'}
                  </p>
                  <p className="mt-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {company.description || (
                      <span className="text-slate-400 italic">
                        No property description added yet.
                      </span>
                    )}
                  </p>
                </div>

                {/* Quick meta card */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Founded Year
                    </span>
                    <p className="text-lg font-extrabold text-slate-800 mt-0.5">
                      {company.foundedYear || 'Not specified'}
                    </p>
                  </div>
                  <div className="border-t border-slate-200/70 pt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Company Size</span>
                      <span className="font-bold text-slate-800">
                        {formatCompanySize(company.companySize)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Hospitality Type</span>
                      <span className="font-bold text-slate-800">
                        {formatEnum(company.hospitalityType || 'OTHER')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact & Address Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Official Email
                  </span>
                  <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                    {company.officialEmail || 'Not specified'}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Contact Phone
                  </span>
                  <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                    {company.contactPhone || 'Not specified'}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Website
                  </span>
                  {company.websiteUrl ? (
                    <a
                      href={ensureUrl(company.websiteUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 hover:underline mt-0.5 truncate"
                    >
                      <FiGlobe size={13} /> Visit Website
                    </a>
                  ) : (
                    <span className="text-sm text-slate-400 italic block mt-0.5">
                      Not linked
                    </span>
                  )}
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    GST / Registration Number
                  </span>
                  <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                    {company.gstOrRegistrationNumber || 'Not specified'}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    FSSAI License Number
                  </span>
                  <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                    {company.fssaiLicenseNumber || 'Not specified'}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:col-span-2 lg:col-span-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Postal Code
                  </span>
                  <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                    {company.postalCode || 'Not specified'}
                  </span>
                </div>
              </div>

              {/* Address */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1.5">
                  <FiMapPin size={12} className="text-orange-500" />
                  Registered Address
                </span>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {fullAddress}
                </p>
              </div>

              {/* Cuisine Focus */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <FiTag size={12} className="text-orange-500" />
                  Cuisine Focus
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
            </div>
          ) : (
            /* EDIT MODE — COMPANY */
            <form onSubmit={handleSaveCompany} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={companyForm.name}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hospitality Type *
                  </label>
                  <select
                    value={companyForm.hospitalityType}
                    onChange={(e) =>
                      setCompanyForm({
                        ...companyForm,
                        hospitalityType: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                  >
                    {HOSPITALITY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {formatEnum(t)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Size *
                  </label>
                  <select
                    value={companyForm.companySize}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, companySize: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer"
                  >
                    {COMPANY_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {formatCompanySize(s)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Founded Year
                  </label>
                  <input
                    type="number"
                    min={1800}
                    max={2100}
                    value={companyForm.foundedYear}
                    onChange={(e) =>
                      setCompanyForm({
                        ...companyForm,
                        foundedYear: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={companyForm.tagline}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, tagline: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Website URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://yourhotel.com"
                    value={companyForm.websiteUrl}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, websiteUrl: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyForm.city}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, city: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={companyForm.state}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, state: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={companyForm.country}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, country: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={companyForm.postalCode}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, postalCode: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Address Line
                  </label>
                  <input
                    type="text"
                    placeholder="Plot / Street / Landmark"
                    value={companyForm.addressLine}
                    onChange={(e) =>
                      setCompanyForm({ ...companyForm, addressLine: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GST / Registration Number
                  </label>
                  <input
                    type="text"
                    value={companyForm.gstOrRegistrationNumber}
                    onChange={(e) =>
                      setCompanyForm({
                        ...companyForm,
                        gstOrRegistrationNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    FSSAI License Number
                  </label>
                  <input
                    type="text"
                    value={companyForm.fssaiLicenseNumber}
                    onChange={(e) =>
                      setCompanyForm({
                        ...companyForm,
                        fssaiLicenseNumber: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={companyForm.officialEmail}
                    onChange={(e) =>
                      setCompanyForm({
                        ...companyForm,
                        officialEmail: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={companyForm.contactPhone}
                    onChange={(e) =>
                      setCompanyForm({
                        ...companyForm,
                        contactPhone: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cuisine Focus (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Hyderabadi, North Indian, Tandoor"
                  value={companyForm.cuisineFocusInput}
                  onChange={(e) =>
                    setCompanyForm({
                      ...companyForm,
                      cuisineFocusInput: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Property Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe your property, specialties, and work culture..."
                  value={companyForm.description}
                  onChange={(e) =>
                    setCompanyForm({ ...companyForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingCompany}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-sm cursor-pointer"
                >
                  <FiSave size={15} />
                  {savingCompany ? 'Saving Company...' : 'Save Company Details'}
                </button>

                <button
                  type="button"
                  onClick={cancelCompanyEdit}
                  disabled={savingCompany}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm cursor-pointer"
                >
                  <FiX size={15} />
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* ============ RECRUITER PROFILE SECTION ============ */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 border-b border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <FiUser size={19} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Recruiter Profile
              </h2>
              <p className="text-xs text-slate-500">
                Hiring manager identity, department &amp; work contact
              </p>
            </div>
          </div>

          {!isEditingRecruiter ? (
            <button
              type="button"
              onClick={() => setIsEditingRecruiter(true)}
              className="inline-flex w-fit items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 transition-all shadow-xs cursor-pointer"
            >
              <FiEdit3 size={14} />
              Edit Recruiter Details
            </button>
          ) : (
            <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[11px] font-bold text-orange-700">
              Editing Mode
            </span>
          )}
        </div>

        {/* VIEW MODE */}
        {!isEditingRecruiter ? (
          <div className="p-6 space-y-6">
            {/* Recruiter identity header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-5">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-sm">
                {getInitials(recruiter.fullName || recruiter.designation || 'HR')}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900 truncate">
                    {recruiter.fullName || 'Recruiter'}
                  </h3>
                  {recruiter.hiringAuthority ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                      <FiCheck size={11} /> Hiring Authority
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600">
                      <FiXCircle size={11} /> Standard Recruiter
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-orange-600 mt-0.5">
                  {recruiter.designation || 'Hiring Manager'}
                  {recruiter.department ? ` • ${recruiter.department}` : ''}
                </p>
              </div>
            </div>

            {/* Recruiter details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Designation
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                  {recruiter.designation || 'Not specified'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Department
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                  {recruiter.department || 'Not specified'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Hiring Authority
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {recruiter.hiringAuthority ? 'Yes — Can Make Hiring Decisions' : 'No'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FiMail size={11} className="text-orange-500" /> Work Email
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                  {recruiter.workEmail || 'Not specified'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <FiPhone size={11} className="text-orange-500" /> Work Phone
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block">
                  {recruiter.workPhone || 'Not specified'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Linked Company
                </span>
                <span className="text-sm font-semibold text-slate-800 mt-0.5 block truncate">
                  {company.name || 'Not linked'}
                </span>
              </div>
            </div>

            {/* Recruiter bio */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Recruiter Bio
              </span>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {recruiter.bio || (
                  <span className="text-slate-400 italic">
                    No recruiter bio written yet.
                  </span>
                )}
              </p>
            </div>
          </div>
        ) : (
          /* EDIT MODE — RECRUITER */
          <form onSubmit={handleSaveRecruiter} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Designation *
                </label>
                <input
                  type="text"
                  required
                  value={recruiterForm.designation}
                  onChange={(e) =>
                    setRecruiterForm({
                      ...recruiterForm,
                      designation: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  placeholder="Kitchen Operations & HR"
                  value={recruiterForm.department}
                  onChange={(e) =>
                    setRecruiterForm({
                      ...recruiterForm,
                      department: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  placeholder="hr@yourhotel.com"
                  value={recruiterForm.workEmail}
                  onChange={(e) =>
                    setRecruiterForm({
                      ...recruiterForm,
                      workEmail: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Phone
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={recruiterForm.workPhone}
                  onChange={(e) =>
                    setRecruiterForm({
                      ...recruiterForm,
                      workPhone: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={recruiterForm.hiringAuthority}
                onChange={(e) =>
                  setRecruiterForm({
                    ...recruiterForm,
                    hiringAuthority: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-orange-500"
              />
              I have hiring authority to make recruitment decisions
            </label>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Recruiter Bio
              </label>
              <textarea
                rows={3}
                maxLength={1000}
                placeholder="Brief introduction about your hiring role and team..."
                value={recruiterForm.bio}
                onChange={(e) =>
                  setRecruiterForm({ ...recruiterForm, bio: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="submit"
                disabled={savingRecruiter}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 hover:bg-orange-500 disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-sm transition-colors cursor-pointer"
              >
                <FiSave size={15} />
                {savingRecruiter ? 'Updating...' : 'Update Recruiter Profile'}
              </button>

              <button
                type="button"
                onClick={cancelRecruiterEdit}
                disabled={savingRecruiter}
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

export default EmployerCompanyPage;