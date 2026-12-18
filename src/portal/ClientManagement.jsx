import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
    AlertCircle,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    DollarSign,
    Download,
    Edit3,
    Eye,
    FileText,
    LayoutGrid,
    List,
    Mail,
    MessageSquare,
    Phone,
    Plus,
    Search,
    Send,
    Settings,
    Shield,
    Trash2,
    Upload,
    Users,
    X,
} from 'lucide-react'
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { apiClient } from '../services/apiClient'
import ClientAccountModal from './clients/ClientAccountModal'
import ClientProfileModal from './clients/ClientProfileModal'
import EmailGatewayConfigModal from './clients/EmailGatewayConfigModal'
import {
    filterClientsForUser,
    getClientBalance,
    getClientDisplayName,
    getClientPermissions,
} from './clients/clientPermissions'
import { recordAuditEvent } from './audit/auditStore'
import './dashboard/dashboardWorkspaces.css'
import './clients/clientManagement.css'

const MESSAGE_TEMPLATES = [
    { id: 'custom', label: 'Custom Message', text: '' },
    {
        id: 'payment',
        label: 'Balance Reminder',
        text: 'Hello {client_name}, this is a friendly reminder regarding your outstanding balance of KES {outstanding_balance}. Please reach out if you need an updated statement.',
    },
    {
        id: 'welcome',
        label: 'Welcome Note',
        text: 'Hello {client_name}, welcome to Royal Software Solutions! Your dedicated account team is ready to support your onboarding.',
    },
    {
        id: 'followup',
        label: 'Project Follow-Up',
        text: 'Hello {client_name}, following up on our recent discussion. Let us know a convenient time to review the next milestone.',
    },
]

const getInitials = (name) => {
    const parts = String(name || 'CL').trim().split(/\s+/)
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    return String(name || 'CL').slice(0, 2).toUpperCase()
}

const RestrictedView = ({ title, reason, onBack }) => (
    <div className="cm-restricted-box">
        <div className="cm-restricted-icon">
            <Shield size={24} />
        </div>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>{title}</h2>
        <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6 }}>{reason}</p>
        <button type="button" className="cm-btn-primary" onClick={onBack}>
            Back to Client Overview
        </button>
    </div>
)

