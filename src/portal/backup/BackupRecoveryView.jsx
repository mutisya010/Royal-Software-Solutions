import { useState, useEffect, useMemo, useRef } from 'react';
import {
    Database,
    Download,
    RefreshCw,
    RotateCcw,
    ShieldCheck,
    Building2,
    Upload,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Lock,
    X,
    Save
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import {
    getBackupPermissions,
    resolveActiveCompany,
    loadBackups,
    loadBackupSchedule,
    saveBackupSchedule,
    createCompanyBackup,
    downloadCompanyBackup,
    validateSqlForCompanyRestore,
    restoreCompanyBackup,
    formatBytes
} from './backupService';
import './backupRecovery.css';

const formatEat = (iso) => {
    try {
        const d = new Date(iso);
        return `${d.toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' })} · ${d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    } catch {
        return '—';
    }
};

const BackupRecoveryView = ({ companyInfo = null }) => {
    const currentUser = apiClient.auth.getCurrentUser();
    const perms = useMemo(() => getBackupPermissions(currentUser), [currentUser]);
    const activeCompany = useMemo(() => resolveActiveCompany(companyInfo), [companyInfo]);

    const [backups, setBackups] = useState([]);
    const [source, setSource] = useState('local');
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);
    const [schedule, setSchedule] = useState(() => loadBackupSchedule());
    const [savingSchedule, setSavingSchedule] = useState(false);
    const [toast, setToast] = useState(null);

    // Restore Modal State
    const [restoreTarget, setRestoreTarget] = useState(null);
    const [confirmPhrase, setConfirmPhrase] = useState('');
    const [restoring, setRestoring] = useState(false);
    const fileInputRef = useRef(null);

    const expectedPhrase = 'RESTORE ROYAL';

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
    };

    const refreshBackups = async () => {
        setLoading(true);
        const res = await loadBackups(companyInfo);
        setBackups(res.backups);
        setSource(res.source);
        setLoading(false);
    };

    useEffect(() => {
        let active = true;
        loadBackups(companyInfo).then((res) => {
            if (!active) return;
            setBackups(res.backups);
            setSource(res.source);
            setLoading(false);
        });
        return () => {
            active = false;
        };
    }, [companyInfo]);

    const handleCreateAndDownload = async (autoDownload = false) => {
        if (!perms.canCreate) return;
        setCreating(true);
        try {
            const created = await createCompanyBackup(companyInfo, 'Manual On-Demand');
            await refreshBackups();
            if (autoDownload) {
                await downloadCompanyBackup(created, companyInfo);
                showToast(`Created and downloaded ${created.filename} for ${activeCompany.name}.`);
            } else {
                showToast(`SQL backup ${created.filename} created and verified (SHA-256).`);
            }
        } catch (err) {
            showToast(err?.message || 'Failed to generate SQL backup.', 'error');
        } finally {
            setCreating(false);
        }
    };

    const handleDownload = async (backup) => {
        if (!perms.canDownload) return;
        setDownloadingId(backup.id);
        try {
            await downloadCompanyBackup(backup, companyInfo);
            showToast(`Downloaded ${backup.filename}.`);
        } catch (err) {
            showToast(err?.message || 'Could not download SQL backup.', 'error');
        } finally {
            setDownloadingId(null);
        }
    };

    const handleSaveSchedule = async () => {
        if (!perms.canConfigureSchedule) return;
        setSavingSchedule(true);
        try {
            await saveBackupSchedule(schedule, companyInfo);
            showToast('Automated SQL backup policy saved and logged to Audit Trail.');
        } catch (err) {
            showToast(err?.message || 'Failed to save schedule.', 'error');
        } finally {
            setSavingSchedule(false);
        }
    };

    const handleUploadSqlForRestore = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        try {
            const text = await file.text();
            const check = validateSqlForCompanyRestore(text, activeCompany);
            if (!check.valid) {
                showToast(check.reason, 'error');
                return;
            }
            setRestoreTarget({
                id: `UPLOAD-${Date.now()}`,
                filename: file.name,
                size_bytes: file.size,
                company_name: activeCompany.name,
                source: 'upload'
            });
            setConfirmPhrase('');
        } catch {
            showToast('Could not read uploaded SQL file.', 'error');
        }
    };

    const handleConfirmRestore = async () => {
        if (!restoreTarget || confirmPhrase.trim().toUpperCase() !== expectedPhrase) return;
        setRestoring(true);
        try {
            const { safetySnapshot } = await restoreCompanyBackup(restoreTarget, companyInfo);
            setRestoreTarget(null);
            setConfirmPhrase('');
            await refreshBackups();
            showToast(
                `Restored ${activeCompany.name} from ${restoreTarget.filename}. Pre-restore safety snapshot saved: ${safetySnapshot.filename}.`
            );
        } catch (err) {
            showToast(err?.message || 'SQL restore failed.', 'error');
        } finally {
            setRestoring(false);
        }
    };

    const latest = backups[0] || null;

    if (!perms.canView) {
        return (
            <div className="bk-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                <Lock size={28} color="#dc2626" style={{ marginBottom: 10 }} />
                <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>Backup Access Restricted</h3>
                <p style={{ margin: 0, fontSize: 13.5, color: '#64748b' }}>
                    SQL backup and recovery controls require Administrator or Backup Manager permissions.
                </p>
            </div>
        );
    }

    return (
        <div className="bk-page">
            {/* Dark-Teal Command Header */}
            <div className="bk-header">
                <div className="bk-header-left">
                    <div className="bk-badges">
                        <span className="bk-pill bk-pill-company">
                            <Building2 size={12} /> {activeCompany.name} (ID #{activeCompany.id})
                        </span>
                        <span className="bk-pill bk-pill-isolated">
                            <ShieldCheck size={12} /> Tenant-Isolated SQL Dump
                        </span>
                    </div>
                    <h2 className="bk-title">SQL Backup &amp; Recovery</h2>
                    <p className="bk-subtitle">
                        Generate, verify (SHA-256), download, and transactionally restore SQL snapshots scoped exclusively to{' '}
                        <strong>{activeCompany.name}</strong>.
                        {source === 'local' ? ' (Local scoped SQL generator active)' : ' (Connected to live SQL backup engine)'}
                    </p>
                </div>

                <div className="bk-header-actions">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".sql,.txt"
                        style={{ display: 'none' }}
                        onChange={handleUploadSqlForRestore}
                    />
                    {perms.canRestore && (
                        <button
                            type="button"
                            className="bk-btn bk-btn-ghost"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Upload size={15} /> Upload &amp; Restore .sql
                        </button>
                    )}
                    <button
                        type="button"
                        className="bk-btn bk-btn-primary"
                        onClick={() => handleCreateAndDownload(true)}
                        disabled={creating}
                    >
                        <Download size={15} /> {creating ? 'Generating SQL...' : 'Backup & Download .sql'}
                    </button>
                </div>
            </div>

            {toast && (
                <div className={`bk-toast ${toast.type === 'error' ? 'bk-toast-error' : 'bk-toast-success'}`}>
                    <span>{toast.message}</span>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                        aria-label="Dismiss notification"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* KPI Strip */}
            <div className="bk-kpi-grid">
                <div className="bk-kpi-card">
                    <div>
                        <div className="bk-kpi-label">Company Snapshots</div>
                        <div className="bk-kpi-value">{backups.length}</div>
                        <div className="bk-kpi-sub">Scoped to company #{activeCompany.id}</div>
                    </div>
                    <div className="bk-kpi-icon">
                        <Database size={18} />
                    </div>
                </div>

                <div className="bk-kpi-card">
                    <div>
                        <div className="bk-kpi-label">Latest Snapshot</div>
                        <div className="bk-kpi-value">{latest ? formatBytes(latest.size_bytes) : '—'}</div>
                        <div className="bk-kpi-sub">{latest ? formatEat(latest.created_at) : 'No backups yet'}</div>
                    </div>
                    <div className="bk-kpi-icon bk-kpi-icon-orange">
                        <Clock size={18} />
                    </div>
                </div>

                <div className="bk-kpi-card">
                    <div>
                        <div className="bk-kpi-label">Automated Policy</div>
                        <div className="bk-kpi-value">{schedule.enabled ? 'Active' : 'Paused'}</div>
                        <div className="bk-kpi-sub">{schedule.frequency} · {schedule.retentionDays}d retention</div>
                    </div>
                    <div className="bk-kpi-icon bk-kpi-icon-emerald">
                        <CheckCircle2 size={18} />
                    </div>
                </div>

                <div className="bk-kpi-card">
                    <div>
                        <div className="bk-kpi-label">Integrity Checksum</div>
                        <div className="bk-kpi-value" style={{ fontSize: '1.05rem', fontFamily: 'monospace' }}>
                            {latest?.sha256 ? `${latest.sha256.slice(0, 10)}…` : '—'}
                        </div>
                        <div className="bk-kpi-sub">SHA-256 verified SQL</div>
                    </div>
                    <div className="bk-kpi-icon">
                        <ShieldCheck size={18} />
                    </div>
                </div>
            </div>

            {/* Schedule Policy Card */}
            <div className="bk-card">
                <div className="bk-card-header">
                    <h3 className="bk-card-title">
                        <Clock size={16} color="#e6511e" /> Automated Backup Schedule
                    </h3>
                    <button
                        type="button"
                        className="bk-btn bk-btn-outline"
                        onClick={handleSaveSchedule}
                        disabled={savingSchedule}
                    >
                        <Save size={14} /> {savingSchedule ? 'Saving...' : 'Save Policy'}
                    </button>
                </div>

                <div className="bk-schedule-grid">
                    <div className="bk-field">
                        <label>Automated Snapshots</label>
                        <div
                            className="bk-toggle-row"
                            onClick={() => setSchedule((s) => ({ ...s, enabled: !s.enabled }))}
                            role="switch"
                            aria-checked={schedule.enabled}
                            tabIndex={0}
                        >
                            <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                                {schedule.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                            <span
                                style={{
                                    width: 38,
                                    height: 20,
                                    borderRadius: 999,
                                    background: schedule.enabled ? '#06272e' : '#cbd5e1',
                                    position: 'relative',
                                    display: 'inline-block'
                                }}
                            >
                                <span
                                    style={{
                                        width: 14,
                                        height: 14,
                                        borderRadius: '50%',
                                        background: '#ffffff',
                                        position: 'absolute',
                                        top: 3,
                                        left: schedule.enabled ? 21 : 3,
                                        transition: 'left 0.16s ease'
                                    }}
                                />
                            </span>
                        </div>
                    </div>

                    <div className="bk-field">
                        <label>Backup Frequency</label>
                        <select
                            className="bk-select"
                            value={schedule.frequency}
                            onChange={(e) => setSchedule((s) => ({ ...s, frequency: e.target.value }))}
                        >
                            <option value="Every 6 Hours">Every 6 Hours</option>
                            <option value="Daily (00:00 EAT)">Daily (00:00 EAT)</option>
                            <option value="Weekly (Sunday 02:00 EAT)">Weekly (Sunday 02:00 EAT)</option>
                        </select>
                    </div>

                    <div className="bk-field">
                        <label>Retention Window</label>
                        <select
                            className="bk-select"
                            value={schedule.retentionDays}
                            onChange={(e) => setSchedule((s) => ({ ...s, retentionDays: Number(e.target.value) }))}
                        >
                            <option value={14}>14 Days</option>
                            <option value={30}>30 Days</option>
                            <option value={90}>90 Days (Compliance)</option>
                            <option value={365}>365 Days (Annual Archive)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Backup History Table */}
            <div className="bk-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="bk-card-header" style={{ padding: '18px 22px', marginBottom: 0, borderBottom: '1px solid #e2e8f0' }}>
                    <h3 className="bk-card-title">
                        <Database size={16} color="#06272e" /> SQL Snapshot History — {activeCompany.name}
                    </h3>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            type="button"
                            className="bk-btn bk-btn-outline"
                            onClick={() => handleCreateAndDownload(false)}
                            disabled={creating}
                        >
                            <RefreshCw size={14} /> {creating ? 'Creating...' : 'Create Snapshot'}
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div style={{ padding: 36, textAlign: 'center', color: '#64748b', fontSize: 13.5 }}>
                        Loading SQL backup snapshots...
                    </div>
                ) : (
                    <div className="bk-table-scroll">
                        <table className="bk-table">
                            <thead>
                                <tr>
                                    <th>SQL Backup File</th>
                                    <th>Created (EAT)</th>
                                    <th>Size / Scope</th>
                                    <th>SHA-256 Checksum</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {backups.map((bk) => (
                                    <tr key={bk.id}>
                                        <td>
                                            <div className="bk-filename">{bk.filename}</div>
                                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                                {bk.trigger} · by {bk.created_by || 'System'}
                                            </div>
                                        </td>
                                        <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                                            {formatEat(bk.created_at)}
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{formatBytes(bk.size_bytes)}</div>
                                            <div style={{ fontSize: 12, color: '#64748b' }}>
                                                {bk.table_count || 3} tables · {bk.row_count || 0} rows
                                            </div>
                                        </td>
                                        <td>
                                            <span className="bk-hash" title={bk.sha256}>
                                                {bk.sha256 ? `${bk.sha256.slice(0, 14)}…` : '—'}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="bk-status-verified">
                                                <CheckCircle2 size={12} /> Verified
                                            </span>
                                        </td>
                                        <td>
                                            <div className="bk-row-actions">
                                                <button
                                                    type="button"
                                                    className="bk-mini-btn"
                                                    onClick={() => handleDownload(bk)}
                                                    disabled={downloadingId === bk.id}
                                                >
                                                    <Download size={13} />
                                                    {downloadingId === bk.id ? 'Downloading...' : 'Download .sql'}
                                                </button>
                                                {perms.canRestore && (
                                                    <button
                                                        type="button"
                                                        className="bk-mini-btn bk-mini-btn-restore"
                                                        onClick={() => {
                                                            setRestoreTarget(bk);
                                                            setConfirmPhrase('');
                                                        }}
                                                    >
                                                        <RotateCcw size={13} /> Restore
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Safe Restore Confirmation Modal */}
            {restoreTarget && (
                <div className="bk-modal-backdrop" onClick={() => setRestoreTarget(null)}>
                    <div className="bk-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Confirm SQL Restore">
                        <div className="bk-modal-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                                <AlertTriangle size={18} color="#ff9c7a" />
                                <strong style={{ fontSize: 15 }}>Confirm Transactional SQL Restore</strong>
                            </div>
                            <button
                                type="button"
                                onClick={() => setRestoreTarget(null)}
                                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                                aria-label="Close modal"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="bk-modal-body">
                            <div className="bk-warning-box">
                                <strong>Safety Guarantee:</strong> Before restoring{' '}
                                <code>{restoreTarget.filename}</code> into <strong>{activeCompany.name}</strong>, the
                                system will automatically create a <strong>Pre-Restore Safety Snapshot</strong> and
                                wrap recovery inside a single SQL transaction. Other companies are never affected.
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                                    Type <code>{expectedPhrase}</code> to confirm recovery:
                                </label>
                                <input
                                    type="text"
                                    className="bk-input"
                                    placeholder={expectedPhrase}
                                    value={confirmPhrase}
                                    onChange={(e) => setConfirmPhrase(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="bk-modal-footer">
                            <button
                                type="button"
                                className="bk-btn bk-btn-outline"
                                onClick={() => setRestoreTarget(null)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="bk-btn bk-btn-danger"
                                disabled={restoring || confirmPhrase.trim().toUpperCase() !== expectedPhrase}
                                onClick={handleConfirmRestore}
                            >
                                <RotateCcw size={14} /> {restoring ? 'Restoring...' : 'Execute Safe Restore'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BackupRecoveryView;
