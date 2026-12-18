import { apiClient } from '../../services/apiClient';
import { hasPermission, isAdminUser } from '../navigationConfig';

const STORAGE_KEY = 'royal_audit_trail_v1';
const MAX_LOCAL_EVENTS = 250;

export const AUDIT_MODULES = [
    'All',
    'Clients',
    'Finance',
    'RBAC',
    'Settings',
    'Auth',
    'Projects',
    'Support',
    'News'
];

export const AUDIT_ACTIONS = [
    'All',
    'CREATE',
    'UPDATE',
    'DELETE',
    'EXPORT',
    'LOGIN',
    'LOGOUT',
    'PERMISSION_CHANGE',
    'CONFIG_CHANGE',
    'ACCESS_DENIED'
];

export const AUDIT_SEVERITIES = ['All', 'info', 'warning', 'critical'];

const normalizeRoles = (user) => {
    if (!user) return [];
    const list = Array.isArray(user.roles) ? user.roles : (user.role ? [user.role] : []);
    return list.map((r) => String(r).toLowerCase().trim()).filter(Boolean);
};

/**
 * Computes granular Audit Trail permissions and scope for the current user.
 * - scope: 'all' (global across all companies) | 'company' (own company only) | 'self' (own actions only)
 */
export const getAuditPermissions = (user) => {
    if (!user) {
        return {
            scope: 'none',
            scopeLabel: 'Restricted',
            canViewAllCompanies: false,
            canViewCompanyLogs: false,
            canExport: false,
            canViewSensitiveMeta: false,
            userCompanyId: null,
            userCompanyName: null
        };
    }

    const roles = normalizeRoles(user);
    const isSuper = Boolean(user.is_superuser);
    const isAdmin = isSuper || isAdminUser(user);
    const isAuditor = roles.some((r) => r.includes('audit') || r.includes('compliance'));
    const isManager = roles.some((r) => r.includes('manager') || r.includes('lead') || r.includes('director') || r.includes('supervisor'));

    const hasGlobalPerm =
        isSuper ||
        isAdmin ||
        isAuditor ||
        hasPermission(user, 'accounts.can_view_audit_logs') ||
        hasPermission(user, 'audit.view_auditlog');

    const hasCompanyPerm =
        hasGlobalPerm ||
        isManager ||
        hasPermission(user, 'accounts.can_view_company_audit');

    const scope = hasGlobalPerm ? 'all' : (hasCompanyPerm ? 'company' : 'self');
    const scopeLabel =
        scope === 'all'
            ? 'Global Audit Scope'
            : scope === 'company'
                ? 'Company Audit Scope'
                : 'My Activity Only';

    const userCompanyId = user.company_id ?? user.company?.id ?? 1;
    const userCompanyName =
        user.company_name ||
        (typeof user.company === 'object' ? user.company?.name : user.company) ||
        'Royal Software Solutions Ltd';

    return {
        scope,
        scopeLabel,
        canViewAllCompanies: isSuper || isAdmin || isAuditor || hasPermission(user, 'accounts.can_view_all_companies'),
        canViewCompanyLogs: hasCompanyPerm,
        canExport: hasCompanyPerm || hasPermission(user, 'accounts.can_export_audit_logs'),
        canViewSensitiveMeta: isSuper || isAdmin || isAuditor || hasPermission(user, 'accounts.can_view_audit_logs'),
        userCompanyId,
        userCompanyName
    };
};

const nowMinusMinutes = (mins) => new Date(Date.now() - mins * 60 * 1000).toISOString();

