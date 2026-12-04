import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  FiUpload,
  FiFileText,
  FiStar,
  FiTrash2,
  FiPlus,
  FiCheckCircle,
  FiAlertCircle,
  FiDownload,
} from 'react-icons/fi';
import { documentsApi } from '../../api/documentsApi';
import { jobseekerApi } from '../../api/jobseekerApi';
import { extractApiError } from '../../utils/errorHandler';

const PROFICIENCY_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

const JobseekerResumeExperiencePage = () => {
  const { careerProfile, reloadCandidateWorkspace } = useOutletContext();
  const [documents, setDocuments] = useState([]);
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);

  const [skillForm, setSkillForm] = useState({
    skillName: '',
    proficiencyLevel: 'ADVANCED',
    yearsOfExperience: 2,
  });

  const [expForm, setExpForm] = useState({
    jobTitle: '',
    organizationName: '',
    propertyType: '5-Star Hotel',
    location: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    responsibilities: '',
  });

  const [eduForm, setEduForm] = useState({
    institutionName: '',
    degreeOrDiploma: '',
    fieldOfStudy: 'Culinary Arts & Hospitality',
    startYear: 2018,
    endYear: 2021,
    gradeOrPercentage: '',
    currentlyStudying: false,
  });

  const loadDocuments = useCallback(async () => {
    try {
      const pageData = await documentsApi.getMyDocuments({ page: 0, size: 20 });
      setDocuments((pageData?.content || []).filter((d) => d.uploadStatus === 'UPLOADED'));
    } catch {
      // Ignore load errors
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const notify = (type, text) => setBanner({ type, text });

  const handleUploadFile = async (e, documentType) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await documentsApi.uploadDocument({
        file,
        documentType,
        title: file.name,
        setAsPrimary: documentType === 'RESUME',
      });
      notify('success', `${documentType} uploaded to AWS S3.`);
      loadDocuments();
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'File upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (documentId) => {
    try {
      await documentsApi.markAsPrimary(documentId);
      notify('success', 'Primary resume updated.');
      loadDocuments();
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to set primary resume.'));
    }
  };

  const handleDownloadDocument = async (documentId) => {
    try {
      const urlData = await documentsApi.getDownloadUrl(documentId);
      if (urlData?.downloadUrl) {
        window.open(urlData.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      notify('error', extractApiError(err, 'Unable to generate download link.'));
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm('Delete this document from AWS S3?')) return;
    try {
      await documentsApi.deleteDocument(documentId);
      notify('success', 'Document deleted.');
      loadDocuments();
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to delete document.'));
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await jobseekerApi.addSkill({
        skillName: skillForm.skillName.trim(),
        proficiencyLevel: skillForm.proficiencyLevel,
        yearsOfExperience: Number(skillForm.yearsOfExperience),
      });
      setSkillForm({ skillName: '', proficiencyLevel: 'ADVANCED', yearsOfExperience: 2 });
      notify('success', 'Skill added.');
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to add skill.'));
    }
  };

  const handleDeleteSkill = async (skillId) => {
    try {
      await jobseekerApi.deleteSkill(skillId);
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to remove skill.'));
    }
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    try {
      await jobseekerApi.addExperience({
        jobTitle: expForm.jobTitle.trim(),
        organizationName: expForm.organizationName.trim(),
        propertyType: expForm.propertyType.trim() || undefined,
        location: expForm.location.trim() || undefined,
        startDate: expForm.startDate,
        endDate: expForm.currentlyWorking ? undefined : expForm.endDate || undefined,
        currentlyWorking: Boolean(expForm.currentlyWorking),
        responsibilities: expForm.responsibilities.trim() || undefined,
      });
      setExpForm({
        jobTitle: '',
        organizationName: '',
        propertyType: '5-Star Hotel',
        location: '',
        startDate: '',
        endDate: '',
        currentlyWorking: false,
        responsibilities: '',
      });
      notify('success', 'Work experience added.');
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to add work experience.'));
    }
  };

  const handleDeleteExperience = async (expId) => {
    try {
      await jobseekerApi.deleteExperience(expId);
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to delete work experience.'));
    }
  };

  const handleAddEducation = async (e) => {
    e.preventDefault();
    try {
      await jobseekerApi.addEducation({
        institutionName: eduForm.institutionName.trim(),
        degreeOrDiploma: eduForm.degreeOrDiploma.trim(),
        fieldOfStudy: eduForm.fieldOfStudy.trim() || undefined,
        startYear: Number(eduForm.startYear),
        endYear: eduForm.currentlyStudying ? undefined : Number(eduForm.endYear),
        gradeOrPercentage: eduForm.gradeOrPercentage.trim() || undefined,
        currentlyStudying: Boolean(eduForm.currentlyStudying),
      });
      setEduForm({
        institutionName: '',
        degreeOrDiploma: '',
        fieldOfStudy: 'Culinary Arts & Hospitality',
        startYear: 2018,
        endYear: 2021,
        gradeOrPercentage: '',
        currentlyStudying: false,
      });
      notify('success', 'Education added.');
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to add education.'));
    }
  };

  const handleDeleteEducation = async (eduId) => {
    try {
      await jobseekerApi.deleteEducation(eduId);
      reloadCandidateWorkspace();
    } catch (err) {
      notify('error', extractApiError(err, 'Failed to delete education.'));
    }
  };

  const skills = careerProfile?.skills || [];
  const experiences = careerProfile?.experiences || [];
  const educations = careerProfile?.educations || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Resume, Skills &amp; Experience
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload your S3 resume and build a verified hospitality track record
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

      {/* 1. AWS S3 Documents & Resumes */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Resumes &amp; Certificates (AWS S3)
            </h2>
            <p className="text-xs text-slate-500">
              Your primary resume is attached automatically when applying to jobs
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer">
              <FiUpload /> {uploading ? 'Uploading...' : 'Upload Resume'}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                disabled={uploading}
                onChange={(e) => handleUploadFile(e, 'RESUME')}
                className="hidden"
              />
            </label>

            <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer">
              <FiUpload /> Upload Certificate
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                disabled={uploading}
                onChange={(e) => handleUploadFile(e, 'CERTIFICATE')}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {documents.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            No resumes or certificates uploaded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FiFileText className="text-orange-500 w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">
                      {doc.title || doc.originalFileName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {doc.documentType}
                      {doc.primaryDocument ? ' • Primary Resume' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {doc.documentType === 'RESUME' && !doc.primaryDocument && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(doc.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg hover:border-orange-500"
                    >
                      <FiStar size={12} /> Set Primary
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDownloadDocument(doc.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg"
                  >
                    <FiDownload size={12} /> View
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Culinary & Hospitality Skills */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <h2 className="text-lg font-extrabold text-slate-900">Culinary &amp; Operational Skills</h2>

        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold"
              >
                {s.skillName} ({s.proficiencyLevel} • {s.yearsOfExperience ?? 0}y)
                <button
                  type="button"
                  onClick={() => handleDeleteSkill(s.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FiTrash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Skill (e.g. HACCP, Tandoor, Latte Art)"
            value={skillForm.skillName}
            onChange={(e) => setSkillForm({ ...skillForm, skillName: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <select
            value={skillForm.proficiencyLevel}
            onChange={(e) => setSkillForm({ ...skillForm, proficiencyLevel: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-slate-50"
          >
            {PROFICIENCY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            max={60}
            placeholder="Years"
            value={skillForm.yearsOfExperience}
            onChange={(e) => setSkillForm({ ...skillForm, yearsOfExperience: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
          >
            <FiPlus /> Add Skill
          </button>
        </form>
      </div>

      {/* 3. Work Experience */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <h2 className="text-lg font-extrabold text-slate-900">Hotel &amp; Kitchen Experience</h2>

        {experiences.map((exp) => (
          <div
            key={exp.id}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
          >
            <div>
              <p className="font-bold text-sm text-slate-900">
                {exp.jobTitle} — {exp.organizationName}
              </p>
              <p className="text-xs text-slate-600">
                {exp.propertyType} • {exp.location} ({exp.startDate} –{' '}
                {exp.currentlyWorking ? 'Present' : exp.endDate || 'N/A'})
              </p>
              {exp.responsibilities && (
                <p className="text-xs text-slate-500 mt-1">{exp.responsibilities}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleDeleteExperience(exp.id)}
              className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg"
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        ))}

        <form onSubmit={handleAddExperience} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Role (e.g. Sous Chef)"
            value={expForm.jobTitle}
            onChange={(e) => setExpForm({ ...expForm, jobTitle: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            placeholder="Hotel / Restaurant Name"
            value={expForm.organizationName}
            onChange={(e) => setExpForm({ ...expForm, organizationName: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="City (e.g. Hyderabad)"
            value={expForm.location}
            onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Start Date *</label>
            <input
              type="date"
              required
              value={expForm.startDate}
              onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">End Date</label>
            <input
              type="date"
              disabled={expForm.currentlyWorking}
              value={expForm.endDate}
              onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm disabled:bg-slate-100"
            />
          </div>
          <div className="flex flex-col justify-end gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={expForm.currentlyWorking}
                onChange={(e) => setExpForm({ ...expForm, currentlyWorking: e.target.checked })}
              />
              Currently Working Here
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
            >
              <FiPlus /> Add Experience
            </button>
          </div>
        </form>
      </div>

      {/* 4. Education */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <h2 className="text-lg font-extrabold text-slate-900">
          Hospitality Education &amp; Culinary Diplomas
        </h2>

        {educations.map((edu) => (
          <div
            key={edu.id}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
          >
            <div>
              <p className="font-bold text-sm text-slate-900">
                {edu.degreeOrDiploma} — {edu.institutionName}
              </p>
              <p className="text-xs text-slate-600">
                {edu.fieldOfStudy} ({edu.startYear} –{' '}
                {edu.currentlyStudying ? 'Present' : edu.endYear})
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteEducation(edu.id)}
              className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg"
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        ))}

        <form onSubmit={handleAddEducation} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Institute (e.g. IHM Hyderabad)"
            value={eduForm.institutionName}
            onChange={(e) => setEduForm({ ...eduForm, institutionName: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <input
            type="text"
            required
            placeholder="Degree / Diploma"
            value={eduForm.degreeOrDiploma}
            onChange={(e) => setEduForm({ ...eduForm, degreeOrDiploma: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <input
            type="number"
            required
            min={1960}
            max={2100}
            placeholder="Start Year"
            value={eduForm.startYear}
            onChange={(e) => setEduForm({ ...eduForm, startYear: e.target.value })}
            className="px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
          >
            <FiPlus /> Add Education
          </button>
        </form>
      </div>
    </div>
  );
};

export default JobseekerResumeExperiencePage;