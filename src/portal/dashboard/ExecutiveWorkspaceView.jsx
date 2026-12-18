import { ArrowUpRight, Briefcase, DollarSign, TrendingUp, Users } from 'lucide-react'
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
    XAxis,
    YAxis,
} from 'recharts'

const ExecutiveWorkspaceView = ({
    mode = 'executive', // 'executive' | 'finance'
    financialKpis = [],
    revenueData = [],
    categorySales = [],
    recentSales = [],
    projects = [],
    navigate,
}) => {
    const cards =
        financialKpis.length > 0
            ? financialKpis
            : [
                  { title: 'Monthly Revenue', value: 'KES 0', sub: 'Live accounting feed', pill: 'Synced', tone: 'emerald', icon: DollarSign, bg: '#dcfce7', color: '#15803d' },
                  { title: 'Active Clients', value: '—', sub: 'Enterprise accounts', pill: 'CRM', tone: 'sky', icon: Users, bg: '#e0f2fe', color: '#0369a1' },
                  { title: 'Active Projects', value: String(projects.length), sub: 'Delivery pipeline', pill: 'Live', tone: 'amber', icon: Briefcase, bg: '#fef3c7', color: '#b45309' },
                  { title: '30-Day Growth', value: '0%', sub: 'Period comparison', pill: 'Telemetry', tone: 'slate', icon: TrendingUp, bg: '#f1f5f9', color: '#475569' },
              ]

    return (
        <>
            {/* KPI Row */}
            <div className="dws-kpi-grid">
                {cards.map((card) => {
                    const Icon = card.icon || DollarSign
                    return (
                        <div key={card.title} className="dws-kpi-card">
                            <div className="dws-kpi-top">
                                <span className="dws-kpi-label">{card.title}</span>
                                <span className="dws-kpi-icon" style={{ background: card.bg, color: card.color }}>
                                    <Icon size={18} />
                                </span>
                            </div>
                            <h2 className="dws-kpi-value">{card.value}</h2>
                            <div className="dws-kpi-sub">
                                <span>{card.sub}</span>
                                {card.pill && (
                                    <span className={`dws-pill dws-pill--${card.tone || 'emerald'}`}>{card.pill}</span>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Revenue Trend + Category Revenue */}
            <div className="dws-grid-2">
                <section className="dws-card">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">Revenue Trend</h3>
                            <p className="dws-card-sub">
                                {mode === 'finance' ? 'Live accounting & settlement inflows' : 'Company-wide commercial performance'}
                            </p>
                        </div>
                        <button
                            type="button"
                            className="dws-card-link"
                            onClick={() => navigate('/portal/admin/finance?view=reports')}
                        >
                            Financial Reports <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="dws-card-body">
                        <div style={{ width: '100%', height: 240 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="dwsRevGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0f766e" stopOpacity={0.28} />
                                            <stop offset="95%" stopColor="#0f766e" stopOpacity={0.0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                                    />
                                    <RechartsTooltip
                                        formatter={(val) => [`KES ${Number(val).toLocaleString()}`, 'Revenue']}
                                        contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                                    />
                                    <Area type="monotone" dataKey="total" stroke="#0f766e" strokeWidth={2.5} fill="url(#dwsRevGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </section>

                <section className="dws-card">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">Category Revenue</h3>
                            <p className="dws-card-sub">Contribution across product lines</p>
                        </div>
                    </div>
                    <div className="dws-card-body">
                        {categorySales.length > 0 ? (
                            <div style={{ width: '100%', height: 240 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={categorySales} layout="vertical" margin={{ top: 5, right: 16, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                        <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} />
                                        <RechartsTooltip
                                            formatter={(val) => [`KES ${Number(val).toLocaleString()}`, 'Revenue']}
                                            contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                                        />
                                        <Bar dataKey="value" fill="#e6511e" radius={[0, 6, 6, 0]} barSize={16} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="dws-empty">No category transactions recorded in this period.</div>
                        )}
                    </div>
                </section>
            </div>

            {/* Recent Transactions + Active Projects */}
            <div className="dws-grid-equal">
                <section className="dws-card">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">Recent Transactions</h3>
                            <p className="dws-card-sub">Live commercial records</p>
                        </div>
                        <button
                            type="button"
                            className="dws-card-link"
                            onClick={() => navigate('/portal/admin/sales?view=sales_registry')}
                        >
                            View Registry <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="dws-card-body">
                        {recentSales.length > 0 ? (
                            recentSales.slice(0, 5).map((sale, idx) => (
                                <div key={sale.id || idx} className="dws-row">
                                    <div className="dws-row-main">
                                        <span className="dws-row-title">#{sale.sale_number || `TX-${idx + 1}`}</span>
                                        <span className="dws-row-sub">
                                            {sale.payment_method || 'Direct'} ·{' '}
                                            {sale.sale_date ? new Date(sale.sale_date).toLocaleDateString() : 'Today'}
                                        </span>
                                    </div>
                                    <span className="dws-pill dws-pill--emerald">
                                        KES {Number(sale.total || 0).toLocaleString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="dws-empty">No recent transactions recorded yet.</div>
                        )}
                    </div>
                </section>

                <section className="dws-card">
                    <div className="dws-card-head">
                        <div>
                            <h3 className="dws-card-title">Active Projects</h3>
                            <p className="dws-card-sub">Client deployments &amp; internal delivery</p>
                        </div>
                        <button
                            type="button"
                            className="dws-card-link"
                            onClick={() => navigate('/portal/admin/projects')}
                        >
                            All Projects <ArrowUpRight size={14} />
                        </button>
                    </div>
                    <div className="dws-card-body">
                        {projects.length > 0 ? (
                            projects.slice(0, 5).map((proj, idx) => (
                                <div key={proj.id || idx} className="dws-row">
                                    <div className="dws-row-main">
                                        <span className="dws-row-title">{proj.name || proj.title}</span>
                                        <span className="dws-row-sub">
                                            {proj.client || 'Internal'} · {proj.status || 'Active'}
                                        </span>
                                    </div>
                                    <span className="dws-pill dws-pill--sky">
                                        {proj.progress !== undefined ? `${proj.progress}%` : 'Live'}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="dws-empty">No active projects found.</div>
                        )}
                    </div>
                </section>
            </div>
        </>
    )
}

export default ExecutiveWorkspaceView
