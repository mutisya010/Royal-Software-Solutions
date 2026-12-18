import { useMemo } from 'react';
import {
    TrendingUp,
    Users,
    Target,
    CheckCircle2,
    FileText,
    FileCheck,
    Clock,
    Plus,
    ArrowRight,
    ShieldCheck,
    Briefcase,
    Layers
} from 'lucide-react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    AreaChart,
    Area
} from 'recharts';
import { apiClient } from '../../services/apiClient';
import { canAccessNavItem } from '../navigationConfig';
import { formatKesFull, formatKesShort } from './salesPermissions';
import './salesRevamp.css';

const STAGE_ORDER = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON'];

const SalesOverviewDashboard = ({
    leads = [],
    deals = [],
    quotations = [],
    rfqs = [],
    activities = [],
    salesPerms,
    pipelineScope = 'team',
    onChangePipelineScope,
    onNavigateView
}) => {
    const currentUser = useMemo(() => apiClient.auth.getCurrentUser(), []);

    const canAccessCatalogue = useMemo(
        () =>
            canAccessNavItem(
                {
                    permissions: [
                        'royalsoftwares.view_productservice',
                        'royalsoftwares.add_productservice',
                        'pos.view_product',
                        'pos.add_product',
                        'royalsoftwares.can_manage_pricing'
                    ],
                    roles: ['Admin', 'Sales', 'Finance']
                },
                currentUser
            ),
        [currentUser]
    );

    const displayName =
        currentUser?.first_name ||
        (currentUser?.full_name ? currentUser.full_name.split(' ')[0] : null) ||
        currentUser?.username ||
        'Sales Team';

    const stats = useMemo(() => {
        const activeLeads = leads.filter((l) => String(l.status || '').toUpperCase() !== 'CONVERTED').length;

        const openDeals = deals.filter((d) => {
            const st = String(d.stage || d.status || '').toUpperCase();
            return st !== 'WON' && st !== 'LOST' && st !== 'CLOSED_WON' && st !== 'CLOSED_LOST';
        });
        const wonDeals = deals.filter((d) => {
            const st = String(d.stage || d.status || '').toUpperCase();
            return st === 'WON' || st === 'CLOSED_WON';
        });
        const lostDeals = deals.filter((d) => {
            const st = String(d.stage || d.status || '').toUpperCase();
            return st === 'LOST' || st === 'CLOSED_LOST';
        });

        const openPipelineKes = openDeals.reduce((sum, d) => sum + Number(d.value || d.amount || 0), 0);
        const closedWonKes = wonDeals.reduce((sum, d) => sum + Number(d.value || d.amount || 0), 0);
        const closedTotal = wonDeals.length + lostDeals.length;
        const winRate = closedTotal > 0 ? Math.round((wonDeals.length / closedTotal) * 100) : 0;
        const pendingQuotes = quotations.filter((q) => {
            const st = String(q.status || '').toUpperCase();
            return st === 'DRAFT' || st === 'SENT' || st === 'PENDING';
        }).length;
        const openRfqs = rfqs.filter((r) => String(r.status || '').toUpperCase() !== 'RESPONDED').length;

        // Funnel chart by stage
        const stageCounts = {};
        const stageValues = {};
        STAGE_ORDER.forEach((s) => {
            stageCounts[s] = 0;
            stageValues[s] = 0;
        });
        deals.forEach((d) => {
            const raw = String(d.stage || 'NEW').toUpperCase();
            const bucket = STAGE_ORDER.find((s) => raw.includes(s)) || 'NEW';
            stageCounts[bucket] += 1;
            stageValues[bucket] += Number(d.value || d.amount || 0);
        });
        const funnelData = STAGE_ORDER.map((s) => ({
            stage: s.charAt(0) + s.slice(1).toLowerCase(),
            count: stageCounts[s],
            value: stageValues[s]
        }));

        const hotDeals = [...openDeals]
            .sort((a, b) => Number(b.value || b.amount || 0) - Number(a.value || a.amount || 0))
            .slice(0, 5);

        const pendingActivities = activities
            .filter((a) => String(a.status || '').toUpperCase() !== 'COMPLETED')
            .slice(0, 5);

        return {
            activeLeads,
            openDealsCount: openDeals.length,
            openPipelineKes,
            wonCount: wonDeals.length,
            closedWonKes,
            winRate,
            pendingQuotes,
            openRfqs,
            funnelData,
            hotDeals,
            pendingActivities
        };
    }, [leads, deals, quotations, rfqs, activities]);

    return (
        <div className="sl-page">
            {/* Dark-Teal Commercial Command Header */}
            <div className="sl-header">
                <div className="sl-header-left">
                    <div className="sl-badges">
                        <span className="sl-pill sl-pill-orange">
                            <ShieldCheck size={12} />{' '}
                            {salesPerms?.canViewAllSales
                                ? (pipelineScope === 'team' ? 'Full Commercial Pipeline' : 'My Pipeline')
                                : 'My Pipeline Only'}
                        </span>
                        <span className="sl-pill sl-pill-emerald">
                            {stats.openDealsCount} Open Deals · KES
                        </span>
                    </div>
                    <h1 className="sl-title">Commercial &amp; Sales Command Center</h1>
                    <p className="sl-subtitle">
                        Welcome back, {displayName}. Track lead velocity, KES pipeline value, quotations, and daily follow-ups.
                    </p>
                </div>

                <div className="sl-header-actions">
                    {salesPerms?.canViewAllSales && onChangePipelineScope && (
                        <div className="sl-scope-switch" role="group" aria-label="Pipeline scope">
                            <button
                                type="button"
                                className={pipelineScope === 'team' ? 'active' : ''}
                                onClick={() => onChangePipelineScope('team')}
                            >
                                All Team
                            </button>
                            <button
                                type="button"
                                className={pipelineScope === 'mine' ? 'active' : ''}
                                onClick={() => onChangePipelineScope('mine')}
                            >
                                My Pipeline
                            </button>
                        </div>
                    )}
                    <button type="button" className="sl-btn sl-btn-ghost" onClick={() => onNavigateView('pipeline')}>
                        <Briefcase size={14} /> Pipeline Board
                    </button>
                    <button type="button" className="sl-btn sl-btn-primary" onClick={() => onNavigateView('leads')}>
                        <Plus size={14} /> Leads Directory
                    </button>
                </div>
            </div>

            {/* 5-Card Single-Row KPI Strip */}
            <div className="sl-kpi-grid">
                <div className="sl-kpi-card" onClick={() => onNavigateView('leads')}>
                    <div className="sl-kpi-top">
                        <span className="sl-kpi-label">Active Leads</span>
                        <div className="sl-kpi-icon"><Users size={16} /></div>
                    </div>
                    <div className="sl-kpi-value">{stats.activeLeads}</div>
                    <div className="sl-kpi-sub">{leads.length} total in funnel</div>
                </div>

                <div className="sl-kpi-card" onClick={() => onNavigateView('pipeline')}>
                    <div className="sl-kpi-top">
                        <span className="sl-kpi-label">Open Pipeline</span>
                        <div className="sl-kpi-icon orange"><TrendingUp size={16} /></div>
                    </div>
                    <div className="sl-kpi-value" title={formatKesFull(stats.openPipelineKes)}>
                        {formatKesShort(stats.openPipelineKes)}
                    </div>
                    <div className="sl-kpi-sub">{stats.openDealsCount} active deals</div>
                </div>

                <div className="sl-kpi-card" onClick={() => onNavigateView('deals')}>
                    <div className="sl-kpi-top">
                        <span className="sl-kpi-label">Win Rate</span>
                        <div className="sl-kpi-icon emerald"><Target size={16} /></div>
                    </div>
                    <div className="sl-kpi-value">{stats.winRate}%</div>
                    <div className="sl-kpi-sub">{stats.wonCount} deals won</div>
                </div>

                <div className="sl-kpi-card" onClick={() => onNavigateView('sales_registry')}>
                    <div className="sl-kpi-top">
                        <span className="sl-kpi-label">Closed Won</span>
                        <div className="sl-kpi-icon emerald"><CheckCircle2 size={16} /></div>
                    </div>
                    <div className="sl-kpi-value" title={formatKesFull(stats.closedWonKes)}>
                        {formatKesShort(stats.closedWonKes)}
                    </div>
                    <div className="sl-kpi-sub">Confirmed deal value</div>
                </div>

                <div className="sl-kpi-card" onClick={() => onNavigateView('quotations')}>
                    <div className="sl-kpi-top">
                        <span className="sl-kpi-label">Quotes &amp; RFQs</span>
                        <div className="sl-kpi-icon"><FileText size={16} /></div>
                    </div>
                    <div className="sl-kpi-value">{stats.pendingQuotes + stats.openRfqs}</div>
                    <div className="sl-kpi-sub">{stats.pendingQuotes} quotes · {stats.openRfqs} RFQs</div>
                </div>
            </div>

            {/* Quick Commercial Workflows */}
            <div className="sl-quick-strip">
                <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: '#64748b' }}>
                    Quick Workflows
                </span>
                <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => onNavigateView('leads')}>
                    Leads
                </button>
                <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => onNavigateView('deals')}>
                    Deals
                </button>
                <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => onNavigateView('quotations')}>
                    Quotations
                </button>
                <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => onNavigateView('rfqs')}>
                    <FileCheck size={13} /> RFQs
                </button>
                <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => onNavigateView('activities')}>
                    <Clock size={13} /> Follow-Ups
                </button>
                {canAccessCatalogue && (
                    <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '6px 11px', fontSize: 12 }} onClick={() => onNavigateView('catalogue')}>
                        <Layers size={13} /> Catalogue
                    </button>
                )}
            </div>

            {/* Charts Row */}
            <div className="sl-grid-charts">
                <div className="sl-card">
                    <div className="sl-card-head">
                        <h3 className="sl-card-title">Pipeline Value by Stage (KES)</h3>
                    </div>
                    <div style={{ height: 240 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.funnelData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip formatter={(v) => formatKesFull(v)} />
                                <Area type="monotone" dataKey="value" stroke="#06272e" strokeWidth={2.5} fill="rgba(6, 39, 46, 0.12)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="sl-card">
                    <div className="sl-card-head">
                        <h3 className="sl-card-title">Deal Count by Stage</h3>
                    </div>
                    <div style={{ height: 240 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.funnelData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#e6511e" radius={[6, 6, 0, 0]} barSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Actionable Bottom Row: Top Open Deals & Pending Follow-Ups */}
            <div className="sl-grid-2">
                <div className="sl-card">
                    <div className="sl-card-head">
                        <h3 className="sl-card-title">High-Value Active Deals</h3>
                        <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => onNavigateView('deals')}>
                            View All <ArrowRight size={12} />
                        </button>
                    </div>
                    {stats.hotDeals.length === 0 ? (
                        <div className="sl-empty">No open deals in this pipeline scope yet.</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                            {stats.hotDeals.map((deal) => (
                                <div key={deal.id} className="sl-row-item">
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>
                                            {deal.title || deal.name || `Deal #${deal.id}`}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                            {deal.client_name || 'Prospect'} · Stage: <strong>{deal.stage || 'Open'}</strong>
                                        </div>
                                    </div>
                                    <strong style={{ color: '#06272e', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                                        {formatKesFull(deal.value || deal.amount || 0)}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="sl-card">
                    <div className="sl-card-head">
                        <h3 className="sl-card-title">Pending Sales Follow-Ups</h3>
                        <button type="button" className="sl-btn sl-btn-outline" style={{ padding: '5px 10px', fontSize: 12 }} onClick={() => onNavigateView('activities')}>
                            View All <ArrowRight size={12} />
                        </button>
                    </div>
                    {stats.pendingActivities.length === 0 ? (
                        <div className="sl-empty">All sales follow-ups are up to date.</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                            {stats.pendingActivities.map((act) => (
                                <div key={act.id} className="sl-row-item">
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>
                                            {act.activity_type || 'Follow-Up'} — {act.client_name || act.lead_name || act.deal_name || 'Client'}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                            {act.notes || 'Scheduled client touchpoint'}
                                        </div>
                                    </div>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: '#e6511e', whiteSpace: 'nowrap' }}>
                                        {act.due_date || act.date || 'Today'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SalesOverviewDashboard;
