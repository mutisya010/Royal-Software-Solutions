import { hasAnyPermission, hasPermission, isAdminUser } from '../navigationConfig';

export const formatCurrency = (val) =>
    `KES ${parseFloat(val || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fmtDate = (d) => (d ? String(d).slice(0, 10) : '—');

export const STATUS_COLORS = {
    Paid: { bg: '#ecfdf5', fg: '#047857', bd: '#a7f3d0' },
    Approved: { bg: '#ecfdf5', fg: '#047857', bd: '#a7f3d0' },
    Posted: { bg: '#ecfdf5', fg: '#047857', bd: '#a7f3d0' },
    posted: { bg: '#ecfdf5', fg: '#047857', bd: '#a7f3d0' },
    Sent: { bg: '#eff6ff', fg: '#1d4ed8', bd: '#bfdbfe' },
    Viewed: { bg: '#eff6ff', fg: '#1d4ed8', bd: '#bfdbfe' },
    'Partially Paid': { bg: '#fefce8', fg: '#a16207', bd: '#fde68a' },
    Pending: { bg: '#fffbeb', fg: '#b45309', bd: '#fde68a' },
    Draft: { bg: '#f1f5f9', fg: '#475569', bd: '#cbd5e1' },
    Overdue: { bg: '#fef2f2', fg: '#b91c1c', bd: '#fecaca' },
    Rejected: { bg: '#fef2f2', fg: '#b91c1c', bd: '#fecaca' },
    Void: { bg: '#f1f5f9', fg: '#64748b', bd: '#cbd5e1' },
    void: { bg: '#f1f5f9', fg: '#64748b', bd: '#cbd5e1' },
    Reversed: { bg: '#fef2f2', fg: '#b91c1c', bd: '#fecaca' },
};

export const getStatusStyle = (status) => STATUS_COLORS[status] || STATUS_COLORS.Draft;

/** Derive granular Finance UI permissions from the authenticated Django user's roles/permissions. */
export const getFinancePerms = (user) => {
    const admin = isAdminUser(user);
    return {
        isAdmin: admin,
        canView: admin || hasAnyPermission(user, [
            'accounts.can_view_financials',
            'accounting.view_invoice',
            'accounting.view_expense',
            'accounting.view_ledger',
            'accounting.view_transaction',
            'accounting.can_view_financial_reports',
        ]),
        canAddInvoice: admin || hasPermission(user, 'accounting.add_invoice'),
        canEditInvoice: admin || hasPermission(user, 'accounting.change_invoice'),
        canDeleteInvoice: admin || hasPermission(user, 'accounting.delete_invoice'),
        canIssueInvoice: admin || hasPermission(user, 'accounting.can_issue_invoice'),
        canVoidInvoice: admin || hasPermission(user, 'accounting.can_void_invoice'),
        canApplyDiscount: admin || hasPermission(user, 'accounting.can_apply_discount'),
        canRecordPayment: admin || hasAnyPermission(user, ['accounting.can_record_payment', 'accounting.add_invoicepayment']),
        canReversePayment: admin || hasPermission(user, 'accounting.can_reverse_payment'),
        canAddExpense: admin || hasPermission(user, 'accounting.add_expense'),
        canApproveExpense: admin || hasPermission(user, 'accounting.can_approve_expense'),
        canDeleteExpense: admin || hasPermission(user, 'accounting.delete_expense'),
        canVoidExpense: admin || hasAnyPermission(user, ['accounting.can_approve_expense', 'accounting.can_reverse_journal']),
        canManageCOA: admin || hasPermission(user, 'accounting.can_manage_chart_of_accounts'),
        canPostJournal: admin || hasPermission(user, 'accounting.can_post_journal'),
        canReverseJournal: admin || hasPermission(user, 'accounting.can_reverse_journal'),
        canViewReports: admin || hasAnyPermission(user, [
            'accounting.can_view_financial_reports',
            'accounts.can_view_financials',
            'accounting.view_ledger',
        ]),
    };
};

export const FINANCE_STYLES = `
.fin-wrap { display: flex; flex-direction: column; gap: 20px; max-width: 1340px; font-family: 'Inter', 'Outfit', system-ui, -apple-system, sans-serif; }