const SEED_AUDIT_EVENTS = [
    {
        id: 'AUD-2026-1048',
        timestamp: nowMinusMinutes(14),
        company_id: 1,
        company_name: 'Royal Software Solutions Ltd',
        company_code: 'RSS-KE',
        actor_id: 'usr-admin-01',
        actor_name: 'Jane Wanjiku',
        actor_email: 'jane@royalsoftwares.co.ke',
        actor_role: 'Super Admin',
        action: 'PERMISSION_CHANGE',
        module: 'RBAC',
        severity: 'warning',
        entity_type: 'CompanyRole',
        entity_id: 'ROLE-04',
        entity_label: 'Sales Executive',
        summary: 'Restricted client financial visibility and bulk export for Sales Executive role.',
        ip_address: '102.215.32.14',
        device: 'Chrome 131 · Windows 11',
        session_id: 'sess_98f2a4c1',
        changes: {
            'crm.view_client_reports': { before: true, after: false },
            'accounts.can_view_financials': { before: true, after: false },
            'crm.scope_own_clients': { before: false, after: true }
        }
    },
    {
        id: 'AUD-2026-1047',
        timestamp: nowMinusMinutes(42),
        company_id: 2,
        company_name: 'Greenwood Academia Group',
        company_code: 'GAG-EDU',
        actor_id: 'usr-crm-02',
        actor_name: 'Brian Ochieng',
        actor_email: 'brian@royalsoftwares.co.ke',
        actor_role: 'Account Manager',
        action: 'UPDATE',
        module: 'Clients',
        severity: 'info',
        entity_type: 'Client',
        entity_id: 'CL-204',
        entity_label: 'Greenwood Academia — Nairobi Campus',
        summary: 'Updated annual Fahari Academia license tier and M-Pesa Paybill callback reference.',
        ip_address: '102.215.32.29',
        device: 'Edge 131 · Windows 11',
        session_id: 'sess_71b4e8d2',
        changes: {
            plan_tier: { before: 'Standard (500 Students)', after: 'Enterprise (1,800 Students)' },
            mpesa_paybill: { before: '402190', after: '402195' },
            status: { before: 'Onboarding', after: 'Active' }
        }
    },
    {
        id: 'AUD-2026-1046',
        timestamp: nowMinusMinutes(95),
        company_id: 3,
        company_name: 'Umoja SACCO Society',
        company_code: 'UMJ-FIN',
        actor_id: 'usr-fin-03',
        actor_name: 'Mercy Muthoni',
        actor_email: 'mercy@royalsoftwares.co.ke',
        actor_role: 'Finance Officer',
        action: 'EXPORT',
        module: 'Finance',
        severity: 'warning',
        entity_type: 'LedgerReport',
        entity_id: 'EXP-8821',
        entity_label: 'Q4 SASRA Compliance & Member Ledger CSV',
        summary: 'Exported 1,420 member ledger reconciliation records for SASRA quarterly filing.',
        ip_address: '41.90.184.62',
        device: 'Chrome 131 · macOS',
        session_id: 'sess_44c9a1f0',
        changes: {
            format: { before: '—', after: 'CSV (Signed)' },
            records_exported: { before: 0, after: 1420 }
        }
    },
    {
        id: 'AUD-2026-1045',
        timestamp: nowMinusMinutes(160),
        company_id: 1,
        company_name: 'Royal Software Solutions Ltd',
        company_code: 'RSS-KE',
        actor_id: 'usr-sec-04',
        actor_name: 'David Kamau',
        actor_email: 'david@royalsoftwares.co.ke',
        actor_role: 'Support Agent',
        action: 'ACCESS_DENIED',
        module: 'Clients',
        severity: 'critical',
        entity_type: 'Route',
        entity_id: '/portal/admin/clients?view=reports',
        entity_label: 'Client Financial Reports',
        summary: 'Blocked direct navigation to Client Financial Reports (missing crm.view_client_reports).',
        ip_address: '105.163.158.91',
        device: 'Chrome 131 · Android',
        session_id: 'sess_29e1c7b8',
        changes: {
            requested_view: { before: 'list', after: 'reports (denied)' }
        }
    },
    {
        id: 'AUD-2026-1044',
        timestamp: nowMinusMinutes(240),
        company_id: 4,
        company_name: 'Kifaru Logistics Ltd',
        company_code: 'KFR-ERP',
        actor_id: 'usr-admin-01',
        actor_name: 'Jane Wanjiku',
        actor_email: 'jane@royalsoftwares.co.ke',
        actor_role: 'Super Admin',
        action: 'CREATE',
        module: 'Clients',
        severity: 'info',
        entity_type: 'Client',
        entity_id: 'CL-209',
        entity_label: 'Kifaru Logistics Ltd (Mombasa Depot)',
        summary: 'Registered new Nexus ERP enterprise client with KRA eTIMS integration enabled.',
        ip_address: '102.215.32.14',
        device: 'Chrome 131 · Windows 11',
        session_id: 'sess_98f2a4c1',
        changes: {
            company: { before: '—', after: 'Kifaru Logistics Ltd' },
            etims_enabled: { before: false, after: true },
            currency: { before: '—', after: 'KES' }
        }
    },
    {
        id: 'AUD-2026-1043',
        timestamp: nowMinusMinutes(410),
        company_id: 1,
        company_name: 'Royal Software Solutions Ltd',
        company_code: 'RSS-KE',
        actor_id: 'usr-admin-01',
        actor_name: 'Jane Wanjiku',
        actor_email: 'jane@royalsoftwares.co.ke',
        actor_role: 'Super Admin',
        action: 'CONFIG_CHANGE',
        module: 'Settings',
        severity: 'warning',
        entity_type: 'CompanySettings',
        entity_id: 'COMP-01',
        entity_label: 'Royal Software Solutions Ltd',
        summary: 'Enabled mandatory 2FA for all Admin & Finance accounts and updated tax-inclusive pricing.',
        ip_address: '102.215.32.14',
        device: 'Chrome 131 · Windows 11',
        session_id: 'sess_82d0b3a4',
        changes: {
            enforce_2fa_admins: { before: false, after: true },
            tax_inclusive_pricing: { before: false, after: true }
        }
    },
    {
        id: 'AUD-2026-1042',
        timestamp: nowMinusMinutes(780),
        company_id: 2,
        company_name: 'Greenwood Academia Group',
        company_code: 'GAG-EDU',
        actor_id: 'usr-fin-03',
        actor_name: 'Mercy Muthoni',
        actor_email: 'mercy@royalsoftwares.co.ke',
        actor_role: 'Finance Officer',
        action: 'DELETE',
        module: 'Finance',
        severity: 'critical',
        entity_type: 'DraftInvoice',
        entity_id: 'INV-2026-0912',
        entity_label: 'Duplicate Term 1 Onboarding Draft',
        summary: 'Removed duplicate draft invoice INV-2026-0912 prior to client dispatch.',
        ip_address: '41.90.184.62',
        device: 'Chrome 131 · macOS',
        session_id: 'sess_19a5f2e9',
        changes: {
            invoice_status: { before: 'Draft', after: 'Deleted' },
            amount_kes: { before: 'KES 185,000', after: 'KES 0' }
        }
    },
    {
        id: 'AUD-2026-1041',
        timestamp: nowMinusMinutes(1440),
        company_id: 3,
        company_name: 'Umoja SACCO Society',
        company_code: 'UMJ-FIN',
        actor_id: 'usr-crm-02',
        actor_name: 'Brian Ochieng',
        actor_email: 'brian@royalsoftwares.co.ke',
        actor_role: 'Account Manager',
        action: 'LOGIN',
        module: 'Auth',
        severity: 'info',
        entity_type: 'Session',
        entity_id: 'sess_04f8c1d7',
        entity_label: 'Portal Web Session (OTP Verified)',
        summary: 'Successful OTP-verified portal login from Nairobi office IP.',
        ip_address: '102.215.32.29',
        device: 'Edge 131 · Windows 11',
        session_id: 'sess_04f8c1d7',
        changes: {}
    }
];

