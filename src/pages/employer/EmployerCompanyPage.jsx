import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FiUpload, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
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

const EmployerCompanyPage = () => {
  const { user } = useAuth();
  const { activeCompany, employerProfile, selectedCompanyId, reloadWorkspace } = useOutletContext();
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [savingCompany, setSavingCompany] = useState(false);
  const [savingRecruiter, setSavingRecruiter] = useState(false);

  const [companyForm, setCompanyForm] = useState({
    name: '',
    hospitalityType: 'FINE_DINING_RESTAURANT',
    tagline: '',
    description: '',
    cuisineFocusInput: '',
    companySize: 'SIZE_11_50',
    foundedYear: 2020,
    websiteUrl: '',
    officialEmail: '',
    contactPhone: '',
    addressLine: '',
    city: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    postalCode: '',
    gstOrRegistrationNumber: '',
    fssaiLicenseNumber: '',
  });

  const [recruiterForm, setRecruiterForm] = useState({
    designation: 'Head of Culinary & Talent Acquisition',
    department: 'Kitchen Operations & HR',
    workEmail: '',
    workPhone: '',
    hiringAuthority: true,
    bio: '',
  });

  useEffect(() => {
    if (activeCompany) {
      setCompanyForm({
        name: activeCompany.name || '',
        hospitalityType: activeCompany.hospitalityType || 'FINE_DINING_RESTAURANT',
        tagline: activeCompany.tagline || '',
        description: activeCompany.description || '',
        cuisineFocusInput: (activeCompany.cuisineFocus || []).join(', '),
        companySize: activeCompany.companySize || 'SIZE_11_50',
        foundedYear: activeCompany.foundedYear || 2020,
        websiteUrl: activeCompany.websiteUrl || '',
        officialEmail: activeCompany.officialEmail || '',
        contactPhone: activeCompany.contactPhone || '',
        addressLine: activeCompany.addressLine || '',
        city: activeCompany.city || 'Hyderabad',
        state: activeCompany.state || 'Telangana',
        country: activeCompany.country || 'India',
        postalCode: activeCompany.postalCode || '',
        gstOrRegistrationNumber: activeCompany.gstOrRegistrationNumber || '',
        fssaiLicenseNumber: activeCompany.fssaiLicenseNumber || '',
      });
    }
  }, [activeCompany]);

  useEffect(() => {
    if (employerProfile) {
      setRecruiterForm({
        designation: employerProfile.designation || 'Hiring Manager',
        department: employerProfile.department || '',
        workEmail: employerProfile.workEmail || user?.email || '',
        workPhone: employerProfile.workPhone || user?.phone || '',
        hiringAuthority: employerProfile.hiringAuthority ?? true,
        bio: employerProfile.bio || '',
      });
    }
  }, [employerProfile, user]);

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
        foundedYear: companyForm.foundedYear ? Number(companyForm.foundedYear) : undefined,
        websiteUrl: companyForm.websiteUrl.trim() || undefined,
        officialEmail: companyForm.officialEmail.trim() || undefined,
        contactPhone: companyForm.contactPhone.trim() || undefined,
        addressLine: companyForm.addressLine.trim() || undefined,
        city: companyForm.city.trim(),
        state: companyForm.state.trim() || undefined,
        country: companyForm.country.trim() || 'India',
        postalCode: companyForm.postalCode.trim() || undefined,
        gstOrRegistrationNumber: companyForm.gstOrRegistrationNumber.trim() || undefined,
        fssaiLicenseNumber: companyForm.fssaiLicenseNumber.trim() || undefined,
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

      setBanner({ type: 'success', text: `Company "${saved.name}" saved & linked!` });
      await reloadWorkspace();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to save company details.') });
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
        designation: recruiterForm.designation.trim(),
        department: recruiterForm.department.trim() || undefined,
        workEmail: recruiterForm.workEmail.trim() || undefined,
        workPhone: recruiterForm.workPhone.trim() || undefined,
        hiringAuthority: Boolean(recruiterForm.hiringAuthority),
        bio: recruiterForm.bio.trim() || undefined,
      });
      setBanner({ type: 'success', text: 'Recruiter profile updated.' });
      await reloadWorkspace();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Failed to update recruiter profile.') });
    } finally {
      setSavingRecruiter(false);
    }
  };

  const handleUploadAsset = async (e, documentType) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCompanyId) return;
    try {
      await employerApi.uploadCompanyDocument({
        file,
        documentType,
        companyId: selectedCompanyId,
        title: `${companyForm.name || 'Company'} ${documentType}`,
        setAsPrimary: true,
      });
      setBanner({ type: 'success', text: `${documentType} uploaded to AWS S3!` });
      await reloadWorkspace();
    } catch (err) {
      setBanner({ type: 'error', text: extractApiError(err, 'Document upload failed.') });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Company &amp; Recruiter Profile
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your hospitality property branding, GST/FSSAI compliance credentials, and recruiter
          details
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Hospitality Company Form */}
        <form
          onSubmit={handleSaveCompany}
          className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              {selectedCompanyId ? 'Hospitality Property Details' : 'Register Hospitality Company'}
            </h2>

            {selectedCompanyId && (
              <div className="flex gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 text-xs font-bold cursor-pointer hover:bg-orange-100">
                  <FiUpload /> Logo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleUploadAsset(e, 'COMPANY_LOGO')}
                    className="hidden"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-200">
                  <FiUpload /> FSSAI/GST Doc
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleUploadAsset(e, 'COMPANY_LICENSE')}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
              <input
                type="text"
                required
                minLength={2}
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Hospitality Type *
              </label>
              <select
                value={companyForm.hospitalityType}
                onChange={(e) =>
                  setCompanyForm({ ...companyForm, hospitalityType: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
              >
                {HOSPITALITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company Size *</label>
              <select
                value={companyForm.companySize}
                onChange={(e) => setCompanyForm({ ...companyForm, companySize: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
              >
                {COMPANY_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('SIZE_', '').replace('_', '–')} Staff
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tagline</label>
              <input
                type="text"
                value={companyForm.tagline}
                onChange={(e) => setCompanyForm({ ...companyForm, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={companyForm.city}
                onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
              <input
                type="text"
                value={companyForm.state}
                onChange={(e) => setCompanyForm({ ...companyForm, state: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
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
                  setCompanyForm({ ...companyForm, gstOrRegistrationNumber: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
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
                  setCompanyForm({ ...companyForm, fssaiLicenseNumber: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Official Email</label>
              <input
                type="email"
                value={companyForm.officialEmail}
                onChange={(e) => setCompanyForm({ ...companyForm, officialEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="tel"
                value={companyForm.contactPhone}
                onChange={(e) => setCompanyForm({ ...companyForm, contactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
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
                setCompanyForm({ ...companyForm, cuisineFocusInput: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Property Description
            </label>
            <textarea
              rows={3}
              value={companyForm.description}
              onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingCompany}
            className="px-7 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-sm shadow-sm"
          >
            {savingCompany ? 'Saving Company...' : 'Save Company Details'}
          </button>
        </form>

        {/* Right Column: Recruiter Profile */}
        <form
          onSubmit={handleSaveRecruiter}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4 h-fit"
        >
          <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
            Recruiter Profile
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
            <input
              type="text"
              required
              value={recruiterForm.designation}
              onChange={(e) =>
                setRecruiterForm({ ...recruiterForm, designation: e.target.value })
              }
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={recruiterForm.department}
              onChange={(e) => setRecruiterForm({ ...recruiterForm, department: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Work Email</label>
            <input
              type="email"
              value={recruiterForm.workEmail}
              onChange={(e) => setRecruiterForm({ ...recruiterForm, workEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Work Phone</label>
            <input
              type="tel"
              value={recruiterForm.workPhone}
              onChange={(e) => setRecruiterForm({ ...recruiterForm, workPhone: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Bio</label>
            <textarea
              rows={3}
              value={recruiterForm.bio}
              onChange={(e) => setRecruiterForm({ ...recruiterForm, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingRecruiter}
            className="w-full py-3 bg-slate-900 hover:bg-orange-500 text-white font-bold rounded-xl text-sm transition-colors"
          >
            {savingRecruiter ? 'Updating...' : 'Update Recruiter Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployerCompanyPage;