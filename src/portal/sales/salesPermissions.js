import { hasPermission, isAdminUser } from '../navigationConfig';

const normalizeRoles = (user) => {
    if (!user) return [];
    const list = Array.isArray(user.roles) ? user.roles : (user.role ? [user.role] : []);
    return list.map((r) => String(r).toLowerCase().trim()).filter(Boolean);
};

/**
 * Granular RBAC for Sales Management.
 * - Admin / Sales Manager / Director: full team pipeline + toggle to My Pipeline.
 * - Standard Sales Rep / Staff: strictly scoped to own leads, deals, quotations & activities.
 */
export const getSalesPermissions = (user) => {
    if (!user) {
        return {
            canViewAllSales: false,
            canDelete: false,
            scopeLabel: 'My Pipeline'
        };
    }

    const roles = normalizeRoles(user);
    const isAdmin = Boolean(user.is_superuser) || isAdminUser(user);
    const isSalesLead = roles.some(
        (r) =>
            r.includes('sales manager') ||
            r.includes('commercial director') ||
            r.includes('head of sales') ||
            r.includes('manager') ||
            r.includes('director')
    );

    const canViewAllSales =
        isAdmin ||
        isSalesLead ||
        hasPermission(user, 'royalsoftwares.can_view_all_sales') ||
        hasPermission(user, 'accounts.can_view_financials');

    return {
        canViewAllSales,
        canDelete: isAdmin || isSalesLead,
        scopeLabel: canViewAllSales ? 'Full Commercial Pipeline' : 'My Pipeline Only'
    };
};

const isOwnedBySalesUser = (record, user) => {
    if (!record || !user) return false;
    const uid = user.id != null ? String(user.id) : '';
    const uemail = String(user.email || '').toLowerCase();
    const uname = String(user.username || '').toLowerCase();
    const fullName = String(
        user.full_name || [user.first_name, user.last_name].filter(Boolean).join(' ') || ''
    ).toLowerCase();

    const idFields = [
        record.assigned_to,
        record.assigned_to_id,
        record.agent,
        record.agent_id,
        record.created_by,
        record.created_by_id,
        record.sales_rep,
        record.sales_rep_id,
        record.owner,
        record.owner_id
    ];
    for (const val of idFields) {
        if (val == null) continue;
        if (typeof val === 'object') {
            if (uid && String(val.id ?? '') === uid) return true;
            if (uemail && String(val.email || '').toLowerCase() === uemail) return true;
            if (uname && String(val.username || '').toLowerCase() === uname) return true;
        } else if (uid && String(val) === uid) {
            return true;
        }
    }

    const nameFields = [
        record.assigned_to_name,
        record.agent_name,
        record.created_by_name,
        record.sales_rep_name,
        record.owner_name
    ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());

    if (uname && nameFields.some((n) => n === uname)) return true;
    if (fullName && nameFields.some((n) => n === fullName)) return true;
    if (uemail && nameFields.some((n) => n === uemail)) return true;

    return false;
};

export const scopeSalesRecords = (records = [], user, perms, pipelineScope = 'team') => {
    if (!Array.isArray(records)) return [];
    if (!user) return [];
    if (perms?.canViewAllSales && pipelineScope === 'team') return records;
    return records.filter((rec) => isOwnedBySalesUser(rec, user));
};

export const formatKesShort = (amount) => {
    const n = Number(amount || 0);
    if (n >= 1_000_000) return `KES ${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `KES ${(n / 1_000).toFixed(1)}K`;
    return `KES ${n.toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
};

export const formatKesFull = (amount) =>
    `KES ${Number(amount || 0).toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
