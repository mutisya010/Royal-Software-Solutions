import { ArrowUpRight, CheckCircle2, Headset, Target, Ticket, TrendingUp } from 'lucide-react'

const DepartmentWorkspaceView = ({
    mode = 'sales', // 'sales' | 'support'
    allLeads = [],
    allTickets = [],
    navigate,
}) => {
    if (mode === 'support') {
        const openCount = allTickets.filter(
            (t) => !['resolved', 'closed', 'completed'].includes(String(t.status || '').toLowerCase())
        ).length
        const resolvedCount = allTickets.length - openCount
        const urgentCount = allTickets.filter((t) =>
            ['urgent', 'high'].includes(String(t.priority || '').toLowerCase())
        ).length

        return (
            <>
                <div className="dws-kpi-grid">
                    <div className="dws-kpi-card">
                        <div className="dws-kpi-top">
                            <span className="dws-kpi-label">Team Open Tickets</span>
                            <span className="dws-kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
                                <Headset size={18} />
                            </span>
                        </div>
                        <h2 className="dws-kpi-value">{openCount}</h2>
                        <div className="dws-kpi-sub"><span>Across all agents</span></div>
                    </div>

                    <div className="dws-kpi-card">
                        <div className="dws-kpi-top">
                            <span className="dws-kpi-label">Urgent / Escalated</span>
                            <span className="dws-kpi-icon" style={{ background: '#fee2e2', color: '#991b1b' }}>
                                <Ticket size={18} />
                            </span>
                        </div>
                        <h2 className="dws-kpi-value">{urgentCount}</h2>
                        <div className="dws-kpi-sub"><span>Needs priority SLA</span></div>
                    </div>

                    <div className="dws-kpi-card">
                        <div className="dws-kpi-top">
                            <span className="dws-kpi-label">Resolved Tickets</span>
                            <span className="dws-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
                                <CheckCircle2 size={18} />
                            </span>
                        </div>
                        <h2 className="dws-kpi-value">{resolvedCount}</h2>
                        <div className="dws-kpi-sub"><span>Closed in queue</span></div>
                    </div>

                    <div className="dws-kpi-card">
                        <div className="dws-kpi-top">
                            <span className="dws-kpi-label">Total Logged</span>
                            <span className="dws-kpi-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                                <TrendingUp size={18} />
                            </span>
                        </div>
                        <h2 className="dws-kpi-value">{allTickets.length}</h2>
                        <div className="dws-kpi-sub"><span>Support telemetry</span></div>
                    </div>
                </div>

                <section className="dws-card">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">Team Support Queue</h3>
                            <p className="dws-card-sub">All active client support tickets</p>
                        </div>
                        <button
                            type="button"
                            className="dws-card-link"
                            onClick={() => navigate('/portal/admin/support-tickets')}
                        >
                            Manage Tickets <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="dws-card-body">
                        {allTickets.length > 0 ? (
                            allTickets.slice(0, 8).map((t) => (
                                <div key={t.id} className="dws-row">
                                    <div className="dws-row-main">
                                        <span className="dws-row-title">{t.subject || t.title || `Ticket #${t.id}`}</span>
                                        <span className="dws-row-sub">
                                            {t.client_name || 'Client'} · Assigned: {t.assigned_to_name || 'Unassigned'}
                                        </span>
                                    </div>
                                    <span className="dws-pill dws-pill--amber">{t.status || 'Open'}</span>
                                </div>
                            ))
                        ) : (
                            <div className="dws-empty">No active tickets in the team queue.</div>
                        )}
                    </div>
                </section>
            </>
        )
    }

    // Sales & Pipeline Lead Workspace
    const totalPipeline = allLeads.reduce(
        (sum, l) => sum + Number(l.estimated_value || l.value || l.amount || 0),
        0
    )
    const qualifiedLeads = allLeads.filter((l) =>
        ['qualified', 'proposal', 'negotiation', 'won', 'converted'].includes(
            String(l.status || l.stage || '').toLowerCase()
        )
    ).length

    return (
        <>
            <div className="dws-kpi-grid">
                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">Team Total Leads</span>
                        <span className="dws-kpi-icon" style={{ background: '#fff7ed', color: '#e6511e' }}>
                            <Target size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">{allLeads.length}</h2>
                    <div className="dws-kpi-sub"><span>All sales reps</span></div>
                </div>

                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">Qualified / Active</span>
                        <span className="dws-kpi-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
                            <CheckCircle2 size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">{qualifiedLeads}</h2>
                    <div className="dws-kpi-sub"><span>Moving to close</span></div>
                </div>

                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">Pipeline Value</span>
                        <span className="dws-kpi-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                            <TrendingUp size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">KES {totalPipeline.toLocaleString()}</h2>
                    <div className="dws-kpi-sub"><span>Estimated total</span></div>
                </div>

                <div className="dws-kpi-card">
                    <div className="dws-kpi-top">
                        <span className="dws-kpi-label">Qualification Rate</span>
                        <span className="dws-kpi-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
                            <Target size={18} />
                        </span>
                    </div>
                    <h2 className="dws-kpi-value">
                        {allLeads.length > 0 ? `${Math.round((qualifiedLeads / allLeads.length) * 100)}%` : '0%'}
                    </h2>
                    <div className="dws-kpi-sub"><span>Team conversion</span></div>
                </div>
            </div>

            <section className="dws-card">
                <div className="dws-card-head">
                    <div>
                        <h3 className="dws-card-title">Team Leads Directory</h3>
                        <p className="dws-card-sub">Commercial pipeline across your sales team</p>
                    </div>
                    <button
                        type="button"
                        className="dws-card-link"
                        onClick={() => navigate('/portal/admin/sales?view=leads')}
                    >
                        Open Sales CRM <ArrowUpRight size={14} />
                    </button>
                </div>
                <div className="dws-card-body">
                    {allLeads.length > 0 ? (
                        allLeads.slice(0, 8).map((lead) => (
                            <div key={lead.id} className="dws-row">
                                <div className="dws-row-main">
                                    <span className="dws-row-title">
                                        {lead.company_name || lead.organization || lead.name || 'Lead'}
                                    </span>
                                    <span className="dws-row-sub">
                                        Owner: {lead.owner_name || lead.assigned_to_name || lead.created_by_name || 'Team'}
                                    </span>
                                </div>
                                <span className="dws-pill dws-pill--sky">{lead.status || lead.stage || 'New'}</span>
                            </div>
                        ))
                    ) : (
                        <div className="dws-empty">No team leads recorded yet.</div>
                    )}
                </div>
            </section>
        </>
    )
}

export default DepartmentWorkspaceView
