import { useCallback, useEffect, useState } from 'react';
import { FiDownload, FiMail, FiRefreshCw } from 'react-icons/fi';
import { adminApi } from '../../api/adminApi';
import { extractApiError } from '../../utils/errorHandler';

const AdminLogsPage = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [moderationLogs, setModerationLogs] = useState([]);
  const [banner, setBanner] = useState('');

  const loadLogs = useCallback(async () => {
    const [audRes, mailRes, modRes] = await Promise.allSettled([
      adminApi.searchAuditLogs({ page: 0, size: 30 }),
      adminApi.getEmailLogs({ page: 0, size: 30 }),
      adminApi.getModerationLogs({ page: 0, size: 30 }),
    ]);
    if (audRes.status === 'fulfilled') setAuditLogs(audRes.value?.content || []);
    if (mailRes.status === 'fulfilled') setEmailLogs(mailRes.value?.content || []);
    if (modRes.status === 'fulfilled') setModerationLogs(modRes.value?.content || []);
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleExportCsv = async () => {
    try {
      const blob = await adminApi.exportAuditLogsCsv({ maxRows: 1000 });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chefsetu-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setBanner(extractApiError(err, 'CSV export failed.'));
    }
  };

  const handleRetryEmail = async (emailLogId) => {
    try {
      await adminApi.retryFailedEmail(emailLogId);
      setBanner('Email retry triggered.');
      loadLogs();
    } catch (err) {
      setBanner(extractApiError(err, 'Email retry failed.'));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Audit, Email &amp; Moderation Logs
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Security trail CSV export, Gmail SMTP delivery logs, and admin moderation history
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-orange-500 text-white text-xs font-bold rounded-xl transition-colors"
        >
          <FiDownload /> Export Audit CSV
        </button>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm font-medium">
          {banner}
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900">
          Security Audit Trail ({auditLogs.length})
        </h2>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex flex-wrap justify-between gap-2"
            >
              <span>
                <strong>[{log.moduleName}]</strong> {log.action} ({log.httpMethod}{' '}
                {log.endpointPath}) — {log.actorEmail || 'Anonymous'}
              </span>
              <span
                className={`font-bold ${
                  log.outcome === 'SUCCESS' ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                {log.outcome} ({log.httpStatus})
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <FiMail className="text-orange-500" /> Gmail SMTP Delivery Logs ({emailLogs.length})
        </h2>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {emailLogs.map((mail) => (
            <div
              key={mail.id}
              className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {mail.subject} ({mail.recipientEmail})
                </p>
                <p className="text-slate-500">
                  {mail.category} • Status: <strong>{mail.status}</strong>
                </p>
              </div>
              {mail.status === 'FAILED' && (
                <button
                  type="button"
                  onClick={() => handleRetryEmail(mail.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white font-bold rounded-lg"
                >
                  <FiRefreshCw /> Retry
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900">
          Admin Moderation Actions ({moderationLogs.length})
        </h2>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {moderationLogs.map((m) => (
            <div key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <strong>{m.actionType}</strong> on {m.targetType} — {m.reason || 'No remarks'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminLogsPage;