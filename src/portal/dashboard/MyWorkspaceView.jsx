import {
    ArrowUpRight,
    Award,
    CheckSquare,
    Headset,
    ListTodo,
    Plus,
    Square,
    Target,
    Ticket,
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
import { computePersonalPerformance } from './workspaceConfig'

const getStatusTone = (status) => {
    const s = String(status || '').toLowerCase()
    if (['won', 'converted', 'resolved', 'closed', 'completed'].includes(s)) return 'emerald'
    if (['urgent', 'high', 'overdue', 'escalated'].includes(s)) return 'rose'
    if (['pending', 'in_progress', 'in progress', 'proposal', 'contacted', 'qualified'].includes(s)) return 'amber'
    if (['new', 'open'].includes(s)) return 'sky'
    return 'slate'
}

const MyWorkspaceView = ({
    tasks = [],
    tickets = [],
    leads = [],
    onToggleTask,
    navigate,
    canAccessSales,
    canAccessSupport,
}) => {
    const perf = computePersonalPerformance({ tasks, tickets, leads })

    const urgentTickets = tickets.filter((t) =>
        ['urgent', 'high'].includes(String(t.priority || '').toLowerCase()) &&
        !['resolved', 'closed', 'completed'].includes(String(t.status || '').toLowerCase())
    ).length

    const leadPipelineValue = leads.reduce(
        (sum, l) => sum + Number(l.estimated_value || l.value || l.amount || 0),
        0
    )

    const performanceChartData = [
        { metric: 'Tasks', completed: perf.completedTasks, open: perf.openTasks },
        { metric: 'Tickets', completed: perf.resolvedTickets, open: perf.openTickets },
        { metric: 'Leads', completed: perf.activeLeads, open: Math.max(0, leads.length - perf.activeLeads) },
    ]

    return (
        <>
            {/* Row 1: 4 Personal KPI Cards */}
            <div className="dws-kpi-grid">
                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">My Open Tickets</span>
                        <span className="dws-kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
                            <Headset size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">{perf.openTickets}</h2>
                    <div className="dws-kpi-sub">
                        <span>{perf.resolvedTickets} resolved by you</span>
                        {urgentTickets > 0 && (
                            <span className="dws-pill dws-pill--rose">{urgentTickets} urgent</span>
                        )}
                    </div>
                </div>

                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">Leads by Me</span>
                        <span className="dws-kpi-icon" style={{ background: '#fff7ed', color: '#e6511e' }}>
                            <Target size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">{leads.length}</h2>
                    <div className="dws-kpi-sub">
                        <span>
                            {leadPipelineValue > 0
                                ? `KES ${leadPipelineValue.toLocaleString()}`
                                : `${perf.activeLeads} active in pipeline`}
                        </span>
                        <span className="dws-pill dws-pill--emerald">{perf.leadRate}% active</span>
                    </div>
                </div>

                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">My Tasks</span>
                        <span className="dws-kpi-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                            <ListTodo size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">{perf.openTasks}</h2>
                    <div className="dws-kpi-sub">
                        <span>{perf.completedTasks} completed</span>
                        <span className="dws-pill dws-pill--sky">{perf.taskRate}% done</span>
                    </div>
                </div>

                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">My Performance</span>
                        <span className="dws-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
                            <Award size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">{perf.overallScore}%</h2>
                    <div className="dws-kpi-sub">
                        <span>Tasks · Tickets · Leads</span>
                        <span className="dws-pill dws-pill--emerald">
                            {perf.overallScore >= 75 ? 'On Track' : perf.overallScore >= 40 ? 'Steady' : 'Getting Started'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Row 2: Personal Performance Chart + Leads by Me */}
            <div className="dws-grid-2">
                <section className="dws-card" aria-label="My performance breakdown">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">My Performance Breakdown</h3>
                            <p className="dws-card-sub">Completed vs. open items scoped strictly to your account</p>
                        </div>
                    </div>
                    <div className="dws-card-body">
                        <div style={{ width: '100%', height: 220 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={performanceChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="metric" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#475569' }} />
                                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                    <RechartsTooltip
                                        contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                                    />
                                    <Bar dataKey="completed" name="Completed / Active" fill="#0f766e" radius={[6, 6, 0, 0]} barSize={28} />
                                    <Bar dataKey="open" name="Open / Pending" fill="#e6511e" radius={[6, 6, 0, 0]} barSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="dws-perf-bars">
                            <div className="dws-perf-mini">
                                <span>Task Completion</span>
                                <strong>{perf.taskRate}%</strong>
                            </div>
                            <div className="dws-perf-mini">
                                <span>Ticket Resolution</span>
                                <strong>{perf.ticketRate}%</strong>
                            </div>
                            <div className="dws-perf-mini">
                                <span>Lead Follow-up</span>
                                <strong>{perf.leadRate}%</strong>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="dws-card" aria-label="Leads owned by me">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">Leads by Me</h3>
                            <p className="dws-card-sub">Opportunities created or assigned to you</p>
                        </div>
                        {canAccessSales && (
                            <button
                                type="button"
                                className="dws-card-link"
                                onClick={() => navigate('/portal/admin/sales?view=leads')}
                            >
                                All Leads <ArrowUpRight size={14} />
                            </button>
                        )}
                    </div>
                    <div className="dws-card-body">
                        {leads.length > 0 ? (
                            leads.slice(0, 5).map((lead) => {
                                const stage = lead.status || lead.stage || 'New'
                                return (
                                    <div key={lead.id} className="dws-row">
                                        <div className="dws-row-main">
                                            <span className="dws-row-title">
                                                {lead.company_name || lead.organization || lead.name || lead.contact_name || 'Lead Record'}
                                            </span>
                                            <span className="dws-row-sub">
                                                {lead.contact_name || lead.email || 'Direct Lead'}
                                                {lead.estimated_value ? ` · KES ${Number(lead.estimated_value).toLocaleString()}` : ''}
                                            </span>
                                        </div>
                                        <span className={`dws-pill dws-pill--${getStatusTone(stage)}`}>{stage}</span>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="dws-empty">
                                <Target size={22} color="#94a3b8" />
                                <span>No leads recorded by you yet.</span>
                                {canAccessSales && (
                                    <button
                                        type="button"
                                        className="dws-action-btn"
                                        onClick={() => navigate('/portal/admin/sales?view=leads')}
                                    >
                                        <Plus size={14} /> Log a Lead
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Row 3: My Assigned Tickets + My Tasks & Personal Shortcuts */}
            <div className="dws-grid-equal">
                <section className="dws-card" aria-label="Tickets assigned to me">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">My Assigned Tickets</h3>
                            <p className="dws-card-sub">Support requests currently in your queue</p>
                        </div>
                        {canAccessSupport && (
                            <button
                                type="button"
                                className="dws-card-link"
                                onClick={() => navigate('/portal/admin/support-tickets')}
                            >
                                Open Queue <ArrowUpRight size={14} />
                            </button>
                        )}
                    </div>
                    <div className="dws-card-body">
                        {tickets.length > 0 ? (
                            tickets.slice(0, 5).map((ticket) => {
                                const priority = ticket.priority || 'Normal'
                                const status = ticket.status || 'Open'
                                return (
                                    <div key={ticket.id} className="dws-row">
                                        <div className="dws-row-main">
                                            <span className="dws-row-title">
                                                {ticket.subject || ticket.title || `Ticket #${ticket.id}`}
                                            </span>
                                            <span className="dws-row-sub">
                                                {ticket.client_name || ticket.client || 'Client Support'} · Priority: {priority}
                                            </span>
                                        </div>
                                        <span className={`dws-pill dws-pill--${getStatusTone(status)}`}>{status}</span>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="dws-empty">
                                <Ticket size={22} color="#94a3b8" />
                                <span>No support tickets assigned to you right now.</span>
                            </div>
                        )}
                    </div>
                </section>

                <section className="dws-card" aria-label="My tasks and quick actions">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">My Tasks &amp; Quick Actions</h3>
                            <p className="dws-card-sub">Check off tasks directly or jump to your tools</p>
                        </div>
                        <button
                            type="button"
                            className="dws-card-link"
                            onClick={() => navigate('/portal/admin/planner?view=tasks')}
                        >
                            Planner <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="dws-card-body">
                        {tasks.length > 0 ? (
                            tasks.slice(0, 4).map((task) => {
                                const isDone = Boolean(
                                    task.completed || String(task.status || '').toUpperCase() === 'COMPLETED'
                                )
                                return (
                                    <div key={task.id} className="dws-row">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                                            <button
                                                type="button"
                                                className={`dws-task-btn ${isDone ? 'is-done' : ''}`}
                                                onClick={() => onToggleTask(task.id)}
                                                aria-label={isDone ? 'Mark task incomplete' : 'Mark task complete'}
                                            >
                                                {isDone ? <CheckSquare size={18} /> : <Square size={18} />}
                                            </button>
                                            <div className="dws-row-main">
                                                <span className={`dws-row-title ${isDone ? 'is-done' : ''}`}>
                                                    {task.title}
                                                </span>
                                                <span className="dws-row-sub">
                                                    {task.project_name || 'Personal'} · {task.due_date || 'No due date'}
                                                </span>
                                            </div>
                                        </div>
                                        <span className={`dws-pill dws-pill--${getStatusTone(task.priority)}`}>
                                            {task.priority || 'NORMAL'}
                                        </span>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="dws-empty">
                                <ListTodo size={22} color="#94a3b8" />
                                <span>You have no pending tasks assigned.</span>
                            </div>
                        )}

                        <div className="dws-actions-grid">
                            <button
                                type="button"
                                className="dws-action-btn"
                                onClick={() => navigate('/portal/admin/planner?view=my-day')}
                            >
                                <span>My Day Planner</span>
                                <ArrowUpRight size={14} />
                            </button>
                            {canAccessSales && (
                                <button
                                    type="button"
                                    className="dws-action-btn"
                                    onClick={() => navigate('/portal/admin/sales?view=leads')}
                                >
                                    <span>Log New Lead</span>
                                    <Plus size={14} />
                                </button>
                            )}
                            {canAccessSupport && (
                                <button
                                    type="button"
                                    className="dws-action-btn"
                                    onClick={() => navigate('/portal/admin/support-tickets')}
                                >
                                    <span>Support Queue</span>
                                    <ArrowUpRight size={14} />
                                </button>
                            )}
                            <button
                                type="button"
                                className="dws-action-btn"
                                onClick={() => navigate('/portal/admin/profile')}
                            >
                                <span>My Profile</span>
                                <ArrowUpRight size={14} />
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    )
}

export default MyWorkspaceView