const readLocalEvents = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_AUDIT_EVENTS));
            return [...SEED_AUDIT_EVENTS];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEED_AUDIT_EVENTS];
    } catch {
        return [...SEED_AUDIT_EVENTS];
    }
};

const writeLocalEvents = (events) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(0, MAX_LOCAL_EVENTS)));
    } catch {
        // Ignore storage quota errors
    }
};

const deriveCompanyCode = (name) => {
    if (!name) return 'ORG';
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 4).toUpperCase();
    return words.slice(0, 3).map((w) => w[0]).join('').toUpperCase();
};

/**
 * Normalizes backend or local audit log objects into one consistent shape with Company fields.
 */
export const normalizeAuditEvent = (raw, index = 0) => {
    const companyObj = typeof raw.company === 'object' && raw.company !== null ? raw.company : null;
    const companyName =
        raw.company_name ||
        companyObj?.name ||
        (typeof raw.company === 'string' ? raw.company : null) ||
        'Royal Software Solutions Ltd';
    const companyId = raw.company_id ?? companyObj?.id ?? companyName;
    const companyCode = raw.company_code || companyObj?.code || deriveCompanyCode(companyName);

    const actorObj = typeof raw.actor === 'object' && raw.actor !== null ? raw.actor : null;
    const actorName =
        raw.actor_name ||
        actorObj?.full_name ||
        actorObj?.username ||
        raw.user_name ||
        raw.user ||
        'System';

    return {
        id: raw.id || raw.event_id || `AUD-${Date.now()}-${index}`,
        timestamp: raw.timestamp || raw.created_at || new Date().toISOString(),
        company_id: companyId,
        company_name: companyName,
        company_code: companyCode,
        actor_id: raw.actor_id ?? actorObj?.id ?? raw.user_id ?? null,
        actor_name: actorName,
        actor_email: raw.actor_email || actorObj?.email || raw.user_email || '',
        actor_role: raw.actor_role || actorObj?.role || 'Staff',
        action: String(raw.action || 'UPDATE').toUpperCase(),
        module: raw.module || raw.app_label || 'Settings',
        severity: ['info', 'warning', 'critical'].includes(String(raw.severity || '').toLowerCase())
            ? String(raw.severity).toLowerCase()
            : 'info',
        entity_type: raw.entity_type || raw.model_name || 'Record',
        entity_id: raw.entity_id || raw.object_id || '—',
        entity_label: raw.entity_label || raw.object_repr || raw.summary || '—',
        summary: raw.summary || raw.description || `${raw.action || 'Updated'} ${raw.entity_label || 'record'}`,
        ip_address: raw.ip_address || raw.remote_addr || '127.0.0.1',
        device: raw.device || raw.user_agent || 'Web Portal',
        session_id: raw.session_id || 'sess_local',
        changes: raw.changes && typeof raw.changes === 'object' ? raw.changes : {}
    };
};

