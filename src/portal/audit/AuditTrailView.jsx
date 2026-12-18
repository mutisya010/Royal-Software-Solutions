import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    ShieldCheck,
    Building2,
    Activity,
    AlertTriangle,
    Users,
    Search,
    Download,
    RefreshCw,
    Eye,
    X,
    Lock,
    Clock,
    FileJson,
    ChevronRight
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';
import {
    AUDIT_MODULES,
    AUDIT_ACTIONS,
    AUDIT_SEVERITIES,
    getAuditPermissions,
    loadAuditEvents,
    recordAuditEvent,
    filterAuditEventsForUser,
    extractAuditCompanies,
    exportAuditToCsv,
    exportAuditToJson
} from './auditStore';
import './auditTrail.css';

const formatEatTimestamp = (iso) => {
    try {
        const d = new Date(iso);
        const datePart = d.toLocaleDateString('en-KE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        const timePart = d.toLocaleTimeString('en-KE', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        return { datePart, timePart };
    } catch {
        return { datePart: '—', timePart: '' };
    }
};

const formatDiffVal = (val) => {
    if (val === null || val === undefined || val === '') return '—';
    if (typeof val === 'boolean') return val ? 'Enabled (true)' : 'Disabled (false)';
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
};

const AuditTrailView = ({ companyInfo = null }) => {
    const currentUser = apiClient.auth.getCurrentUser();
    const permissions = useMemo(() => getAuditPermissions(currentUser), [currentUser]);

    const [rawEvents, setRawEvents] = useState([]);
    const [dataSource, setDataSource] = useState('local');
    const [loading, setLoading] = useState(true);
    const [referenceNow, setReferenceNow] = useState(() => Date.now());

    // Filters (Company is featured prominently)
    const [selectedCompany, setSelectedCompany] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [moduleFilter, setModuleFilter] = useState('All');
    const [actionFilter, setActionFilter] = useState('All');
    const [severityFilter, setSeverityFilter] = useState('All');
    const [dateRange, setDateRange] = useState('all'); // 'all' | '24h' | '7d' | '30d'
    const [selectedEvent, setSelectedEvent] = useState(null);

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        const { events, source } = await loadAuditEvents();
        setRawEvents(events);
        setDataSource(source);
        setReferenceNow(Date.now());
        setLoading(false);
    }, []);

    useEffect(() => {
        let active = true;
        loadAuditEvents().then(({ events, source }) => {
            if (!active) return;
            setRawEvents(events);
            setDataSource(source);
            setLoading(false);
        });
        return () => {
            active = false;
        };
    }, []);

    // Step 1: Strictly scope events to user's permission tier
    const scopedEvents = useMemo(
        () => filterAuditEventsForUser(rawEvents, currentUser, permissions),
        [rawEvents, currentUser, permissions]
    );

    // Step 2: Extract unique companies from scoped events
    const companies = useMemo(
        () => extractAuditCompanies(scopedEvents, companyInfo),
        [scopedEvents, companyInfo]
    );

    // Step 3: Apply interactive filters (Company, Search, Module, Action, Severity, Date Range)
    const filteredEvents = useMemo(() => {
        const rangeMs =
            dateRange === '24h'
                ? 24 * 60 * 60 * 1000
                : dateRange === '7d'
                    ? 7 * 24 * 60 * 60 * 1000
                    : dateRange === '30d'
                        ? 30 * 24 * 60 * 60 * 1000
                        : null;

        const q = searchQuery.trim().toLowerCase();

        return scopedEvents.filter((ev) => {
            if (selectedCompany !== 'All' && ev.company_name !== selectedCompany) return false;
            if (moduleFilter !== 'All' && ev.module !== moduleFilter) return false;
            if (actionFilter !== 'All' && ev.action !== actionFilter) return false;
            if (severityFilter !== 'All' && ev.severity !== severityFilter) return false;
            if (rangeMs) {
                const ts = new Date(ev.timestamp).getTime();
                if (!Number.isNaN(ts) && referenceNow - ts > rangeMs) return false;
            }
            if (q) {
                const haystack = [
                    ev.id,
                    ev.company_name,
                    ev.company_code,
                    ev.actor_name,
                    ev.actor_email,
                    ev.actor_role,
                    ev.action,
                    ev.module,
                    ev.entity_label,
                    ev.entity_id,
                    ev.summary
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [scopedEvents, selectedCompany, moduleFilter, actionFilter, severityFilter, dateRange, searchQuery, referenceNow]);

    // KPI Metrics
    const metrics = useMemo(() => {
        const criticalCount = filteredEvents.filter((e) => e.severity === 'critical' || e.action === 'ACCESS_DENIED').length;
        const uniqueActors = new Set(filteredEvents.map((e) => e.actor_email || e.actor_name)).size;
        const uniqueCompanies = new Set(filteredEvents.map((e) => e.company_name)).size;
        return {
            total: filteredEvents.length,
            criticalCount,
            uniqueActors,
            uniqueCompanies
        };
    }, [filteredEvents]);

    const handleResetFilters = () => {
        setSelectedCompany('All');
        setSearchQuery('');
        setModuleFilter('All');
        setActionFilter('All');
        setSeverityFilter('All');
        setDateRange('all');
    };

    const handleExportCsv = () => {
        if (!permissions.canExport || filteredEvents.length === 0) return;
        exportAuditToCsv(filteredEvents);
        recordAuditEvent({
            action: 'EXPORT',
            module: 'Settings',
            severity: 'warning',
            company_name: selectedCompany !== 'All' ? selectedCompany : (companyInfo?.name || permissions.userCompanyName),
            entity_type: 'AuditTrail',
            entity_id: `CSV-${filteredEvents.length}`,
            entity_label: 'Audit Trail CSV Export',
            summary: `Exported ${filteredEvents.length} audit log records to CSV (${selectedCompany === 'All' ? 'All Companies' : selectedCompany}).`,
            changes: { format: { before: '—', after: 'CSV' }, records: { before: 0, after: filteredEvents.length } }
        });
        fetchEvents();
    };

    const handleExportJson = () => {
        if (!permissions.canExport || filteredEvents.length === 0) return;
        exportAuditToJson(filteredEvents);
        recordAuditEvent({
            action: 'EXPORT',
            module: 'Settings',
            severity: 'warning',
            company_name: selectedCompany !== 'All' ? selectedCompany : (companyInfo?.name || permissions.userCompanyName),
            entity_type: 'AuditTrail',
            entity_id: `JSON-${filteredEvents.length}`,
            entity_label: 'Audit Trail JSON Export',
            summary: `Exported ${filteredEvents.length} audit log records to signed JSON (${selectedCompany === 'All' ? 'All Companies' : selectedCompany}).`,
            changes: { format: { before: '—', after: 'JSON' }, records: { before: 0, after: filteredEvents.length } }
        });
        fetchEvents();
    };

    const hasActiveFilters =
        selectedCompany !== 'All' ||
        searchQuery.trim() !== '' ||
        moduleFilter !== 'All' ||
        actionFilter !== 'All' ||
        severityFilter !== 'All' ||
        dateRange !== 'all';

    return (
        <div className="at-page">
            {/* Dark-Teal Command Header */}
            <div className="at-header">
                <div className="at-header-left">
                    <div className="at-badge-row">
                        <span className="at-pill at-pill-scope">
                            <ShieldCheck size={12} /> {permissions.scopeLabel}
                        </span>
                        <span className="at-pill at-pill-immutable">
                            <Lock size={12} /> Append-Only Immutable Trail
                        </span>
                        <span className="at-pill at-pill-company">
                            <Building2 size={12} />
                            {selectedCompany !== 'All'
                                ? selectedCompany
                                : permissions.canViewAllCompanies
                                    ? `${companies.length} Companies Audited`
                                    : permissions.userCompanyName}
                        </span>
                    </div>
                    <h2 className="at-title">Enterprise Audit Trail</h2>
                    <p className="at-subtitle">
                        {permissions.scope === 'self'
                            ? 'Your personal security and activity ledger across Royal Software Solutions.'
                            : 'Tamper-evident activity ledger tracking company operations, RBAC changes, exports, and access events.'}
                        {dataSource === 'local' ? ' (Synced with local portal recorder)' : ' (Live API stream)'}
                    </p>
                </div>

                <div className="at-header-actions">
                    <button type="button" className="at-btn at-btn-ghost" onClick={fetchEvents} disabled={loading}>
                        <RefreshCw size={15} /> {loading ? 'Syncing...' : 'Refresh'}
                    </button>
                    {permissions.canExport && (
                        <>
                            <button
                                type="button"
                                className="at-btn at-btn-ghost"
                                onClick={handleExportJson}
                                disabled={filteredEvents.length === 0}
                            >
                                <FileJson size={15} /> Export JSON
                            </button>
                            <button
                                type="button"
                                className="at-btn at-btn-primary"
                                onClick={handleExportCsv}
                                disabled={filteredEvents.length === 0}
                            >
                                <Download size={15} /> Export CSV
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* KPI Strip */}
            <div className="at-kpi-grid">
                <div className="at-kpi-card">
                    <div>
                        <div className="at-kpi-label">Audited Events</div>
                        <div className="at-kpi-value">{metrics.total}</div>
                        <div className="at-kpi-meta">Matching current scope</div>
                    </div>
                    <div className="at-kpi-icon at-kpi-icon-teal">
                        <Activity size={19} />
                    </div>
                </div>

                <div className="at-kpi-card">
                    <div>
                        <div className="at-kpi-label">Companies Covered</div>
                        <div className="at-kpi-value">{metrics.uniqueCompanies}</div>
                        <div className="at-kpi-meta">
                            {selectedCompany !== 'All' ? selectedCompany : 'Active tenant organizations'}
                        </div>
                    </div>
                    <div className="at-kpi-icon at-kpi-icon-orange">
                        <Building2 size={19} />
                    </div>
                </div>

                <div className="at-kpi-card">
                    <div>
                        <div className="at-kpi-label">Critical &amp; Denied</div>
                        <div className="at-kpi-value">{metrics.criticalCount}</div>
                        <div className="at-kpi-meta">Deletions &amp; blocked access</div>
                    </div>
                    <div className="at-kpi-icon at-kpi-icon-red">
                        <AlertTriangle size={19} />
                    </div>
                </div>

                <div className="at-kpi-card">
                    <div>
                        <div className="at-kpi-label">Active Actors</div>
                        <div className="at-kpi-value">{metrics.uniqueActors}</div>
                        <div className="at-kpi-meta">Distinct staff &amp; system accounts</div>
                    </div>
                    <div className="at-kpi-icon at-kpi-icon-emerald">
                        <Users size={19} />
                    </div>
                </div>
            </div>

            {/* Featured Company Filter Strip */}
            <div className="at-company-strip">
                <div className="at-company-strip-label">
                    <Building2 size={15} color="#e6511e" />
                    Company Filter
                </div>
                <div className="at-company-pills">
                    {permissions.canViewAllCompanies && (
                        <button
                            type="button"
                            className={`at-company-chip ${selectedCompany === 'All' ? 'active' : ''}`}
                            onClick={() => setSelectedCompany('All')}
                        >
                            All Companies
                            <span className="at-company-count">{scopedEvents.length}</span>
                        </button>
                    )}
                    {companies.map((comp) => (
                        <button
                            key={comp.name}
                            type="button"
                            className={`at-company-chip ${selectedCompany === comp.name || (!permissions.canViewAllCompanies && companies.length === 1) ? 'active' : ''}`}
                            onClick={() => setSelectedCompany(comp.name)}
                        >
                            <span className="at-company-code">{comp.code}</span>
                            <span>{comp.name}</span>
                            <span className="at-company-count">{comp.count}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="at-toolbar">
                <div className="at-search-wrap">
                    <Search size={15} className="at-search-icon" />
                    <input
                        type="text"
                        className="at-search-input"
                        placeholder="Search by company, actor, record ID, or action summary..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <select
                    className="at-select"
                    value={moduleFilter}
                    onChange={(e) => setModuleFilter(e.target.value)}
                    aria-label="Filter by module"
                >
                    {AUDIT_MODULES.map((m) => (
                        <option key={m} value={m}>
                            {m === 'All' ? 'All Modules' : m}
                        </option>
                    ))}
                </select>

                <select
                    className="at-select"
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    aria-label="Filter by action"
                >
                    {AUDIT_ACTIONS.map((a) => (
                        <option key={a} value={a}>
                            {a === 'All' ? 'All Actions' : a.replace('_', ' ')}
                        </option>
                    ))}
                </select>

                <select
                    className="at-select"
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    aria-label="Filter by severity"
                >
                    {AUDIT_SEVERITIES.map((s) => (
                        <option key={s} value={s}>
                            {s === 'All' ? 'All Severities' : s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                    ))}
                </select>

                <select
                    className="at-select"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    aria-label="Filter by timeframe"
                >
                    <option value="all">All Time</option>
                    <option value="24h">Last 24 Hours</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                </select>

                {hasActiveFilters && (
                    <button type="button" className="at-reset-btn" onClick={handleResetFilters}>
                        Reset
                    </button>
                )}
            </div>

            {/* Audit Log Table */}
            <div className="at-table-card">
                {filteredEvents.length === 0 ? (
                    <div className="at-empty">
                        <Activity size={32} color="#94a3b8" />
                        <h4>No audit events match your current filters</h4>
                        <p style={{ margin: 0, fontSize: '13px' }}>
                            Try broadening the company, module, or timeframe selection above.
                        </p>
                    </div>
                ) : (
                    <div className="at-table-scroll">
                        <table className="at-table">
                            <thead>
                                <tr>
                                    <th>Timestamp (EAT)</th>
                                    <th>Company</th>
                                    <th>Actor</th>
                                    <th>Action &amp; Module</th>
                                    <th>Target &amp; Summary</th>
                                    <th>Severity</th>
                                    <th style={{ textAlign: 'right' }}>Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEvents.map((ev) => {
                                    const { datePart, timePart } = formatEatTimestamp(ev.timestamp);
                                    const actionKey = ev.action.toLowerCase();
                                    return (
                                        <tr
                                            key={ev.id}
                                            className={selectedEvent?.id === ev.id ? 'selected' : ''}
                                            onClick={() => setSelectedEvent(ev)}
                                        >
                                            <td>
                                                <div className="at-time-primary">{datePart}</div>
                                                <div className="at-time-sub">{timePart}</div>
                                            </td>
                                            <td>
                                                <div className="at-company-cell">
                                                    <span className="at-company-badge">{ev.company_code}</span>
                                                    <span className="at-company-name">{ev.company_name}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="at-actor-name">{ev.actor_name}</div>
                                                <div className="at-actor-role">{ev.actor_role}</div>
                                            </td>
                                            <td>
                                                <span className={`at-action-badge ${actionKey}`}>
                                                    {ev.action.replace('_', ' ')}
                                                </span>
                                                <div className="at-module-tag">{ev.module}</div>
                                            </td>
                                            <td>
                                                <div className="at-summary-title">{ev.entity_label}</div>
                                                <div className="at-summary-desc">{ev.summary}</div>
                                            </td>
                                            <td>
                                                <span className={`at-severity at-severity-${ev.severity}`}>
                                                    {ev.severity}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'right' }}>
                                                <button
                                                    type="button"
                                                    className="at-inspect-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedEvent(ev);
                                                    }}
                                                >
                                                    <Eye size={13} /> Inspect <ChevronRight size={13} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Slide-Over Event Inspector Drawer */}
            {selectedEvent && (
                <div className="at-drawer-backdrop" onClick={() => setSelectedEvent(null)}>
                    <div className="at-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Audit Event Inspector">
                        <div className="at-drawer-header">
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                                    <span className="at-pill at-pill-scope">{selectedEvent.id}</span>
                                    <span className={`at-severity at-severity-${selectedEvent.severity}`}>
                                        {selectedEvent.severity}
                                    </span>
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                                    {selectedEvent.action.replace('_', ' ')} · {selectedEvent.module}
                                </h3>
                                <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'rgba(226, 232, 240, 0.8)' }}>
                                    {selectedEvent.summary}
                                </p>
                            </div>
                            <button
                                type="button"
                                className="at-drawer-close"
                                onClick={() => setSelectedEvent(null)}
                                aria-label="Close inspector"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        <div className="at-drawer-body">
                            {/* Featured Company Context Section */}
                            <div className="at-drawer-section">
                                <h4 className="at-drawer-section-title">
                                    <Building2 size={13} color="#e6511e" /> Company Context
                                </h4>
                                <div className="at-meta-grid">
                                    <div>
                                        <div className="at-meta-label">Company Name</div>
                                        <div className="at-meta-val">{selectedEvent.company_name}</div>
                                    </div>
                                    <div>
                                        <div className="at-meta-label">Company Code / ID</div>
                                        <div className="at-meta-val">
                                            {selectedEvent.company_code} (#{selectedEvent.company_id})
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actor & Target Section */}
                            <div className="at-drawer-section">
                                <h4 className="at-drawer-section-title">
                                    <Clock size={13} /> Actor &amp; Target Record
                                </h4>
                                <div className="at-meta-grid">
                                    <div>
                                        <div className="at-meta-label">Actor</div>
                                        <div className="at-meta-val">{selectedEvent.actor_name}</div>
                                    </div>
                                    <div>
                                        <div className="at-meta-label">Role</div>
                                        <div className="at-meta-val">{selectedEvent.actor_role}</div>
                                    </div>
                                    <div>
                                        <div className="at-meta-label">Target Entity</div>
                                        <div className="at-meta-val">
                                            {selectedEvent.entity_type} ({selectedEvent.entity_id})
                                        </div>
                                    </div>
                                    <div>
                                        <div className="at-meta-label">Timestamp (EAT)</div>
                                        <div className="at-meta-val">
                                            {formatEatTimestamp(selectedEvent.timestamp).datePart} · {formatEatTimestamp(selectedEvent.timestamp).timePart}
                                        </div>
                                    </div>
                                    {permissions.canViewSensitiveMeta && (
                                        <>
                                            <div>
                                                <div className="at-meta-label">IP Address</div>
                                                <div className="at-meta-val">{selectedEvent.ip_address}</div>
                                            </div>
                                            <div>
                                                <div className="at-meta-label">Device / Session</div>
                                                <div className="at-meta-val">
                                                    {selectedEvent.device} ({selectedEvent.session_id})
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Before -> After Diff Section */}
                            <div className="at-drawer-section">
                                <h4 className="at-drawer-section-title">
                                    <ShieldCheck size={13} /> Field Change Diff (Before → After)
                                </h4>
                                {Object.keys(selectedEvent.changes || {}).length === 0 ? (
                                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                                        No field-level mutations were recorded for this event.
                                    </p>
                                ) : (
                                    <div className="at-diff-list">
                                        {Object.entries(selectedEvent.changes).map(([field, diff]) => (
                                            <div key={field} className="at-diff-item">
                                                <div className="at-diff-field">{field}</div>
                                                <div className="at-diff-values">
                                                    <div className="at-diff-before">
                                                        <strong>Before:</strong> {formatDiffVal(diff?.before)}
                                                    </div>
                                                    <div className="at-diff-after">
                                                        <strong>After:</strong> {formatDiffVal(diff?.after)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuditTrailView;