/* Dark-Teal Financial Command Header */
.fin-hero-head {
    background: linear-gradient(135deg, #06272e 0%, #08333d 62%, #052228 100%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 22px 26px;
    color: #f8fafc;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 18px;
    flex-wrap: wrap;
    position: relative;
    overflow: hidden;
}
.fin-hero-head::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 86% 18%, rgba(230, 81, 30, 0.16), transparent 46%);
    pointer-events: none;
}
.fin-hero-left, .fin-hero-actions { position: relative; z-index: 1; }
.fin-hero-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.fin-hero-pill {
    display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px;
    border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: .03em; text-transform: uppercase;
}
.fin-hero-pill.orange { background: rgba(230, 81, 30, 0.19); color: #ff9c7a; border: 1px solid rgba(230, 81, 30, 0.36); }
.fin-hero-pill.emerald { background: rgba(16, 185, 129, 0.16); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.32); }
.fin-hero-head h2 { margin: 0; font-size: 1.45rem; font-weight: 700; color: #ffffff; letter-spacing: -0.02em; }
.fin-hero-head p { margin: 5px 0 0; color: rgba(226, 232, 240, 0.8); font-size: 13.5px; max-width: 620px; }
.fin-hero-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.fin-quick-strip {
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    background: #ffffff; border: 1px solid #e2e8f0; border-radius: 13px; padding: 11px 14px;
}
.fin-quick-strip-label {
    font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em;
    color: #64748b; margin-right: 4px;
}

.fin-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px 22px; }
.fin-stats { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; }
.fin-stat {
    background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 15px 16px;
    display: flex; flex-direction: column; gap: 6px; min-width: 0; transition: border-color .15s ease, transform .15s ease;
}
.fin-stat:hover { border-color: rgba(6, 39, 46, 0.32); transform: translateY(-1px); }
.fin-stat-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.fin-stat-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.fin-stat-label { font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; }
.fin-stat-val { font-size: 1.2rem; font-weight: 800; color: #06272e; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fin-stat-sub { font-size: 11.5px; color: #64748b; }

.fin-toolbar { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
.fin-search { display: flex; align-items: center; gap: 8px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 12px; min-width: 240px; flex: 1; color: #94a3b8; }
.fin-search:focus-within { border-color: #06272e; background: #fff; }
.fin-search input { border: none; outline: none; background: transparent; font-size: 13.5px; width: 100%; color: #0f172a; }
.fin-select, .fin-input, .fin-textarea { border: 1px solid #cbd5e1; border-radius: 10px; padding: 9px 12px; font-size: 13.5px; background: #f8fafc; color: #0f172a; outline: none; font-family: inherit; }
.fin-select:focus, .fin-input:focus, .fin-textarea:focus { border-color: #06272e; background: #fff; box-shadow: 0 0 0 3px rgba(6, 39, 46, 0.08); }

.fin-btn { display: inline-flex; align-items: center; gap: 6px; border-radius: 10px; padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid transparent; transition: all .15s ease; white-space: nowrap; }
.fin-btn.sm { padding: 6px 11px; font-size: 12px; }
.fin-btn.primary { background: #06272e; color: #fff; }
.fin-btn.primary:hover:not(:disabled) { background: #0a3c47; }
.fin-btn.indigo { background: #e6511e; color: #fff; box-shadow: 0 4px 12px rgba(230, 81, 30, 0.24); }
.fin-btn.indigo:hover:not(:disabled) { background: #d14415; transform: translateY(-1px); }
.fin-btn.hero-ghost { background: rgba(255, 255, 255, 0.09); border-color: rgba(255, 255, 255, 0.18); color: #f8fafc; }
.fin-btn.hero-ghost:hover:not(:disabled) { background: rgba(255, 255, 255, 0.16); }
.fin-btn.ghost { background: #fff; color: #06272e; border-color: #cbd5e1; }
.fin-btn.ghost:hover:not(:disabled) { border-color: #06272e; background: #f8fafc; }
.fin-btn.danger { background: #fef2f2; color: #dc2626; border-color: #fecaca; }
.fin-btn.success { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
.fin-btn:disabled { opacity: 0.45; cursor: not-allowed; }

.fin-icon-btn { width: 30px; height: 30px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #06272e; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
.fin-icon-btn:hover { background: #06272e; border-color: #06272e; color: #fff; }
.fin-icon-btn.ok { color: #047857; background: #ecfdf5; border-color: #a7f3d0; }
.fin-icon-btn.warn { color: #c2410c; background: #fff7ed; border-color: #fed7aa; }
.fin-icon-btn.danger { color: #dc2626; background: #fef2f2; border-color: #fecaca; }

.fin-table-wrap { overflow-x: auto; }
.fin-table { width: 100%; border-collapse: collapse; text-align: left; }
.fin-table th { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #64748b; font-weight: 700; padding: 11px 14px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
.fin-table td { padding: 13px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #1e293b; vertical-align: middle; font-variant-numeric: tabular-nums; }
.fin-table tr:hover td { background: #f8fafc; }
.fin-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; border: 1px solid transparent; white-space: nowrap; }
.fin-seg { display: inline-flex; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 11px; padding: 4px; gap: 3px; flex-wrap: wrap; }
.fin-seg button { border: none; background: transparent; padding: 7px 13px; border-radius: 8px; font-size: 12.5px; font-weight: 600; color: #475569; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.fin-seg button.on { background: #06272e; color: #ffffff; box-shadow: 0 2px 6px rgba(6, 39, 46, 0.18); }
.fin-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.fin-charts { display: grid; grid-template-columns: 1.7fr 1fr; gap: 18px; }
.fin-empty { padding: 36px 16px; text-align: center; color: #64748b; font-size: 13.5px; }

@media (max-width: 1180px) { .fin-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 1024px) { .fin-charts, .fin-grid-2 { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .fin-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { .fin-stats { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) {
    .fin-btn, .fin-stat { transition: none !important; }
}
`;