/**
 * Fetches audit events from backend API if available, merged with local append-only events.
 */
export const loadAuditEvents = async (params = {}) => {
    const localEvents = readLocalEvents().map(normalizeAuditEvent);
    try {
        const remote = await apiClient.audit.list(params);
        if (Array.isArray(remote) && remote.length > 0) {
            const normalizedRemote = remote.map(normalizeAuditEvent);
            const seen = new Set(normalizedRemote.map((e) => String(e.id)));
            const merged = [...normalizedRemote, ...localEvents.filter((e) => !seen.has(String(e.id)))];
            merged.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            return { events: merged, source: 'live' };
        }
    } catch {
        // Backend audit endpoint not yet deployed; fall back cleanly to local store
    }
    localEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return { events: localEvents, source: 'local' };
};

/**
 * Records an immutable audit event locally and dispatches best-effort POST to backend.
 */
export const recordAuditEvent = (payload) => {
    const user = apiClient.auth.getCurrentUser();
    const actorName =
        user?.full_name ||
        [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
        user?.username ||
        user?.email ||
        'Portal User';
    const actorRole = Array.isArray(user?.roles) && user.roles.length > 0
        ? user.roles[0]
        : (user?.role || (user?.is_superuser ? 'Super Admin' : 'Staff'));

    const companyName =
        payload.company_name ||
        user?.company_name ||
        (typeof user?.company === 'object' ? user?.company?.name : user?.company) ||
        'Royal Software Solutions Ltd';
    const companyId = payload.company_id ?? user?.company_id ?? user?.company?.id ?? 1;

    const event = normalizeAuditEvent({
        id: `AUD-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
        timestamp: new Date().toISOString(),
        company_id: companyId,
        company_name: companyName,
        company_code: payload.company_code || deriveCompanyCode(companyName),
        actor_id: user?.id ?? null,
        actor_name: actorName,
        actor_email: user?.email || '',
        actor_role: actorRole,
        ip_address: payload.ip_address || 'Portal Session',
        device: typeof navigator !== 'undefined' ? (navigator.userAgent.includes('Chrome') ? 'Chrome · Web Portal' : 'Browser · Web Portal') : 'Web Portal',
        session_id: `sess_${String(user?.id || 'web').slice(0, 8)}`,
        ...payload
    });

    const current = readLocalEvents();
    writeLocalEvents([event, ...current]);

    // Best-effort sync to backend API
    if (apiClient.audit?.log) {
        apiClient.audit.log(event).catch(() => {});
    }

    return event;
};

/**
 * Strictly scopes audit events based on the user's permission tier.
 */
export const filterAuditEventsForUser = (events, user, permissions) => {
    if (!Array.isArray(events) || !permissions || permissions.scope === 'none') return [];
    if (permissions.scope === 'all') return events;

    if (permissions.scope === 'company') {
        const userCompId = String(permissions.userCompanyId || '').toLowerCase();
        const userCompName = String(permissions.userCompanyName || '').toLowerCase();
        return events.filter((ev) => {
            const evId = String(ev.company_id || '').toLowerCase();
            const evName = String(ev.company_name || '').toLowerCase();
            return (userCompId && evId === userCompId) || (userCompName && evName === userCompName);
        });
    }

    // 'self' scope: only events performed by the logged-in user
    const uid = user?.id != null ? String(user.id) : '';
    const uemail = String(user?.email || '').toLowerCase();
    const uname = String(
        user?.full_name ||
        [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
        user?.username ||
        ''
    ).toLowerCase();

    return events.filter((ev) => {
        if (uid && ev.actor_id != null && String(ev.actor_id) === uid) return true;
        if (uemail && ev.actor_email && ev.actor_email.toLowerCase() === uemail) return true;
        if (uname && ev.actor_name && ev.actor_name.toLowerCase() === uname) return true;
        return false;
    });
};

/**
 * Extracts unique companies with event counts for the featured Company Filter strip.
 */
export const extractAuditCompanies = (events, activeCompanyInfo = null) => {
    const map = new Map();

    if (activeCompanyInfo?.name) {
        const key = String(activeCompanyInfo.name).toLowerCase();
        map.set(key, {
            id: activeCompanyInfo.id ?? key,
            name: activeCompanyInfo.name,
            code: deriveCompanyCode(activeCompanyInfo.name),
            count: 0
        });
    }

    events.forEach((ev) => {
        const name = ev.company_name || 'Royal Software Solutions Ltd';
        const key = name.toLowerCase();
        if (!map.has(key)) {
            map.set(key, {
                id: ev.company_id ?? key,
                name,
                code: ev.company_code || deriveCompanyCode(name),
                count: 0
            });
        }
        map.get(key).count += 1;
    });

    return Array.from(map.values()).sort((a, b) => b.count - a.count);
};

export const exportAuditToCsv = (events) => {
    const headers = [
        'Event ID',
        'Timestamp',
        'Company',
        'Company Code',
        'Actor',
        'Role',
        'Action',
        'Module',
        'Severity',
        'Entity Type',
        'Entity ID',
        'Entity Label',
        'Summary'
    ];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = events.map((e) => [
        e.id,
        e.timestamp,
        e.company_name,
        e.company_code,
        e.actor_name,
        e.actor_role,
        e.action,
        e.module,
        e.severity,
        e.entity_type,
        e.entity_id,
        e.entity_label,
        e.summary
    ].map(escapeCell).join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `royal-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
};

export const exportAuditToJson = (events) => {
    const payload = {
        exported_at: new Date().toISOString(),
        record_count: events.length,
        immutable_trail: true,
        events
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `royal-audit-trail-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
};