const ClientManagement = () => {
    const [searchParams, setSearchParams] = useSearchParams()
    const activeView = searchParams.get('view') || 'dashboard'

    const [currentUser] = useState(() => apiClient.auth.getCurrentUser())
    const perms = useMemo(() => getClientPermissions(currentUser), [currentUser])

    const [rawClients, setRawClients] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [industryFilter, setIndustryFilter] = useState('ALL')
    const [directoryMode, setDirectoryMode] = useState('table') // 'table' | 'cards'

    // Modals & selected records
    const [accountModalOpen, setAccountModalOpen] = useState(false)
    const [editingClient, setEditingClient] = useState(null)
    const [profileClient, setProfileClient] = useState(null)
    const [emailConfigOpen, setEmailConfigOpen] = useState(false)

    // Locations for ClientAccountModal
    const [countries, setCountries] = useState([])
    const [regions] = useState([])
    const [cities] = useState([])

    // Communications & Documents state (scoped to user's permitted clients)
    const [selectedClientId, setSelectedClientId] = useState('')
    const [communications, setCommunications] = useState([])
    const [documents, setDocuments] = useState([])
    const [msgSubject, setMsgSubject] = useState('')
    const [msgBody, setMsgBody] = useState('')
    const [sendingMsg, setSendingMsg] = useState(false)
    const [docTitle, setDocTitle] = useState('')
    const [docFile, setDocFile] = useState(null)
    const [uploadingDoc, setUploadingDoc] = useState(false)

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

    const showToast = useCallback((message, type = 'success') => {
        setToast({ show: true, message, type })
    }, [])

    useEffect(() => {
        if (!toast.show) return undefined
        const t = setTimeout(() => setToast((p) => ({ ...p, show: false })), 4000)
        return () => clearTimeout(t)
    }, [toast.show])

    const loadClients = useCallback(async () => {
        setLoading(true)
        try {
            const data = await apiClient.clients.list()
            const list = Array.isArray(data) ? data : data?.results || []
            setRawClients(list)
        } catch {
            setRawClients([])
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadClients()
        apiClient.utility?.getCountries?.()
            .then((res) => setCountries(Array.isArray(res) ? res : res?.results || []))
            .catch(() => {})
    }, [loadClients])

    // Strictly enforce client ownership scope for non-managers/non-admins
    const scopedClients = useMemo(
        () => filterClientsForUser(rawClients, currentUser, perms),
        [rawClients, currentUser, perms]
    )

    // Ensure selectedClientId for Communications / Documents belongs to scopedClients
    const activeScopedClientId = useMemo(() => {
        if (selectedClientId && scopedClients.some((c) => String(c.id) === String(selectedClientId))) {
            return String(selectedClientId)
        }
        return scopedClients[0]?.id ? String(scopedClients[0].id) : ''
    }, [selectedClientId, scopedClients])

    const activeScopedClient = useMemo(
        () => scopedClients.find((c) => String(c.id) === activeScopedClientId) || null,
        [scopedClients, activeScopedClientId]
    )

    // Load Communications / Documents when viewing those tabs for an authorized client
    useEffect(() => {
        if (!activeScopedClientId) return
        if (activeView === 'communications' && perms.canViewCommunications) {
            apiClient.communications
                .list(activeScopedClientId)
                .then((res) => setCommunications(Array.isArray(res) ? res : res?.results || []))
                .catch(() => setCommunications([]))
        }
        if (activeView === 'documents' && perms.canViewDocuments) {
            apiClient.documents
                .list(activeScopedClientId)
                .then((res) => setDocuments(Array.isArray(res) ? res : res?.results || []))
                .catch(() => setDocuments([]))
        }
    }, [activeView, activeScopedClientId, perms.canViewCommunications, perms.canViewDocuments])

    // Derived KPIs & chart data from scopedClients ONLY
    const metrics = useMemo(() => {
        const total = scopedClients.length
        const active = scopedClients.filter((c) => c.is_active !== false && String(c.status || 'Active').toLowerCase() !== 'inactive').length
        const totalOutstanding = scopedClients.reduce((sum, c) => sum + getClientBalance(c), 0)
        const byIndustryMap = {}
        scopedClients.forEach((c) => {
            const key = c.industry || c.client_category || 'General'
            byIndustryMap[key] = (byIndustryMap[key] || 0) + 1
        })
        const industryChart = Object.entries(byIndustryMap)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6)

        return { total, active, totalOutstanding, industryChart, industries: Object.keys(byIndustryMap) }
    }, [scopedClients])

    const filteredDirectory = useMemo(() => {
        const q = searchTerm.trim().toLowerCase()
        return scopedClients.filter((c) => {
            const name = getClientDisplayName(c).toLowerCase()
            const email = String(c.email || c.contact_person_email || '').toLowerCase()
            const phone = String(c.phone || c.contact_person_phone || '').toLowerCase()
            const industry = c.industry || c.client_category || 'General'
            const isActive = c.is_active !== false && String(c.status || 'Active').toLowerCase() !== 'inactive'

            if (q && !name.includes(q) && !email.includes(q) && !phone.includes(q)) return false
            if (statusFilter === 'ACTIVE' && !isActive) return false
            if (statusFilter === 'INACTIVE' && isActive) return false
            if (industryFilter !== 'ALL' && industry !== industryFilter) return false
            return true
        })
    }, [scopedClients, searchTerm, statusFilter, industryFilter])

    const setView = (nextView) => {
        setSearchParams({ view: nextView })
    }

    const handleSaveClient = async (payload) => {
        try {
            if (editingClient) {
                if (!perms.canEdit) {
                    showToast('You do not have permission to edit clients.', 'error')
                    return
                }
                await apiClient.clients.update(editingClient.id, payload)
                const clientCompany = (payload instanceof FormData ? payload.get('company_name') : payload?.company_name) || getClientDisplayName(editingClient)
                recordAuditEvent({
                    action: 'UPDATE',
                    module: 'Clients',
                    severity: 'info',
                    company_name: clientCompany,
                    entity_type: 'Client',
                    entity_id: String(editingClient.id),
                    entity_label: getClientDisplayName(editingClient),
                    summary: `Updated client profile for ${getClientDisplayName(editingClient)}.`,
                    changes: { status: { before: editingClient.status || 'Active', after: (payload instanceof FormData ? payload.get('status') : payload?.status) || editingClient.status || 'Active' } }
                })
                showToast('Client updated successfully.')
            } else {
                if (!perms.canCreate) {
                    showToast('You do not have permission to add clients.', 'error')
                    return
                }
                // Stamp ownership to logged-in user if not specified
                const enriched = payload instanceof FormData ? payload : {
                    ...payload,
                    manager: payload.manager || currentUser?.full_name || currentUser?.username || '',
                    account_manager: payload.account_manager || currentUser?.id,
                }
                const created = await apiClient.clients.create(enriched)
                const createdName = (payload instanceof FormData ? payload.get('company_name') || payload.get('name') : (payload?.company_name || payload?.name)) || 'New Client'
                recordAuditEvent({
                    action: 'CREATE',
                    module: 'Clients',
                    severity: 'info',
                    company_name: createdName,
                    entity_type: 'Client',
                    entity_id: String(created?.id || 'NEW'),
                    entity_label: createdName,
                    summary: `Registered new client account for ${createdName}.`,
                    changes: { company: { before: '—', after: createdName } }
                })
                showToast('Client registered successfully.')
            }
            setAccountModalOpen(false)
            setEditingClient(null)
            await loadClients()
            if (activeView === 'registration') setView('list')
        } catch (err) {
            showToast(err?.message || 'Failed to save client record.', 'error')
        }
    }

    const handleDeleteClient = async (client) => {
        if (!perms.canDelete) {
            showToast('Only administrators or authorized roles can delete clients.', 'error')
            return
        }
        if (!window.confirm(`Delete ${getClientDisplayName(client)}? This cannot be undone.`)) return
        try {
            const deletedName = getClientDisplayName(client)
            await apiClient.clients.delete(client.id)
            recordAuditEvent({
                action: 'DELETE',
                module: 'Clients',
                severity: 'critical',
                company_name: deletedName,
                entity_type: 'Client',
                entity_id: String(client.id),
                entity_label: deletedName,
                summary: `Permanently removed client record ${deletedName}.`,
                changes: { status: { before: client.status || 'Active', after: 'Deleted' } }
            })
            showToast('Client removed.')
            setProfileClient(null)
            await loadClients()
        } catch (err) {
            showToast(err?.message || 'Could not delete client.', 'error')
        }
    }

    const handleSendCommunication = async (e) => {
        e.preventDefault()
        if (!perms.canSendCommunications || !activeScopedClientId || !msgBody.trim()) return
        setSendingMsg(true)
        try {
            await apiClient.communications.sendMessage({
                client: activeScopedClientId,
                subject: msgSubject.trim() || 'Account Update',
                message: msgBody.trim(),
            })
            showToast('Communication sent and logged.')
            setMsgSubject('')
            setMsgBody('')
            const fresh = await apiClient.communications.list(activeScopedClientId)
            setCommunications(Array.isArray(fresh) ? fresh : fresh?.results || [])
        } catch (err) {
            showToast(err?.message || 'Failed to send message.', 'error')
        } finally {
            setSendingMsg(false)
        }
    }

    const handleUploadDocument = async (e) => {
        e.preventDefault()
        if (!perms.canUploadDocuments || !activeScopedClientId || !docFile) return
        setUploadingDoc(true)
        try {
            const fd = new FormData()
            fd.append('client', activeScopedClientId)
            fd.append('title', docTitle.trim() || docFile.name)
            fd.append('file', docFile)
            await apiClient.documents.create(fd)
            showToast('Document uploaded.')
            setDocTitle('')
            setDocFile(null)
            const fresh = await apiClient.documents.list(activeScopedClientId)
            setDocuments(Array.isArray(fresh) ? fresh : fresh?.results || [])
        } catch (err) {
            showToast(err?.message || 'Document upload failed.', 'error')
        } finally {
            setUploadingDoc(false)
        }
    }

    const handleExportCsv = () => {
        const headers = ['Name', 'Industry', 'Email', 'Phone', 'Manager', 'Balance (KES)', 'Status']
        const rows = scopedClients.map((c) => [
            getClientDisplayName(c),
            c.industry || c.client_category || 'General',
            c.email || c.contact_person_email || '',
            c.phone || c.contact_person_phone || '',
            c.manager_name || c.manager || 'Assigned',
            getClientBalance(c),
            c.is_active === false ? 'Inactive' : 'Active',
        ])
        const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `fahari-clients-${new Date().toISOString().slice(0, 10)}.csv`
        a.click()
        URL.revokeObjectURL(url)
        recordAuditEvent({
            action: 'EXPORT',
            module: 'Clients',
            severity: 'warning',
            entity_type: 'ClientDirectory',
            entity_id: `CSV-${scopedClients.length}`,
            entity_label: 'Client Directory CSV',
            summary: `Exported ${scopedClients.length} client records to CSV.`,
            changes: { records_exported: { before: 0, after: scopedClients.length } }
        })
    }

    return (
        <div className="cm-root">
            {/* Dark-Teal Command Header */}
            <header className="cm-header">
                <div>
                    <div className="cm-header-title-row">
                        <h1>Client Management</h1>
                        <span className={`cm-scope-badge ${perms.canViewAll ? '' : 'cm-scope-badge--personal'}`}>
                            <Shield size={12} aria-hidden="true" />
                            {perms.canViewAll ? 'All Organisation Clients' : 'Scoped to Your Assigned Clients'}
                        </span>
                    </div>
                    <p className="cm-header-sub">
                        {perms.canViewAll
                            ? 'Full CRM visibility across accounts, communications, documents, and financial balances.'
                            : 'Showing only clients assigned to or created by your account.'}
                    </p>
                </div>

                <div className="cm-header-actions">
                    {perms.canConfigureEmail && (
                        <button type="button" className="cm-btn-ghost" onClick={() => setEmailConfigOpen(true)}>
                            <Settings size={15} /> Email Gateway
                        </button>
                    )}
                    {perms.canCreate && (
                        <button
                            type="button"
                            className="cm-btn-primary"
                            onClick={() => {
                                setEditingClient(null)
                                setAccountModalOpen(true)
                            }}
                        >
                            <Plus size={16} /> New Client
                        </button>
                    )}
                </div>
            </header>

            {toast.show && (
                <div className={`cm-toast cm-toast--${toast.type}`} role="status">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                        {toast.message}
                    </span>
                    <button
                        type="button"
                        onClick={() => setToast((p) => ({ ...p, show: false }))}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'inherit' }}
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            {/* VIEW 1: OVERVIEW */}
            {activeView === 'dashboard' && (
                <>
                    <div className="dws-kpi-grid">
                        <div className="dws-kpi-card">
                            <div className="dws-kpi-top">
                                <span className="dws-kpi-label">{perms.canViewAll ? 'Total Clients' : 'My Clients'}</span>
                                <span className="dws-kpi-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                                    <Users size={18} />
                                </span>
                            </div>
                            <h2 className="dws-kpi-value">{metrics.total}</h2>
                            <div className="dws-kpi-sub"><span>{loading ? 'Syncing…' : 'Live directory count'}</span></div>
                        </div>

                        <div className="dws-kpi-card">
                            <div className="dws-kpi-top">
                                <span className="dws-kpi-label">Active Accounts</span>
                                <span className="dws-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
                                    <CheckCircle2 size={18} />
                                </span>
                            </div>
                            <h2 className="dws-kpi-value">{metrics.active}</h2>
                            <div className="dws-kpi-sub">
                                <span>{metrics.total > 0 ? `${Math.round((metrics.active / metrics.total) * 100)}% active` : '0%'}</span>
                            </div>
                        </div>

                        <div className="dws-kpi-card">
                            <div className="dws-kpi-top">
                                <span className="dws-kpi-label">Outstanding Balance</span>
                                <span className="dws-kpi-icon" style={{ background: '#fff7ed', color: '#e6511e' }}>
                                    <DollarSign size={18} />
                                </span>
                            </div>
                            <h2 className="dws-kpi-value">KES {metrics.totalOutstanding.toLocaleString()}</h2>
                            <div className="dws-kpi-sub"><span>Across your visible clients</span></div>
                        </div>

                        <div className="dws-kpi-card">
                            <div className="dws-kpi-top">
                                <span className="dws-kpi-label">Sectors Covered</span>
                                <span className="dws-kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
                                    <Building2 size={18} />
                                </span>
                            </div>
                            <h2 className="dws-kpi-value">{metrics.industries.length}</h2>
                            <div className="dws-kpi-sub"><span>Distinct industries</span></div>
                        </div>
                    </div>

                    <div className="dws-grid-2">
                        <section className="dws-card">
                            <div className="dws-card-head">
                                <div>
                                    <h3 className="dws-card-title">Clients by Sector</h3>
                                    <p className="dws-card-sub">Distribution within your permitted scope</p>
                                </div>
                            </div>
                            <div className="dws-card-body">
                                {metrics.industryChart.length > 0 ? (
                                    <div style={{ width: '100%', height: 240 }}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={metrics.industryChart} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} />
                                                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                                <RechartsTooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                                                <Bar dataKey="count" name="Clients" fill="#0f766e" radius={[6, 6, 0, 0]} barSize={28} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="dws-empty">No clients assigned in your scope yet.</div>
                                )}
                            </div>
                        </section>

                        <section className="dws-card">
                            <div className="dws-card-head">
                                <div>
                                    <h3 className="dws-card-title">Recent Clients</h3>
                                    <p className="dws-card-sub">Quick access to active accounts</p>
                                </div>
                                <button type="button" className="dws-card-link" onClick={() => setView('list')}>
                                    Full Directory <ArrowUpRight size={14} />
                                </button>
                            </div>
                            <div className="dws-card-body">
                                {scopedClients.length > 0 ? (
                                    scopedClients.slice(0, 5).map((client) => (
                                        <div key={client.id} className="dws-row">
                                            <div className="cm-client-cell" style={{ minWidth: 0 }}>
                                                <span className="cm-avatar">{getInitials(getClientDisplayName(client))}</span>
                                                <div className="dws-row-main">
                                                    <span className="dws-row-title">{getClientDisplayName(client)}</span>
                                                    <span className="dws-row-sub">
                                                        {client.industry || 'General'} · KES {getClientBalance(client).toLocaleString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                className="cm-icon-btn"
                                                title="View client profile"
                                                onClick={() => setProfileClient(client)}
                                            >
                                                <Eye size={15} />
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="dws-empty">No clients found for your account.</div>
                                )}
                            </div>
                        </section>
                    </div>
                </>
            )}

            {/* VIEW 2: CLIENT DIRECTORY */}
            {activeView === 'list' && (
                <>
                    <div className="cm-toolbar">
                        <div className="cm-search-box">
                            <Search size={15} color="#64748b" />
                            <input
                                type="text"
                                placeholder="Search by client name, email, or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="cm-toolbar-right">
                            <select className="cm-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                <option value="ALL">All Statuses</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>

                            <select className="cm-select" value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)}>
                                <option value="ALL">All Sectors</option>
                                {metrics.industries.map((ind) => (
                                    <option key={ind} value={ind}>{ind}</option>
                                ))}
                            </select>

                            <div className="cm-view-toggle" role="group" aria-label="Directory layout">
                                <button
                                    type="button"
                                    className={directoryMode === 'table' ? 'is-active' : ''}
                                    onClick={() => setDirectoryMode('table')}
                                    title="Table view"
                                >
                                    <List size={15} />
                                </button>
                                <button
                                    type="button"
                                    className={directoryMode === 'cards' ? 'is-active' : ''}
                                    onClick={() => setDirectoryMode('cards')}
                                    title="Card grid"
                                >
                                    <LayoutGrid size={15} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {filteredDirectory.length === 0 ? (
                        <div className="cm-table-wrap">
                            <div className="dws-empty">
                                <Building2 size={24} color="#94a3b8" />
                                <span>{loading ? 'Loading clients…' : 'No matching clients in your scope.'}</span>
                            </div>
                        </div>
                    ) : directoryMode === 'table' ? (
                        <div className="cm-table-wrap">
                            <div className="cm-table-scroll">
                                <table className="cm-table">
                                    <thead>
                                        <tr>
                                            <th>Client</th>
                                            <th>Contact</th>
                                            <th>Sector</th>
                                            <th>Balance</th>
                                            <th>Status</th>
                                            <th style={{ textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredDirectory.map((client) => {
                                            const isActive = client.is_active !== false && String(client.status || 'Active').toLowerCase() !== 'inactive'
                                            return (
                                                <tr key={client.id}>
                                                    <td>
                                                        <div className="cm-client-cell">
                                                            <span className="cm-avatar">
                                                                {client.logo ? (
                                                                    <img src={client.logo} alt={getClientDisplayName(client)} />
                                                                ) : (
                                                                    getInitials(getClientDisplayName(client))
                                                                )}
                                                            </span>
                                                            <div>
                                                                <span className="cm-client-name">{getClientDisplayName(client)}</span>
                                                                <span className="cm-client-meta">{client.manager_name || client.manager || 'Assigned'}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="cm-client-name" style={{ fontWeight: 500 }}>
                                                            {client.email || client.contact_person_email || '—'}
                                                        </span>
                                                        <span className="cm-client-meta">{client.phone || client.contact_person_phone || ''}</span>
                                                    </td>
                                                    <td>{client.industry || client.client_category || 'General'}</td>
                                                    <td style={{ fontWeight: 700, color: '#0f172a' }}>
                                                        KES {getClientBalance(client).toLocaleString()}
                                                    </td>
                                                    <td>
                                                        <span className={`dws-pill dws-pill--${isActive ? 'emerald' : 'slate'}`}>
                                                            {isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <div className="cm-row-actions">
                                                            <button
                                                                type="button"
                                                                className="cm-icon-btn"
                                                                title="View profile"
                                                                onClick={() => setProfileClient(client)}
                                                            >
                                                                <Eye size={15} />
                                                            </button>
                                                            {perms.canEdit && (
                                                                <button
                                                                    type="button"
                                                                    className="cm-icon-btn"
                                                                    title="Edit client"
                                                                    onClick={() => {
                                                                        setEditingClient(client)
                                                                        setAccountModalOpen(true)
                                                                    }}
                                                                >
                                                                    <Edit3 size={15} />
                                                                </button>
                                                            )}
                                                            {perms.canDelete && (
                                                                <button
                                                                    type="button"
                                                                    className="cm-icon-btn cm-icon-btn--danger"
                                                                    title="Delete client"
                                                                    onClick={() => handleDeleteClient(client)}
                                                                >
                                                                    <Trash2 size={15} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="cm-cards-grid">
                            {filteredDirectory.map((client) => (
                                <article key={client.id} className="cm-client-card">
                                    <div className="cm-client-cell">
                                        <span className="cm-avatar">{getInitials(getClientDisplayName(client))}</span>
                                        <div style={{ minWidth: 0 }}>
                                            <span className="cm-client-name">{getClientDisplayName(client)}</span>
                                            <span className="cm-client-meta">{client.industry || 'General'}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.8rem', color: '#475569' }}>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                                            <Mail size={13} /> {client.email || client.contact_person_email || 'No email'}
                                        </span>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                                            <Phone size={13} /> {client.phone || client.contact_person_phone || 'No phone'}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                                        <strong style={{ fontSize: '0.88rem', color: '#06272e' }}>
                                            KES {getClientBalance(client).toLocaleString()}
                                        </strong>
                                        <div className="cm-row-actions">
                                            <button type="button" className="cm-icon-btn" onClick={() => setProfileClient(client)}>
                                                <Eye size={14} />
                                            </button>
                                            {perms.canEdit && (
                                                <button
                                                    type="button"
                                                    className="cm-icon-btn"
                                                    onClick={() => {
                                                        setEditingClient(client)
                                                        setAccountModalOpen(true)
                                                    }}
                                                >
                                                    <Edit3 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* VIEW 3: NEW CLIENT FORM (Permission-Guarded) */}
            {activeView === 'registration' && (
                perms.canCreate ? (
                    <section className="dws-card">
                        <div className="dws-card-head">
                            <div>
                                <h3 className="dws-card-title">Register New Client</h3>
                                <p className="dws-card-sub">New clients are automatically linked to your account manager profile.</p>
                            </div>
                            <button
                                type="button"
                                className="cm-btn-primary"
                                onClick={() => {
                                    setEditingClient(null)
                                    setAccountModalOpen(true)
                                }}
                            >
                                <Plus size={15} /> Open Full Registration Modal
                            </button>
                        </div>
                        <div className="dws-card-body">
                            <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569' }}>
                                Click <strong>Open Full Registration Modal</strong> above (or <strong>+ New Client</strong> in the header) to onboard an individual or corporate client with entity, contact, billing, and location details.
                            </p>
                        </div>
                    </section>
                ) : (
                    <RestrictedView
                        title="Client Registration Restricted"
                        reason="Your role does not include the crm.add_customer permission required to register new clients."
                        onBack={() => setView('dashboard')}
                    />
                )
            )}

            {/* VIEW 4: COMMUNICATIONS (Scoped to Permitted Clients) */}
            {activeView === 'communications' && (
                <div className="dws-grid-2">
                    <section className="dws-card">
                        <div className="dws-card-head">
                            <div>
                                <h3 className="dws-card-title">Send Client Communication</h3>
                                <p className="dws-card-sub">Only clients in your permitted scope appear below</p>
                            </div>
                        </div>
                        <div className="dws-card-body">
                            {scopedClients.length === 0 ? (
                                <div className="dws-empty">No clients assigned to you yet.</div>
                            ) : (
                                <form onSubmit={handleSendCommunication} className="cm-form-grid">
                                    <div className="cm-field cm-form-full">
                                        <label>Select Client</label>
                                        <select value={activeScopedClientId} onChange={(e) => setSelectedClientId(e.target.value)}>
                                            {scopedClients.map((c) => (
                                                <option key={c.id} value={c.id}>{getClientDisplayName(c)}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="cm-field cm-form-full">
                                        <label>Quick Template</label>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                                            {MESSAGE_TEMPLATES.map((tpl) => (
                                                <button
                                                    key={tpl.id}
                                                    type="button"
                                                    className="dws-action-btn"
                                                    onClick={() => {
                                                        const filled = tpl.text
                                                            .replace('{client_name}', getClientDisplayName(activeScopedClient))
                                                            .replace('{outstanding_balance}', getClientBalance(activeScopedClient).toLocaleString())
                                                        setMsgBody(filled)
                                                    }}
                                                >
                                                    {tpl.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="cm-field cm-form-full">
                                        <label>Subject</label>
                                        <input
                                            type="text"
                                            value={msgSubject}
                                            onChange={(e) => setMsgSubject(e.target.value)}
                                            placeholder="Account update or follow-up"
                                        />
                                    </div>
                                    <div className="cm-field cm-form-full">
                                        <label>Message *</label>
                                        <textarea
                                            rows={4}
                                            required
                                            value={msgBody}
                                            onChange={(e) => setMsgBody(e.target.value)}
                                            placeholder="Write your message..."
                                        />
                                    </div>
                                    {perms.canSendCommunications && (
                                        <div className="cm-form-full">
                                            <button type="submit" className="cm-btn-primary" disabled={sendingMsg}>
                                                <Send size={15} /> {sendingMsg ? 'Sending…' : 'Send & Log Communication'}
                                            </button>
                                        </div>
                                    )}
                                </form>
                            )}
                        </div>
                    </section>

                    <section className="dws-card">
                        <div className="dws-card-head">
                            <div>
                                <h3 className="dws-card-title">Communication History</h3>
                                <p className="dws-card-sub">
                                    {activeScopedClient ? getClientDisplayName(activeScopedClient) : 'Select a client'}
                                </p>
                            </div>
                        </div>
                        <div className="dws-card-body">
                            {communications.length > 0 ? (
                                communications.slice(0, 6).map((c, idx) => (
                                    <div key={c.id || idx} className="dws-row">
                                        <div className="dws-row-main">
                                            <span className="dws-row-title">{c.subject || 'Client Note'}</span>
                                            <span className="dws-row-sub">{c.message || c.notes || ''}</span>
                                        </div>
                                        <MessageSquare size={15} color="#64748b" />
                                    </div>
                                ))
                            ) : (
                                <div className="dws-empty">No communications logged for this client yet.</div>
                            )}
                        </div>
                    </section>
                </div>
            )}

            {/* VIEW 5: DOCUMENTS (Scoped to Permitted Clients) */}
            {activeView === 'documents' && (
                <div className="dws-grid-2">
                    <section className="dws-card">
                        <div className="dws-card-head">
                            <div>
                                <h3 className="dws-card-title">Client Documents</h3>
                                <p className="dws-card-sub">Contracts, SLAs, and statements for your clients</p>
                            </div>
                        </div>
                        <div className="dws-card-body">
                            {scopedClients.length > 0 && (
                                <div className="cm-field" style={{ marginBottom: '0.5rem' }}>
                                    <label>Client Account</label>
                                    <select value={activeScopedClientId} onChange={(e) => setSelectedClientId(e.target.value)}>
                                        {scopedClients.map((c) => (
                                            <option key={c.id} value={c.id}>{getClientDisplayName(c)}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            {documents.length > 0 ? (
                                documents.map((doc, idx) => (
                                    <div key={doc.id || idx} className="dws-row">
                                        <div className="dws-row-main">
                                            <span className="dws-row-title">{doc.title || doc.name || 'Document'}</span>
                                            <span className="dws-row-sub">{doc.uploaded_at || 'Stored securely'}</span>
                                        </div>
                                        {doc.file && (
                                            <a href={doc.file} target="_blank" rel="noopener noreferrer" className="cm-icon-btn">
                                                <Download size={14} />
                                            </a>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="dws-empty">
                                    <FileText size={22} color="#94a3b8" />
                                    <span>No documents uploaded for this client yet.</span>
                                </div>
                            )}
                        </div>
                    </section>

                    {perms.canUploadDocuments && (
                        <section className="dws-card">
                            <div className="dws-card-head">
                                <div>
                                    <h3 className="dws-card-title">Upload Document</h3>
                                    <p className="dws-card-sub">Attach proposals, contracts, or KYC files</p>
                                </div>
                            </div>
                            <div className="dws-card-body">
                                <form onSubmit={handleUploadDocument} className="cm-form-grid">
                                    <div className="cm-field cm-form-full">
                                        <label>Document Title</label>
                                        <input
                                            type="text"
                                            value={docTitle}
                                            onChange={(e) => setDocTitle(e.target.value)}
                                            placeholder="e.g., Signed SLA 2026"
                                        />
                                    </div>
                                    <div className="cm-field cm-form-full">
                                        <label>File *</label>
                                        <input
                                            type="file"
                                            required
                                            onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                                        />
                                    </div>
                                    <div className="cm-form-full">
                                        <button type="submit" className="cm-btn-primary" disabled={uploadingDoc || !activeScopedClientId}>
                                            <Upload size={15} /> {uploadingDoc ? 'Uploading…' : 'Upload Document'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </section>
                    )}
                </div>
            )}

            {/* VIEW 6: CLIENT REPORTS (Strictly Permission-Guarded) */}
            {activeView === 'reports' && (
                perms.canViewReports ? (
                    <section className="dws-card">
                        <div className="dws-card-head">
                            <div>
                                <h3 className="dws-card-title">Client Financial &amp; Portfolio Report</h3>
                                <p className="dws-card-sub">KES outstanding balances across your authorized client list</p>
                            </div>
                            <button type="button" className="cm-btn-primary" onClick={handleExportCsv}>
                                <Download size={15} /> Export CSV
                            </button>
                        </div>
                        <div className="dws-card-body">
                            <div className="cm-table-scroll">
                                <table className="cm-table">
                                    <thead>
                                        <tr>
                                            <th>Client</th>
                                            <th>Sector</th>
                                            <th>Account Manager</th>
                                            <th style={{ textAlign: 'right' }}>Balance (KES)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {scopedClients.map((c) => (
                                            <tr key={c.id}>
                                                <td style={{ fontWeight: 700, color: '#0f172a' }}>{getClientDisplayName(c)}</td>
                                                <td>{c.industry || c.client_category || 'General'}</td>
                                                <td>{c.manager_name || c.manager || 'Assigned'}</td>
                                                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                                                    KES {getClientBalance(c).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                ) : (
                    <RestrictedView
                        title="Client Reports Restricted"
                        reason="Client financial reports require Admin, Finance, or crm.view_client_reports clearance."
                        onBack={() => setView('dashboard')}
                    />
                )
            )}

            {/* Existing Modals — Preserved & Permission-Wired */}
            <ClientAccountModal
                isOpen={accountModalOpen}
                onClose={() => {
                    setAccountModalOpen(false)
                    setEditingClient(null)
                }}
                onSave={handleSaveClient}
                isEdit={Boolean(editingClient)}
                client={editingClient}
                countries={countries}
                regions={regions}
                cities={cities}
            />

            <ClientProfileModal
                isOpen={Boolean(profileClient)}
                onClose={() => setProfileClient(null)}
                client={profileClient}
                onEdit={
                    perms.canEdit
                        ? (c) => {
                              setProfileClient(null)
                              setEditingClient(c)
                              setAccountModalOpen(true)
                          }
                        : undefined
                }
                onDelete={perms.canDelete ? handleDeleteClient : undefined}
                showToast={showToast}
                onOpenEmailConfig={perms.canConfigureEmail ? () => setEmailConfigOpen(true) : undefined}
            />

            {perms.canConfigureEmail && (
                <EmailGatewayConfigModal
                    isOpen={emailConfigOpen}
                    onClose={() => setEmailConfigOpen(false)}
                    showToast={showToast}
                />
            )}
        </div>
    )
}

export default ClientManagement
