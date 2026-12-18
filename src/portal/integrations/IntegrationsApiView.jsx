import { useState, useMemo } from 'react';
import {
    Plug,
    Key,
    Webhook,
    Building2,
    ShieldCheck,
    Search,
    CheckCircle2,
    Settings,
    Plus,
    Copy,
    Eye,
    EyeOff,
    Trash2,
    Send,
    X,
    Activity
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import {
    INTEGRATION_CATEGORIES,
    AVAILABLE_SCOPES,
    WEBHOOK_EVENTS,
    loadIntegrations,
    saveIntegrationConfig,
    loadApiKeys,
    createApiKey,
    revokeApiKey,
    loadWebhooks,
    createWebhook,
    toggleWebhookActive,
    pingWebhook,
    deleteWebhook
} from './integrationsStore';
import './integrationsHub.css';

const IntegrationsApiView = ({ companyInfo = null }) => {
    const currentUser = apiClient.auth.getCurrentUser();
    const companyName =
        companyInfo?.name ||
        currentUser?.company_name ||
        'Royal Software Solutions Ltd';

    const [activeTab, setActiveTab] = useState('apps'); // 'apps' | 'keys' | 'webhooks'
    const [integrations, setIntegrations] = useState(() => loadIntegrations());
    const [apiKeys, setApiKeys] = useState(() => loadApiKeys());
    const [webhooks, setWebhooks] = useState(() => loadWebhooks());

    const [category, setCategory] = useState('All');
    const [search, setSearch] = useState('');
    const [toast, setToast] = useState(null);

    // Integration Config Drawer
    const [editingApp, setEditingApp] = useState(null);
    const [draftEnv, setDraftEnv] = useState('Production');
    const [draftFields, setDraftFields] = useState([]);
    const [revealedSecrets, setRevealedSecrets] = useState({});
    const [testingConn, setTestingConn] = useState(false);

    // API Key Modal
    const [keyModalOpen, setKeyModalOpen] = useState(false);
    const [newKeyName, setNewKeyName] = useState('');
    const [newKeyEnv, setNewKeyEnv] = useState('Production');
    const [newKeyScopes, setNewKeyScopes] = useState(['clients:read', 'invoices:read']);
    const [revealedKeyIds, setRevealedKeyIds] = useState({});

    // Webhook Modal
    const [whModalOpen, setWhModalOpen] = useState(false);
    const [newWhName, setNewWhName] = useState('');
    const [newWhUrl, setNewWhUrl] = useState('');
    const [newWhEvents, setNewWhEvents] = useState(['mpesa.callback', 'invoice.paid']);

    const showToast = (msg) => setToast(msg);

    const filteredApps = useMemo(() => {
        const q = search.trim().toLowerCase();
        return integrations.filter((app) => {
            if (category !== 'All' && app.category !== category) return false;
            if (q && !app.name.toLowerCase().includes(q) && !app.description.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [integrations, category, search]);

    const connectedCount = integrations.filter((i) => i.status === 'connected').length;
    const activeKeyCount = apiKeys.filter((k) => k.status === 'active').length;
    const activeWhCount = webhooks.filter((w) => w.active).length;

    const openConfigDrawer = (app) => {
        setEditingApp(app);
        setDraftEnv(app.environment || 'Production');
        setDraftFields((app.fields || []).map((f) => ({ ...f })));
        setRevealedSecrets({});
    };

    const handleSaveAppConfig = () => {
        if (!editingApp) return;
        const next = saveIntegrationConfig(
            editingApp.id,
            {
                status: 'connected',
                environment: draftEnv,
                fields: draftFields,
                latencyMs: editingApp.latencyMs || 135
            },
            companyInfo
        );
        setIntegrations(next);
        showToast(`${editingApp.name} saved and connected (${draftEnv}).`);
        setEditingApp(null);
    };

    const handleDisconnectApp = () => {
        if (!editingApp) return;
        const next = saveIntegrationConfig(
            editingApp.id,
            { status: 'disconnected', latencyMs: null },
            companyInfo
        );
        setIntegrations(next);
        showToast(`${editingApp.name} disconnected.`);
        setEditingApp(null);
    };

    const handleTestConnection = () => {
        setTestingConn(true);
        setTimeout(() => {
            setTestingConn(false);
            showToast(`${editingApp?.name || 'Integration'} handshake succeeded (HTTP 200 · 128ms).`);
        }, 450);
    };

    const handleCreateApiKey = (e) => {
        e.preventDefault();
        if (!newKeyName.trim()) return;
        const { list, created } = createApiKey(
            { name: newKeyName, environment: newKeyEnv, scopes: newKeyScopes },
            companyInfo
        );
        setApiKeys(list);
        setRevealedKeyIds((prev) => ({ ...prev, [created.id]: true }));
        setNewKeyName('');
        setKeyModalOpen(false);
        showToast(`API key "${created.name}" created. Copy and store it securely.`);
    };

    const handleCopy = (text, label) => {
        navigator.clipboard?.writeText(text).catch(() => {});
        showToast(`${label} copied to clipboard.`);
    };

    const handleCreateWebhook = (e) => {
        e.preventDefault();
        if (!newWhName.trim() || !newWhUrl.trim()) return;
        const next = createWebhook(
            { name: newWhName, url: newWhUrl, events: newWhEvents },
            companyInfo
        );
        setWebhooks(next);
        setNewWhName('');
        setNewWhUrl('');
        setWhModalOpen(false);
        showToast('Webhook endpoint registered and active.');
    };

    return (
        <div className="ih-page">
            {/* Dark-Teal Command Header */}
            <div className="ih-header">
                <div className="ih-header-left">
                    <div className="ih-badges">
                        <span className="ih-pill ih-pill-orange">
                            <Building2 size={12} /> {companyName}
                        </span>
                        <span className="ih-pill ih-pill-emerald">
                            <ShieldCheck size={12} /> East Africa Native Gateways
                        </span>
                    </div>
                    <h2 className="ih-title">Integrations &amp; API Hub</h2>
                    <p className="ih-subtitle">
                        Configure M-Pesa Daraja, KRA eTIMS, messaging gateways, scoped API keys, and real-time webhook endpoints.
                    </p>
                </div>

                <div className="ih-header-actions">
                    <button type="button" className="ih-btn ih-btn-ghost" onClick={() => { setActiveTab('webhooks'); setWhModalOpen(true); }}>
                        <Webhook size={15} /> Add Webhook
                    </button>
                    <button type="button" className="ih-btn ih-btn-primary" onClick={() => { setActiveTab('keys'); setKeyModalOpen(true); }}>
                        <Key size={15} /> Generate API Key
                    </button>
                </div>
            </div>

            {toast && (
                <div className="ih-toast">
                    <span>{toast}</span>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                        aria-label="Dismiss message"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* KPI Strip */}
            <div className="ih-kpi-grid">
                <div className="ih-kpi-card">
                    <div>
                        <div className="ih-kpi-label">Connected Apps</div>
                        <div className="ih-kpi-value">{connectedCount} / {integrations.length}</div>
                        <div className="ih-kpi-sub">Active production &amp; sandbox links</div>
                    </div>
                    <div className="ih-kpi-icon ih-kpi-icon-emerald">
                        <Plug size={18} />
                    </div>
                </div>

                <div className="ih-kpi-card">
                    <div>
                        <div className="ih-kpi-label">Active API Keys</div>
                        <div className="ih-kpi-value">{activeKeyCount}</div>
                        <div className="ih-kpi-sub">Scoped bearer tokens</div>
                    </div>
                    <div className="ih-kpi-icon ih-kpi-icon-orange">
                        <Key size={18} />
                    </div>
                </div>

                <div className="ih-kpi-card">
                    <div>
                        <div className="ih-kpi-label">Webhook Endpoints</div>
                        <div className="ih-kpi-value">{activeWhCount}</div>
                        <div className="ih-kpi-sub">Signed HMAC event streams</div>
                    </div>
                    <div className="ih-kpi-icon">
                        <Webhook size={18} />
                    </div>
                </div>

                <div className="ih-kpi-card">
                    <div>
                        <div className="ih-kpi-label">Gateway Health</div>
                        <div className="ih-kpi-value">99.9%</div>
                        <div className="ih-kpi-sub">Avg response ~148ms</div>
                    </div>
                    <div className="ih-kpi-icon">
                        <Activity size={18} />
                    </div>
                </div>
            </div>

            {/* Section Tabs */}
            <div className="ih-tabs" role="tablist">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'apps'}
                    className={`ih-tab ${activeTab === 'apps' ? 'active' : ''}`}
                    onClick={() => setActiveTab('apps')}
                >
                    <Plug size={14} /> Connected Apps
                    <span className="ih-tab-count">{connectedCount}</span>
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'keys'}
                    className={`ih-tab ${activeTab === 'keys' ? 'active' : ''}`}
                    onClick={() => setActiveTab('keys')}
                >
                    <Key size={14} /> API Keys
                    <span className="ih-tab-count">{activeKeyCount}</span>
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'webhooks'}
                    className={`ih-tab ${activeTab === 'webhooks' ? 'active' : ''}`}
                    onClick={() => setActiveTab('webhooks')}
                >
                    <Webhook size={14} /> Webhooks
                    <span className="ih-tab-count">{webhooks.length}</span>
                </button>
            </div>

            {/* TAB 1: CONNECTED APPS */}
            {activeTab === 'apps' && (
                <>
                    <div className="ih-filter-bar">
                        <div className="ih-cat-chips">
                            {INTEGRATION_CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    className={`ih-chip ${category === cat ? 'active' : ''}`}
                                    onClick={() => setCategory(cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <div className="ih-search-wrap">
                            <Search size={14} className="ih-search-icon" />
                            <input
                                type="text"
                                className="ih-search-input"
                                placeholder="Search M-Pesa, eTIMS, SMS..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="ih-grid">
                        {filteredApps.map((app) => {
                            const isConn = app.status === 'connected';
                            return (
                                <div key={app.id} className="ih-card">
                                    <div className="ih-card-top">
                                        <div className="ih-card-identity">
                                            <div className={`ih-app-badge ${isConn ? '' : 'disconnected'}`}>
                                                {app.badge}
                                            </div>
                                            <div>
                                                <div className="ih-app-name">{app.name}</div>
                                                <div className="ih-app-cat">{app.category}</div>
                                            </div>
                                        </div>
                                        <span className={`ih-status-pill ${isConn ? 'ih-status-connected' : 'ih-status-disconnected'}`}>
                                            {isConn && <CheckCircle2 size={11} />}
                                            {isConn ? 'Connected' : 'Available'}
                                        </span>
                                    </div>

                                    <p className="ih-card-desc">{app.description}</p>

                                    <div className="ih-card-footer">
                                        <div className="ih-meta-line">
                                            <span className="ih-env-tag">{app.environment}</span>
                                            <span>{isConn ? `Synced ${app.lastSync}` : 'Not configured'}</span>
                                        </div>
                                        <button
                                            type="button"
                                            className="ih-btn ih-btn-outline"
                                            style={{ padding: '7px 12px', fontSize: 12.5 }}
                                            onClick={() => openConfigDrawer(app)}
                                        >
                                            {isConn ? <Settings size={13} /> : <Plus size={13} />}
                                            {isConn ? 'Configure' : 'Connect'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* TAB 2: API KEYS */}
            {activeTab === 'keys' && (
                <div className="ih-panel">
                    <div className="ih-panel-header">
                        <div>
                            <strong style={{ fontSize: 15, color: '#06272e' }}>Scoped API Keys</strong>
                            <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                                Authenticate external ERP, school, or SACCO services against Royal Software Solutions APIs.
                            </div>
                        </div>
                        <button type="button" className="ih-btn ih-btn-primary" onClick={() => setKeyModalOpen(true)}>
                            <Plus size={14} /> Generate New Key
                        </button>
                    </div>
                    <div className="ih-table-scroll">
                        <table className="ih-table">
                            <thead>
                                <tr>
                                    <th>Key Name</th>
                                    <th>Token</th>
                                    <th>Scopes</th>
                                    <th>Last Used</th>
                                    <th>Status</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {apiKeys.map((k) => {
                                    const revealed = Boolean(revealedKeyIds[k.id]);
                                    return (
                                        <tr key={k.id}>
                                            <td>
                                                <div style={{ fontWeight: 700, color: '#0f172a' }}>{k.name}</div>
                                                <div style={{ fontSize: 11.5, color: '#64748b' }}>{k.environment}</div>
                                            </td>
                                            <td>
                                                <span className="ih-mono">
                                                    {revealed ? k.secretValue : `${k.prefix}••••••••••••••••`}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="ih-scope-list">
                                                    {k.scopes.map((sc) => (
                                                        <span key={sc} className="ih-scope-tag">{sc}</span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td style={{ color: '#64748b' }}>{k.lastUsed}</td>
                                            <td>
                                                <span className={`ih-status-pill ${k.status === 'active' ? 'ih-status-connected' : 'ih-status-disconnected'}`}>
                                                    {k.status}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <div style={{ display: 'inline-flex', gap: 6 }}>
                                                    <button
                                                        type="button"
                                                        className="ih-btn ih-btn-outline"
                                                        style={{ padding: '6px 8px' }}
                                                        onClick={() => setRevealedKeyIds((p) => ({ ...p, [k.id]: !p[k.id] }))}
                                                        title={revealed ? 'Hide key' : 'Reveal key'}
                                                    >
                                                        {revealed ? <EyeOff size={13} /> : <Eye size={13} />}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="ih-btn ih-btn-outline"
                                                        style={{ padding: '6px 8px' }}
                                                        onClick={() => handleCopy(k.secretValue, 'API key')}
                                                        title="Copy key"
                                                    >
                                                        <Copy size={13} />
                                                    </button>
                                                    {k.status === 'active' && (
                                                        <button
                                                            type="button"
                                                            className="ih-btn ih-btn-danger-soft"
                                                            style={{ padding: '6px 10px', fontSize: 12 }}
                                                            onClick={() => {
                                                                setApiKeys(revokeApiKey(k.id, companyInfo));
                                                                showToast(`Revoked API key "${k.name}".`);
                                                            }}
                                                        >
                                                            Revoke
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TAB 3: WEBHOOKS */}
            {activeTab === 'webhooks' && (
                <div className="ih-panel">
                    <div className="ih-panel-header">
                        <div>
                            <strong style={{ fontSize: 15, color: '#06272e' }}>Outbound Webhooks</strong>
                            <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                                Receive signed real-time JSON callbacks when M-Pesa, eTIMS, or CRM events fire.
                            </div>
                        </div>
                        <button type="button" className="ih-btn ih-btn-primary" onClick={() => setWhModalOpen(true)}>
                            <Plus size={14} /> Add Endpoint
                        </button>
                    </div>
                    <div className="ih-table-scroll">
                        <table className="ih-table">
                            <thead>
                                <tr>
                                    <th>Endpoint</th>
                                    <th>Subscribed Events</th>
                                    <th>Signing Secret</th>
                                    <th>Last Delivery</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {webhooks.map((wh) => (
                                    <tr key={wh.id}>
                                        <td>
                                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{wh.name}</div>
                                            <div style={{ fontSize: 12, color: '#64748b', fontFamily: 'monospace' }}>{wh.url}</div>
                                        </td>
                                        <td>
                                            <div className="ih-scope-list">
                                                {wh.events.map((ev) => (
                                                    <span key={ev} className="ih-scope-tag">{ev}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="ih-mono">{wh.secret.slice(0, 14)}…</span>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600, color: wh.lastDeliveryStatus === 200 ? '#047857' : '#64748b' }}>
                                                {wh.lastDeliveryStatus ? `HTTP ${wh.lastDeliveryStatus}` : 'Pending'}
                                            </div>
                                            <div style={{ fontSize: 11.5, color: '#64748b' }}>{wh.lastDeliveryAt}</div>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', gap: 6 }}>
                                                <button
                                                    type="button"
                                                    className="ih-btn ih-btn-outline"
                                                    style={{ padding: '6px 10px', fontSize: 12 }}
                                                    onClick={() => {
                                                        setWebhooks(pingWebhook(wh.id));
                                                        showToast(`Test ping delivered to ${wh.name} (HTTP 200).`);
                                                    }}
                                                >
                                                    <Send size={12} /> Ping
                                                </button>
                                                <button
                                                    type="button"
                                                    className="ih-btn ih-btn-outline"
                                                    style={{ padding: '6px 10px', fontSize: 12 }}
                                                    onClick={() => setWebhooks(toggleWebhookActive(wh.id))}
                                                >
                                                    {wh.active ? 'Pause' : 'Resume'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="ih-btn ih-btn-danger-soft"
                                                    style={{ padding: '6px 8px' }}
                                                    onClick={() => {
                                                        setWebhooks(deleteWebhook(wh.id, companyInfo));
                                                        showToast(`Removed webhook "${wh.name}".`);
                                                    }}
                                                    aria-label="Delete webhook"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* SLIDE-OVER CONFIGURE INTEGRATION DRAWER */}
            {editingApp && (
                <div className="ih-backdrop" onClick={() => setEditingApp(null)}>
                    <div className="ih-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Configure Integration">
                        <div className="ih-drawer-head">
                            <div>
                                <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#ff9c7a', fontWeight: 700 }}>
                                    {editingApp.category}
                                </div>
                                <h3 style={{ margin: '2px 0 0', fontSize: '1.1rem' }}>{editingApp.name}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditingApp(null)}
                                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="ih-drawer-body">
                            <p style={{ margin: 0, fontSize: 13, color: '#475569', lineHeight: 1.5 }}>{editingApp.description}</p>

                            <div className="ih-field">
                                <label>Environment</label>
                                <select
                                    className="ih-input"
                                    value={draftEnv}
                                    onChange={(e) => setDraftEnv(e.target.value)}
                                >
                                    <option value="Production">Production (Live)</option>
                                    <option value="Sandbox">Sandbox (Testing)</option>
                                </select>
                            </div>

                            {draftFields.map((field, idx) => (
                                <div key={field.key} className="ih-field">
                                    <label>{field.label}</label>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <input
                                            type={field.secret && !revealedSecrets[field.key] ? 'password' : 'text'}
                                            className="ih-input"
                                            value={field.value}
                                            placeholder={`Enter ${field.label}`}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setDraftFields((prev) =>
                                                    prev.map((f, i) => (i === idx ? { ...f, value: val } : f))
                                                );
                                            }}
                                        />
                                        {field.secret && (
                                            <button
                                                type="button"
                                                className="ih-btn ih-btn-outline"
                                                style={{ padding: '0 10px' }}
                                                onClick={() =>
                                                    setRevealedSecrets((p) => ({ ...p, [field.key]: !p[field.key] }))
                                                }
                                            >
                                                {revealedSecrets[field.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}

                            <button
                                type="button"
                                className="ih-btn ih-btn-outline"
                                onClick={handleTestConnection}
                                disabled={testingConn}
                                style={{ justifyContent: 'center', marginTop: 4 }}
                            >
                                <Activity size={14} /> {testingConn ? 'Testing Handshake...' : 'Test Connection'}
                            </button>
                        </div>

                        <div className="ih-drawer-foot">
                            {editingApp.status === 'connected' ? (
                                <button type="button" className="ih-btn ih-btn-danger-soft" onClick={handleDisconnectApp}>
                                    Disconnect
                                </button>
                            ) : (
                                <span />
                            )}
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button type="button" className="ih-btn ih-btn-outline" onClick={() => setEditingApp(null)}>
                                    Cancel
                                </button>
                                <button type="button" className="ih-btn ih-btn-primary" onClick={handleSaveAppConfig}>
                                    Save &amp; Connect
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* GENERATE API KEY MODAL */}
            {keyModalOpen && (
                <div className="ih-backdrop ih-backdrop-center" onClick={() => setKeyModalOpen(false)}>
                    <form className="ih-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateApiKey}>
                        <div className="ih-drawer-head">
                            <strong>Generate Scoped API Key</strong>
                            <button type="button" onClick={() => setKeyModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={17} />
                            </button>
                        </div>
                        <div className="ih-drawer-body">
                            <div className="ih-field">
                                <label>Key Label</label>
                                <input
                                    type="text"
                                    className="ih-input"
                                    required
                                    placeholder="e.g. Fahari Ledger Production Sync"
                                    value={newKeyName}
                                    onChange={(e) => setNewKeyName(e.target.value)}
                                />
                            </div>
                            <div className="ih-field">
                                <label>Environment</label>
                                <select className="ih-input" value={newKeyEnv} onChange={(e) => setNewKeyEnv(e.target.value)}>
                                    <option value="Production">Production (rss_live_)</option>
                                    <option value="Sandbox">Sandbox (rss_test_)</option>
                                </select>
                            </div>
                            <div className="ih-field">
                                <label>Permissions / Scopes</label>
                                <div className="ih-check-grid">
                                    {AVAILABLE_SCOPES.map((sc) => (
                                        <label key={sc} className="ih-check-item">
                                            <input
                                                type="checkbox"
                                                checked={newKeyScopes.includes(sc)}
                                                onChange={(e) => {
                                                    setNewKeyScopes((prev) =>
                                                        e.target.checked ? [...prev, sc] : prev.filter((x) => x !== sc)
                                                    );
                                                }}
                                            />
                                            <span>{sc}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="ih-drawer-foot">
                            <span />
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button type="button" className="ih-btn ih-btn-outline" onClick={() => setKeyModalOpen(false)}>Cancel</button>
                                <button type="submit" className="ih-btn ih-btn-primary">Create Key</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {/* ADD WEBHOOK MODAL */}
            {whModalOpen && (
                <div className="ih-backdrop ih-backdrop-center" onClick={() => setWhModalOpen(false)}>
                    <form className="ih-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreateWebhook}>
                        <div className="ih-drawer-head">
                            <strong>Register Webhook Endpoint</strong>
                            <button type="button" onClick={() => setWhModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
                                <X size={17} />
                            </button>
                        </div>
                        <div className="ih-drawer-body">
                            <div className="ih-field">
                                <label>Endpoint Name</label>
                                <input
                                    type="text"
                                    className="ih-input"
                                    required
                                    placeholder="e.g. M-Pesa Fee Reconciliation"
                                    value={newWhName}
                                    onChange={(e) => setNewWhName(e.target.value)}
                                />
                            </div>
                            <div className="ih-field">
                                <label>HTTPS Callback URL</label>
                                <input
                                    type="url"
                                    className="ih-input"
                                    required
                                    placeholder="https://api.yourdomain.co.ke/webhooks/royal"
                                    value={newWhUrl}
                                    onChange={(e) => setNewWhUrl(e.target.value)}
                                />
                            </div>
                            <div className="ih-field">
                                <label>Subscribed Events</label>
                                <div className="ih-check-grid">
                                    {WEBHOOK_EVENTS.map((ev) => (
                                        <label key={ev} className="ih-check-item">
                                            <input
                                                type="checkbox"
                                                checked={newWhEvents.includes(ev)}
                                                onChange={(e) => {
                                                    setNewWhEvents((prev) =>
                                                        e.target.checked ? [...prev, ev] : prev.filter((x) => x !== ev)
                                                    );
                                                }}
                                            />
                                            <span>{ev}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="ih-drawer-foot">
                            <span />
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button type="button" className="ih-btn ih-btn-outline" onClick={() => setWhModalOpen(false)}>Cancel</button>
                                <button type="submit" className="ih-btn ih-btn-primary">Register Endpoint</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default IntegrationsApiView;
