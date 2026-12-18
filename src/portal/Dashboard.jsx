import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, DollarSign, ShieldCheck, TrendingUp, Users } from 'lucide-react'
import { apiClient } from '../services/apiClient'
import { useCompany } from '../services/CompanyContext'
import { canAccessModule, isAdminUser } from './navigationConfig'
import {
    getAllowedWorkspaces,
    getDefaultWorkspaceId,
    isOwnedByUser,
} from './dashboard/workspaceConfig'
import MyWorkspaceView from './dashboard/MyWorkspaceView'
import ExecutiveWorkspaceView from './dashboard/ExecutiveWorkspaceView'
import DepartmentWorkspaceView from './dashboard/DepartmentWorkspaceView'
import ClockInWidget from './dashboard/ClockInWidget'
import './dashboard/dashboardWorkspaces.css'

const DEFAULT_REVENUE_SERIES = [
    { label: 'Wk 1', total: 0 },
    { label: 'Wk 2', total: 0 },
    { label: 'Wk 3', total: 0 },
    { label: 'Wk 4', total: 0 },
]

const Dashboard = () => {
    const navigate = useNavigate()
    const { company } = useCompany()

    const [user] = useState(
        () => apiClient.auth.getCurrentUser() || { name: 'Team Member', role: 'Staff', is_staff: true }
    )

    const allowedWorkspaces = useMemo(() => getAllowedWorkspaces(user), [user])
    const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(() => getDefaultWorkspaceId(user))

    // Ensure active workspace is always permitted
    const activeWorkspace =
        allowedWorkspaces.find((w) => w.id === selectedWorkspaceId) || allowedWorkspaces[0]

    // Personal (strictly user-scoped) state
    const [myTasks, setMyTasks] = useState([])
    const [myLeads, setMyLeads] = useState([])
    const [myTickets, setMyTickets] = useState([])

    // Team / Executive (permission-gated) state
    const [allLeads, setAllLeads] = useState([])
    const [allTickets, setAllTickets] = useState([])
    const [projects, setProjects] = useState([])
    const [financialKpis, setFinancialKpis] = useState([])
    const [revenueData, setRevenueData] = useState(DEFAULT_REVENUE_SERIES)
    const [categorySales, setCategorySales] = useState([])
    const [recentSales, setRecentSales] = useState([])

    const hasExecutiveOrFinance = useMemo(
        () => allowedWorkspaces.some((w) => w.id === 'executive' || w.id === 'finance'),
        [allowedWorkspaces]
    )
    const canAccessSales = useMemo(
        () =>
            Boolean(user?.is_superuser || isAdminUser(user)) ||
            canAccessModule(
                { id: 'sales', roles: ['Admin', 'Sales'], permissions: ['pos.view_sale', 'crm.view_customer'] },
                user
            ),
        [user]
    )
    const canAccessSupport = useMemo(
        () =>
            Boolean(user?.is_superuser || isAdminUser(user)) ||
            canAccessModule(
                { id: 'support-tickets', roles: ['Admin', 'Support'], permissions: ['support.view_ticket'] },
                user
            ),
        [user]
    )

    // Scoped data loading — restricted endpoints are NEVER called for normal staff
    useEffect(() => {
        let cancelled = false

        const loadPersonalTasks = async () => {
            try {
                if (apiClient.planner?.tasks?.list) {
                    const data = await apiClient.planner.tasks.list({ view: 'my-tasks' })
                    if (!cancelled && Array.isArray(data)) {
                        setMyTasks(data)
                    }
                }
            } catch {
                // Keep empty honest state when offline
            }
        }

        const loadLeads = async () => {
            if (!canAccessSales && !hasExecutiveOrFinance) return
            try {
                if (apiClient.royalsoftwares?.leads?.list) {
                    const data = await apiClient.royalsoftwares.leads.list()
                    if (!cancelled && Array.isArray(data)) {
                        setAllLeads(data)
                        // Strictly filter to leads created/owned/assigned to this user for My Workspace
                        setMyLeads(data.filter((item) => isOwnedByUser(item, user)))
                    }
                }
            } catch {
                // Keep empty honest state
            }
        }

        const loadTickets = async () => {
            if (!canAccessSupport && !hasExecutiveOrFinance) return
            try {
                const data = await apiClient.get('/api/v1/support/tickets/')
                const list = Array.isArray(data) ? data : data?.results || []
                if (!cancelled && Array.isArray(list)) {
                    setAllTickets(list)
                    setMyTickets(list.filter((item) => isOwnedByUser(item, user)))
                }
            } catch {
                // Endpoint optional; keep empty honest state
            }
        }

        const loadExecutiveData = async () => {
            if (!hasExecutiveOrFinance) return
            try {
                const [statsData, projData] = await Promise.allSettled([
                    apiClient.dashboard.getStats(),
                    apiClient.planner?.projects?.list ? apiClient.planner.projects.list() : Promise.resolve([]),
                ])

                if (!cancelled && projData.status === 'fulfilled' && Array.isArray(projData.value)) {
                    setProjects(projData.value)
                }

                if (!cancelled && statsData.status === 'fulfilled' && statsData.value) {
                    const payload = statsData.value
                    const kpis = payload.kpis || {}
                    setFinancialKpis([
                        {
                            title: 'Monthly Revenue',
                            value: `KES ${Number(kpis.monthly_revenue || kpis.total_revenue || 0).toLocaleString()}`,
                            sub: 'Cleared & invoiced',
                            pill: `${kpis.revenue_growth >= 0 ? '+' : ''}${kpis.revenue_growth || 0}%`,
                            tone: (kpis.revenue_growth || 0) >= 0 ? 'emerald' : 'rose',
                            icon: DollarSign,
                            bg: '#dcfce7',
                            color: '#15803d',
                        },
                        {
                            title: 'Active Clients',
                            value: String(kpis.active_clients ?? kpis.total_clients ?? 0),
                            sub: 'Enterprise accounts',
                            pill: 'CRM Live',
                            tone: 'sky',
                            icon: Users,
                            bg: '#e0f2fe',
                            color: '#0369a1',
                        },
                        {
                            title: 'Active Projects',
                            value: String(kpis.active_projects ?? (projData.status === 'fulfilled' ? projData.value.length : 0)),
                            sub: 'Client deployments',
                            pill: 'Delivery',
                            tone: 'amber',
                            icon: Briefcase,
                            bg: '#fef3c7',
                            color: '#b45309',
                        },
                        {
                            title: 'Avg. Deal Size',
                            value: `KES ${Number(kpis.avg_sale_value || 0).toLocaleString()}`,
                            sub: 'Commercial average',
                            pill: '30-Day',
                            tone: 'slate',
                            icon: TrendingUp,
                            bg: '#f1f5f9',
                            color: '#475569',
                        },
                    ])

                    if (Array.isArray(payload.revenue_trend) && payload.revenue_trend.length > 0) {
                        setRevenueData(payload.revenue_trend)
                    }
                    if (Array.isArray(payload.category_sales)) {
                        setCategorySales(payload.category_sales)
                    }
                    if (Array.isArray(payload.recent_sales)) {
                        setRecentSales(payload.recent_sales)
                    }
                }
            } catch {
                // Keep safe defaults
            }
        }

        loadPersonalTasks()
        loadLeads()
        loadTickets()
        loadExecutiveData()

        return () => {
            cancelled = true
        }
    }, [user, hasExecutiveOrFinance, canAccessSales, canAccessSupport])

    const handleToggleTask = useCallback(async (taskId) => {
        setMyTasks((prev) =>
            prev.map((t) =>
                t.id === taskId
                    ? { ...t, completed: !t.completed, status: t.completed ? 'IN_PROGRESS' : 'COMPLETED' }
                    : t
            )
        )
        try {
            if (apiClient.planner?.tasks?.toggleStatus) {
                await apiClient.planner.tasks.toggleStatus(taskId)
            }
        } catch {
            // Keep optimistic toggle
        }
    }, [])

    const todayLabel = new Date().toLocaleDateString('en-KE', {
        weekday: 'long',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    })

    const displayName = user?.first_name || user?.full_name || user?.username || user?.name || 'Team Member'
    const roleLabel =
        user?.is_superuser || isAdminUser(user)
            ? 'Executive Administrator'
            : (Array.isArray(user?.roles) && user.roles[0]) || user?.role || 'Staff Member'

    return (
        <div className="dws-root">
            {/* Permission-Aware Header Banner */}
            <header className="dws-banner">
                <div className="dws-banner-top">
                    <div>
                        <div className="dws-title-row">
                            <h1 className="dws-title">Welcome back, {displayName}</h1>
                            <span className="dws-role-pill">
                                <ShieldCheck size={13} aria-hidden="true" />
                                {roleLabel}
                            </span>
                            <span className="dws-scope-pill">
                                <span className="dws-scope-dot" aria-hidden="true" />
                                {activeWorkspace.scopeLabel}
                            </span>
                        </div>
                        <p className="dws-date">
                            {todayLabel} · {company?.name || 'Royal Software Solutions'}
                        </p>
                    </div>
                </div>

                {/* Workspace Switcher Tabs — ONLY shown when user holds clearance for 2+ workspaces */}
                {allowedWorkspaces.length > 1 && (
                    <div className="dws-tabs" role="tablist" aria-label="Dashboard workspaces">
                        {allowedWorkspaces.map((ws) => {
                            const WsIcon = ws.icon
                            const isActive = ws.id === activeWorkspace.id
                            return (
                                <button
                                    key={ws.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    className={`dws-tab ${isActive ? 'is-active' : ''}`}
                                    onClick={() => setSelectedWorkspaceId(ws.id)}
                                >
                                    <WsIcon size={15} aria-hidden="true" />
                                    <span>{ws.label}</span>
                                </button>
                            )
                        })}
                    </div>
                )}
            </header>

            {/* Daily Clock-In & Personal Monthly Attendance % Widget */}
            <ClockInWidget user={user} navigate={navigate} />

            {/* Active Workspace View */}
            {activeWorkspace.id === 'my-workspace' && (
                <MyWorkspaceView
                    tasks={myTasks}
                    tickets={myTickets}
                    leads={myLeads}
                    onToggleTask={handleToggleTask}
                    navigate={navigate}
                    canAccessSales={canAccessSales}
                    canAccessSupport={canAccessSupport}
                />
            )}

            {(activeWorkspace.id === 'executive' || activeWorkspace.id === 'finance') && (
                <ExecutiveWorkspaceView
                    mode={activeWorkspace.id}
                    financialKpis={financialKpis}
                    revenueData={revenueData}
                    categorySales={categorySales}
                    recentSales={recentSales}
                    projects={projects}
                    navigate={navigate}
                />
            )}

            {(activeWorkspace.id === 'sales' || activeWorkspace.id === 'support') && (
                <DepartmentWorkspaceView
                    mode={activeWorkspace.id}
                    allLeads={allLeads}
                    allTickets={allTickets}
                    navigate={navigate}
                />
            )}
        </div>
    )
}

export default Dashboard
