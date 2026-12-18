import { DollarSign, Headset, Sparkles, TrendingUp, UserCheck } from 'lucide-react'
import { canAccessModule, isAdminUser } from '../navigationConfig'

export const WORKSPACE_DEFS = [
    {
        id: 'executive',
        label: 'Executive Overview',
        scopeLabel: 'Company-Wide',
        icon: Sparkles,
        check: (user) => Boolean(user?.is_superuser || isAdminUser(user)),
    },
    {
        id: 'finance',
        label: 'Finance & Revenue',
        scopeLabel: 'Financial Clearance',
        icon: DollarSign,
        check: (user) =>
            Boolean(user?.is_superuser || isAdminUser(user)) ||
            canAccessModule(
                {
                    id: 'finance',
                    roles: ['Finance'],
                    permissions: [
                        'accounts.can_view_financials',
                        'accounting.view_invoice',
                        'accounting.view_expense',
                        'accounting.view_ledger',
                        'accounting.can_view_financial_reports',
                    ],
                },
                user
            ),
    },
    {
        id: 'sales',
        label: 'Sales & Pipeline',
        scopeLabel: 'Commercial Team',
        icon: TrendingUp,
        check: (user) =>
            Boolean(user?.is_superuser || isAdminUser(user)) ||
            canAccessModule(
                {
                    id: 'sales',
                    roles: ['Sales Manager', 'Sales Lead'],
                    permissions: ['pos.view_all_sales', 'crm.view_all_leads'],
                },
                user
            ),
    },
    {
        id: 'support',
        label: 'Support Operations',
        scopeLabel: 'Support Queue',
        icon: Headset,
        check: (user) =>
            Boolean(user?.is_superuser || isAdminUser(user)) ||
            canAccessModule(
                {
                    id: 'support-tickets',
                    roles: ['Support Lead', 'Support Manager'],
                    permissions: ['support.manage_all_tickets'],
                },
                user
            ),
    },
    {
        id: 'my-workspace',
        label: 'My Workspace',
        scopeLabel: 'Scoped to Your Records',
        icon: UserCheck,
        check: () => true, // Always available to every authenticated staff member
    },
]

/**
 * Returns the ordered list of workspaces the user has permission to access.
 * Normal staff users receive ONLY ['my-workspace'] (no tab switcher clutter, zero company-wide leakage).
 */
export const getAllowedWorkspaces = (user) => {
    if (!user) return [WORKSPACE_DEFS[WORKSPACE_DEFS.length - 1]]
    const allowed = WORKSPACE_DEFS.filter((ws) => ws.check(user))
    return allowed.length > 0 ? allowed : [WORKSPACE_DEFS[WORKSPACE_DEFS.length - 1]]
}

export const getDefaultWorkspaceId = (user) => {
    const allowed = getAllowedWorkspaces(user)
    // Admins land on Executive Overview; Finance on Finance; normal staff land directly on My Workspace
    if (allowed.some((w) => w.id === 'executive')) return 'executive'
    if (allowed.some((w) => w.id === 'finance')) return 'finance'
    return 'my-workspace'
}

/**
 * Strictly checks whether a record (lead, ticket, task, deal) belongs to the logged-in user.
 * Matches numeric/string ID, username, email, or full name across standard DRF ownership fields.
 */
export const isOwnedByUser = (record, user) => {
    if (!record || !user) return false

    const userIds = new Set(
        [user.id, user.pk, user.user_id]
            .filter((v) => v !== undefined && v !== null && v !== '')
            .map((v) => String(v))
    )

    const userStrings = new Set(
        [
            user.username,
            user.email,
            user.full_name,
            `${user.first_name || ''} ${user.last_name || ''}`.trim(),
        ]
            .filter(Boolean)
            .map((s) => String(s).toLowerCase().trim())
    )

    const candidateValues = [
        record.assigned_to,
        record.assigned_to_id,
        record.assigned_to_name,
        record.assigned_to_email,
        record.assignee,
        record.assignee_id,
        record.owner,
        record.owner_id,
        record.owner_name,
        record.created_by,
        record.created_by_id,
        record.created_by_name,
        record.sales_rep,
        record.sales_rep_id,
        record.user,
        record.user_id,
    ]

    for (const val of candidateValues) {
        if (val === undefined || val === null || val === '') continue
        if (typeof val === 'object') {
            const nestedId = val.id ?? val.pk
            if (nestedId !== undefined && userIds.has(String(nestedId))) return true
            const nestedStr = [val.username, val.email, val.full_name, val.name]
                .filter(Boolean)
                .map((s) => String(s).toLowerCase().trim())
            if (nestedStr.some((s) => userStrings.has(s))) return true
        } else {
            const strVal = String(val).trim()
            if (userIds.has(strVal)) return true
            if (userStrings.has(strVal.toLowerCase())) return true
        }
    }

    return false
}

/**
 * Computes transparent personal performance score (0-100) from the user's own tasks, tickets, and leads.
 */
export const computePersonalPerformance = ({ tasks = [], tickets = [], leads = [] }) => {
    const completedTasks = tasks.filter(
        (t) => t.completed || String(t.status || '').toUpperCase() === 'COMPLETED'
    ).length
    const taskRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : null

    const resolvedTickets = tickets.filter((t) =>
        ['resolved', 'closed', 'completed'].includes(String(t.status || '').toLowerCase())
    ).length
    const ticketRate = tickets.length > 0 ? Math.round((resolvedTickets / tickets.length) * 100) : null

    const activeLeads = leads.filter((l) =>
        ['qualified', 'proposal', 'negotiation', 'won', 'converted', 'contacted'].includes(
            String(l.status || l.stage || '').toLowerCase()
        )
    ).length
    const leadRate = leads.length > 0 ? Math.round((activeLeads / leads.length) * 100) : null

    const parts = [taskRate, ticketRate, leadRate].filter((v) => v !== null)
    const overallScore =
        parts.length > 0 ? Math.round(parts.reduce((acc, v) => acc + v, 0) / parts.length) : 0

    return {
        overallScore,
        completedTasks,
        openTasks: tasks.length - completedTasks,
        taskRate: taskRate ?? 0,
        resolvedTickets,
        openTickets: tickets.length - resolvedTickets,
        ticketRate: ticketRate ?? 0,
        activeLeads,
        leadRate: leadRate ?? 0,
    }
}
