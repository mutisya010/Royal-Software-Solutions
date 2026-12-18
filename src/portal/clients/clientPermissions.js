import { hasAnyPermission, isAdminUser } from '../navigationConfig'

/**
 * Evaluates granular Client Management permissions for the logged-in user.
 * Admins / Superusers receive full clearance; standard staff receive strictly
 * what their roles and Django permissions allow.
 */
export const getClientPermissions = (user) => {
    if (!user) {
        return {
            isAdmin: false,
            canViewAll: false,
            canViewOwn: false,
            canCreate: false,
            canEdit: false,
            canDelete: false,
            canViewCommunications: false,
            canSendCommunications: false,
            canViewDocuments: false,
            canUploadDocuments: false,
            canViewReports: false,
            canConfigureEmail: false,
        }
    }

    const isAdmin = Boolean(user.is_superuser || isAdminUser(user))
    const roles = (Array.isArray(user.roles) ? user.roles : user.role ? [user.role] : []).map((r) =>
        String(r).toLowerCase().trim()
    )

    const isManager =
        isAdmin || roles.some((r) => ['sales manager', 'support manager', 'operations manager', 'finance'].includes(r))

    const canViewAll =
        isManager ||
        hasAnyPermission(user, ['crm.view_all_customers', 'clients_management.view_all_clients'])

    const canCreate =
        isAdmin ||
        hasAnyPermission(user, ['crm.add_customer', 'clients_management.add_client']) ||
        roles.some((r) => r.includes('sales'))

    const canEdit =
        isAdmin ||
        hasAnyPermission(user, ['crm.change_customer', 'clients_management.change_client']) ||
        roles.some((r) => r.includes('sales'))

    const canDelete =
        isAdmin ||
        hasAnyPermission(user, ['crm.delete_customer', 'clients_management.delete_client'])

    const canViewCommunications =
        isAdmin ||
        hasAnyPermission(user, ['crm.view_communication', 'crm.view_customer', 'clients_management.view_client']) ||
        Boolean(user.is_staff)

    const canSendCommunications =
        isAdmin ||
        hasAnyPermission(user, ['crm.add_communication', 'crm.change_customer']) ||
        roles.some((r) => r.includes('sales') || r.includes('support'))

    const canViewDocuments =
        isAdmin ||
        hasAnyPermission(user, ['crm.view_document', 'crm.view_customer', 'clients_management.view_client']) ||
        Boolean(user.is_staff)

    const canUploadDocuments =
        isAdmin ||
        hasAnyPermission(user, ['crm.add_document', 'crm.change_customer']) ||
        roles.some((r) => r.includes('sales') || r.includes('support'))

    const canViewReports =
        isManager ||
        hasAnyPermission(user, ['crm.view_client_reports', 'accounts.can_view_financials'])

    const canConfigureEmail =
        isAdmin ||
        hasAnyPermission(user, ['crm.configure_email_gateway', 'integrations.change_emailconfig'])

    return {
        isAdmin,
        canViewAll,
        canViewOwn: true,
        canCreate,
        canEdit,
        canDelete,
        canViewCommunications,
        canSendCommunications,
        canViewDocuments,
        canUploadDocuments,
        canViewReports,
        canConfigureEmail,
    }
}

/**
 * Checks whether a specific client record belongs to / is managed by the logged-in user.
 */
export const isClientOwnedByUser = (client, user) => {
    if (!client || !user) return false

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

    const candidates = [
        client.account_manager,
        client.account_manager_id,
        client.account_manager_name,
        client.manager,
        client.manager_id,
        client.manager_name,
        client.assigned_to,
        client.assigned_to_id,
        client.created_by,
        client.created_by_id,
        client.created_by_name,
        client.owner,
        client.owner_id,
    ]

    for (const val of candidates) {
        if (val === undefined || val === null || val === '') continue
        if (typeof val === 'object') {
            const nestedId = val.id ?? val.pk
            if (nestedId !== undefined && userIds.has(String(nestedId))) return true
            const nestedNames = [val.username, val.email, val.full_name, val.name]
                .filter(Boolean)
                .map((s) => String(s).toLowerCase().trim())
            if (nestedNames.some((s) => userStrings.has(s))) return true
        } else {
            const strVal = String(val).trim()
            if (userIds.has(strVal)) return true
            if (userStrings.has(strVal.toLowerCase())) return true
        }
    }

    return false
}

/**
 * Returns only the clients the user is authorized to view.
 */
export const filterClientsForUser = (clients = [], user, perms) => {
    if (!Array.isArray(clients)) return []
    if (perms?.canViewAll) return clients
    return clients.filter((client) => isClientOwnedByUser(client, user))
}

export const getClientDisplayName = (client) =>
    client?.name || client?.client_company_name || client?.company || 'Unnamed Client'

export const getClientBalance = (client) => {
    const raw =
        client?.outstanding_balance ??
        client?.current_balance ??
        client?.balance ??
        0
    if (typeof raw === 'number') return raw
    const parsed = Number(String(raw).replace(/[^0-9.-]+/g, ''))
    return Number.isFinite(parsed) ? parsed : 0
}
