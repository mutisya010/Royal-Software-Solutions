import { useState, useEffect } from 'react';
import {
    Mail,
    Server,
    Send,
    Save,
    RefreshCw,
    CheckCircle2,
    AlertTriangle,
    Eye,
    EyeOff,
    Bell,
    ShieldCheck,
    X
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import { recordAuditEvent } from '../audit/auditStore';
import './settingsRevamp.css';

const NOTIF_STORAGE_KEY = 'royal_email_notifications_v1';

const loadNotifPrefs = () => {
    try {
        const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch {
        // Ignore storage errors
    }
    return {
        quotations: true,
        followUps: true,
        invoices: true,
        maintenance: false
    };
};

const EmailSmtpView = ({ companyInfo = null }) => {
    const [provider, setProvider] = useState('RESEND');
    const [apiKey, setApiKey] = useState('');
    const [hasExistingKey, setHasExistingKey] = useState(false);
    const [fromName, setFromName] = useState('Royal Software Solutions');
    const [fromEmail, setFromEmail] = useState('onboarding@resend.dev');
    const [replyTo, setReplyTo] = useState('info@royalsoftwares.co.ke');
    const [isActive, setIsActive] = useState(true);

    const [smtpHost, setSmtpHost] = useState('smtp.gmail.com');
    const [smtpPort, setSmtpPort] = useState('587');
    const [smtpUsername, setSmtpUsername] = useState('');
    const [smtpPassword, setSmtpPassword] = useState('');
    const [smtpUseTls, setSmtpUseTls] = useState(true);

    const [showKey, setShowKey] = useState(false);
    const [showSmtpPass, setShowSmtpPass] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testEmail, setTestEmail] = useState('');
    const [feedback, setFeedback] = useState(null);
    const [notifs, setNotifs] = useState(() => loadNotifPrefs());

    const companyName = companyInfo?.name || 'Royal Software Solutions Ltd';

    useEffect(() => {
        let active = true;
        apiClient.emailConfig
            .get()
            .then((data) => {
                if (!active || !data) return;
                if (data.provider) setProvider(data.provider);
                if (data.api_key) {
                    setApiKey(data.api_key);
                    setHasExistingKey(true);
                } else if (data.masked_api_key) {
                    setApiKey(data.masked_api_key);
                    setHasExistingKey(true);
                }
                if (data.from_name) setFromName(data.from_name);
                if (data.from_email) setFromEmail(data.from_email);
                if (data.reply_to) setReplyTo(data.reply_to);
                if (data.is_active !== undefined) setIsActive(data.is_active);
                if (data.smtp_host) setSmtpHost(data.smtp_host);
                if (data.smtp_port) setSmtpPort(String(data.smtp_port));
                if (data.smtp_username) setSmtpUsername(data.smtp_username);
                if (data.smtp_password) setSmtpPassword(data.smtp_password);
                if (data.smtp_use_tls !== undefined) setSmtpUseTls(data.smtp_use_tls);
            })
            .catch((err) => {
                console.error('Failed to load email config:', err);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        try {
            setSaving(true);
            setFeedback(null);
            const payload = {
                provider,
                api_key: apiKey,
                from_name: fromName,
                from_email: fromEmail,
                reply_to: replyTo,
                is_active: isActive,
                smtp_host: smtpHost,
                smtp_port: parseInt(smtpPort, 10) || 587,
                smtp_username: smtpUsername,
                smtp_password: smtpPassword,
                smtp_use_tls: smtpUseTls
            };
            const saved = await apiClient.emailConfig.save(payload);
            if (saved) {
                if (saved.api_key) setApiKey(saved.api_key);
                setHasExistingKey(Boolean(saved.api_key || saved.masked_api_key));
            }
            recordAuditEvent({
                action: 'CONFIG_CHANGE',
                module: 'Settings',
                severity: 'warning',
                company_id: companyInfo?.id || 1,
                company_name: companyName,
                entity_type: 'EmailGateway',
                entity_id: provider,
                entity_label: provider === 'RESEND' ? 'Resend REST API' : `SMTP (${smtpHost})`,
                summary: `Updated ${provider} email dispatch configuration (${fromEmail}).`,
                changes: {
                    provider: { before: '—', after: provider },
                    from_email: { before: '—', after: fromEmail },
                    is_active: { before: '—', after: isActive }
                }
            });
            setFeedback({ type: 'success', message: 'Email & SMTP configuration saved to database successfully.' });
        } catch (err) {
            setFeedback({ type: 'error', message: err.message || 'Failed to save email configuration.' });
        } finally {
            setSaving(false);
        }
    };

    const handleTestSend = async () => {
        if (!testEmail.trim()) {
            setFeedback({ type: 'error', message: 'Enter a recipient email address to dispatch a live test.' });
            return;
        }
        try {
            setTesting(true);
            setFeedback(null);
            const res = await apiClient.emailConfig.testSend(testEmail.trim());
            const msgId = res?.message_id ? ` (ID: ${res.message_id})` : '';
            setFeedback({
                type: 'success',
                message: `Verification email dispatched to ${testEmail.trim()}!${msgId}`
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message: `Dispatch failed: ${err.message || 'Verify your API key, sender domain, or SMTP credentials.'}`
            });
        } finally {
            setTesting(false);
        }
    };

    const toggleNotif = (key) => {
        setNotifs((prev) => {
            const next = { ...prev, [key]: !prev[key] };
            try {
                localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(next));
            } catch {
                // Ignore storage errors
            }
            return next;
        });
    };

    if (loading) {
        return (
            <div className="st-card" style={{ textAlign: 'center', padding: '44px 24px', color: '#64748b' }}>
                <RefreshCw size={22} className="spin" style={{ marginBottom: 10 }} />
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>Loading Email &amp; SMTP Gateway Configuration...</div>
            </div>
        );
    }

    return (
        <div className="st-page">
            {/* Dark-Teal Command Header */}
            <div className="st-header">
                <div className="st-header-left">
                    <div className="st-badges">
                        <span className="st-pill st-pill-orange">
                            <Mail size={12} /> {provider === 'RESEND' ? 'Resend Cloud API' : 'Custom SMTP'}
                        </span>
                        <span className={`st-pill ${isActive ? 'st-pill-emerald' : 'st-pill-danger'}`}>
                            {isActive ? 'Gateway Active' : 'Gateway Disabled'}
                        </span>
                        {hasExistingKey && (
                            <span className="st-pill st-pill-muted">
                                <ShieldCheck size={12} /> Key Stored in DB
                            </span>
                        )}
                    </div>
                    <h2 className="st-title">Email &amp; SMTP Dispatch</h2>
                    <p className="st-subtitle">
                        Configure transactional email delivery, DKIM sender identity, and automated client notifications for{' '}
                        <strong>{companyName}</strong>.
                    </p>
                </div>

                <div className="st-header-actions">
                    <button type="button" className="st-btn st-btn-primary" onClick={handleSave} disabled={saving}>
                        <Save size={15} /> {saving ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </div>

            {feedback && (
                <div className={`st-banner ${feedback.type === 'error' ? 'st-banner-error' : 'st-banner-success'}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        {feedback.type === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                        <span>{feedback.message}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                        aria-label="Dismiss notification"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Provider Selector Card */}
            <div className="st-card">
                <div className="st-card-head">
                    <div>
                        <h3 className="st-card-title">
                            <Server size={17} color="#e6511e" /> Select Dispatch Engine
                        </h3>
                        <p className="st-card-desc">
                            Choose between modern REST API delivery (recommended) or a traditional SMTP relay.
                        </p>
                    </div>
                </div>

                <div className="st-provider-grid">
                    <div
                        className={`st-provider-card ${provider === 'RESEND' ? 'active' : ''}`}
                        onClick={() => setProvider('RESEND')}
                        role="button"
                        tabIndex={0}
                    >
                        <div className="st-provider-top">
                            <span className="st-provider-name">Resend REST API</span>
                            <span className="st-provider-tag st-provider-tag-rec">Recommended</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 12.5, color: '#64748b', lineHeight: 1.5 }}>
                            High-deliverability transactional API with native PDF quotation attachments, DKIM signing, and instant delivery tracking.
                        </p>
                    </div>

                    <div
                        className={`st-provider-card ${provider === 'SMTP' ? 'active' : ''}`}
                        onClick={() => setProvider('SMTP')}
                        role="button"
                        tabIndex={0}
                    >
                        <div className="st-provider-top">
                            <span className="st-provider-name">Custom SMTP Server</span>
                            <span className="st-provider-tag st-provider-tag-std">Standard Relay</span>
                        </div>
                        <p style={{ margin: 0, fontSize: 12.5, color: '#64748b', lineHeight: 1.5 }}>
                            Connect directly to your corporate mail server, cPanel/Zoho, or Google Workspace SMTP relay over STARTTLS.
                        </p>
                    </div>
                </div>
            </div>

            {/* Provider Credentials Form */}
            <form onSubmit={handleSave} className="st-card">
                <div className="st-card-head">
                    <div>
                        <h3 className="st-card-title">
                            {provider === 'RESEND' ? <Mail size={17} color="#06272e" /> : <Server size={17} color="#06272e" />}
                            {provider === 'RESEND' ? 'Resend Credentials & Sender Identity' : 'Custom SMTP Server Credentials'}
                        </h3>
                        <p className="st-card-desc">
                            Stored securely in <code>email_integration_config</code>.
                        </p>
                    </div>
                </div>

                {provider === 'RESEND' ? (
                    <div className="st-grid">
                        <div className="st-field st-span-2">
                            <label>Resend API Key *</label>
                            <div className="st-secret-wrap">
                                <input
                                    type={showKey ? 'text' : 'password'}
                                    className="st-input"
                                    style={{ fontFamily: showKey ? 'monospace' : 'inherit' }}
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxx"
                                />
                                <button
                                    type="button"
                                    className="st-secret-btn"
                                    onClick={() => setShowKey((s) => !s)}
                                    aria-label={showKey ? 'Hide API key' : 'Show API key'}
                                >
                                    {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                            <span className="st-help">
                                Manage keys in your Resend dashboard at{' '}
                                <a href="https://resend.com/api-keys" target="_blank" rel="noreferrer" style={{ color: '#06272e', fontWeight: 600 }}>
                                    resend.com/api-keys
                                </a>.
                            </span>
                        </div>

                        <div className="st-field">
                            <label>Sender Display Name</label>
                            <input
                                type="text"
                                className="st-input"
                                value={fromName}
                                onChange={(e) => setFromName(e.target.value)}
                                placeholder="Royal Software Solutions"
                            />
                        </div>

                        <div className="st-field">
                            <label>Verified Sender Email *</label>
                            <input
                                type="email"
                                className="st-input"
                                value={fromEmail}
                                onChange={(e) => setFromEmail(e.target.value)}
                                placeholder="billing@royalsoftwares.co.ke"
                            />
                            <span className="st-help">
                                Use <code>onboarding@resend.dev</code> for sandbox tests, or your verified domain email in production.
                            </span>
                        </div>

                        <div className="st-field">
                            <label>Reply-To Email (Optional)</label>
                            <input
                                type="email"
                                className="st-input"
                                value={replyTo}
                                onChange={(e) => setReplyTo(e.target.value)}
                                placeholder="info@royalsoftwares.co.ke"
                            />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <div
                                className="st-toggle-card"
                                style={{ width: '100%' }}
                                onClick={() => setIsActive((v) => !v)}
                                role="switch"
                                aria-checked={isActive}
                                tabIndex={0}
                            >
                                <div>
                                    <div className="st-toggle-title">Primary Email Gateway</div>
                                    <div className="st-toggle-desc">{isActive ? 'Enabled for all outgoing mail' : 'Paused'}</div>
                                </div>
                                <div className={`st-switch ${isActive ? 'on' : ''}`}>
                                    <div className="st-switch-thumb" />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="st-grid">
                        <div className="st-field">
                            <label>SMTP Host</label>
                            <input
                                type="text"
                                className="st-input"
                                value={smtpHost}
                                onChange={(e) => setSmtpHost(e.target.value)}
                                placeholder="smtp.zoho.com"
                            />
                        </div>

                        <div className="st-field">
                            <label>SMTP Port</label>
                            <input
                                type="text"
                                className="st-input"
                                value={smtpPort}
                                onChange={(e) => setSmtpPort(e.target.value)}
                                placeholder="587"
                            />
                        </div>

                        <div className="st-field">
                            <label>SMTP Username</label>
                            <input
                                type="text"
                                className="st-input"
                                value={smtpUsername}
                                onChange={(e) => setSmtpUsername(e.target.value)}
                                placeholder="notifications@royalsoftwares.co.ke"
                            />
                        </div>

                        <div className="st-field">
                            <label>SMTP Password / App Password</label>
                            <div className="st-secret-wrap">
                                <input
                                    type={showSmtpPass ? 'text' : 'password'}
                                    className="st-input"
                                    value={smtpPassword}
                                    onChange={(e) => setSmtpPassword(e.target.value)}
                                    placeholder="••••••••••••"
                                />
                                <button
                                    type="button"
                                    className="st-secret-btn"
                                    onClick={() => setShowSmtpPass((s) => !s)}
                                    aria-label={showSmtpPass ? 'Hide password' : 'Show password'}
                                >
                                    {showSmtpPass ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        <div className="st-span-2">
                            <div
                                className="st-toggle-card"
                                onClick={() => setSmtpUseTls((v) => !v)}
                                role="switch"
                                aria-checked={smtpUseTls}
                                tabIndex={0}
                            >
                                <div>
                                    <div className="st-toggle-title">Require STARTTLS Encryption</div>
                                    <div className="st-toggle-desc">Encrypt all outgoing SMTP connections (recommended on port 587).</div>
                                </div>
                                <div className={`st-switch ${smtpUseTls ? 'on' : ''}`}>
                                    <div className="st-switch-thumb" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="st-actions-bar">
                    <button type="submit" className="st-btn st-btn-primary" disabled={saving}>
                        <Save size={15} /> {saving ? 'Saving to Database...' : 'Save Configuration'}
                    </button>
                </div>
            </form>

            {/* Live Verification Test Suite */}
            <div className="st-test-box">
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#06272e', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Send size={15} color="#e6511e" /> Live Verification Test Suite
                </h4>
                <p style={{ margin: '5px 0 0', fontSize: 13, color: '#475569' }}>
                    Send a live test email through your configured {provider === 'RESEND' ? 'Resend REST API' : 'SMTP'} gateway to verify deliverability.
                </p>
                <div className="st-test-row">
                    <input
                        type="email"
                        className="st-input"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="Recipient email (e.g. admin@royalsoftwares.co.ke)"
                    />
                    <button
                        type="button"
                        className="st-btn st-btn-teal"
                        onClick={handleTestSend}
                        disabled={testing}
                    >
                        {testing ? <RefreshCw size={14} className="spin" /> : <Send size={14} />}
                        {testing ? 'Dispatching...' : 'Send Live Test Email'}
                    </button>
                </div>
            </div>

            {/* Automated Commercial Notifications */}
            <div className="st-card">
                <div className="st-card-head">
                    <div>
                        <h3 className="st-card-title">
                            <Bell size={17} color="#06272e" /> Automated Commercial Notifications
                        </h3>
                        <p className="st-card-desc">
                            Control which system events trigger automated client and staff emails.
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                        {
                            key: 'quotations',
                            title: 'Sales Quotations & Proposals',
                            desc: 'Automatically send compiled quotation PDFs to prospective clients.'
                        },
                        {
                            key: 'followUps',
                            title: 'Customer Follow-up Reminders',
                            desc: 'Trigger scheduled reminder dispatches based on CRM activity due dates.'
                        },
                        {
                            key: 'invoices',
                            title: 'Invoice & Receipt Delivery',
                            desc: 'Send formal eTIMS invoices and M-Pesa payment receipts upon posting.'
                        },
                        {
                            key: 'maintenance',
                            title: 'System Maintenance Alerts',
                            desc: 'Broadcast operational maintenance notices to company staff.'
                        }
                    ].map((item) => (
                        <div
                            key={item.key}
                            className="st-toggle-card"
                            onClick={() => toggleNotif(item.key)}
                            role="switch"
                            aria-checked={Boolean(notifs[item.key])}
                            tabIndex={0}
                        >
                            <div>
                                <div className="st-toggle-title">{item.title}</div>
                                <div className="st-toggle-desc">{item.desc}</div>
                            </div>
                            <div className={`st-switch ${notifs[item.key] ? 'on' : ''}`}>
                                <div className="st-switch-thumb" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EmailSmtpView;
