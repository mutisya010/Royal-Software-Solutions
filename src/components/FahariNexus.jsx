import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    ArrowRight,
    BarChart3,
    Building2,
    CheckCircle2,
    Factory,
    FileSpreadsheet,
    Globe,
    Hammer,
    MessageCircle,
    Phone,
    ShieldCheck,
    ShoppingCart,
    Sprout,
    Truck,
    Users2,
    Warehouse,
    XCircle,
} from 'lucide-react'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import SEO from './SEO'
import './academiaRevamp.css'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const HERO_CONSOLE_VIEWS = [
    {
        id: 'ops',
        label: 'Sales & LPOs',
        metricLabel: 'Monthly Sales Revenue',
        metricValue: 'KES 14,200,000',
        metricDelta: '+18.6% MoM',
        progressLabel: 'Order Fulfillment & Cash Collection',
        progressPct: 94.5,
        rows: [
            { title: 'Safari Bakers Ltd · LPO #208', sub: 'Raw Materials · Operations Approved', pill: 'Approved', tone: 'emerald' },
            { title: 'Rift Distributors · INV #1142', sub: 'KES 112,500 · Awaiting Finance Sign-off', pill: 'Pending', tone: 'amber' },
            { title: 'Mombasa Coastal Hardware', sub: 'eTIMS #KR-88412 · M-Pesa Paybill Settled', pill: 'Synced', tone: 'sky' },
        ],
        footer: 'KRA eTIMS Control Unit · 100% fiscal receipts transmitted',
    },
    {
        id: 'stock',
        label: 'Branch Stock',
        metricLabel: 'Active Stock Valuation',
        metricValue: 'KES 22,840,000',
        metricDelta: '3 Depots Live',
        progressLabel: 'Overall Warehouse Stock Health',
        progressPct: 89.4,
        rows: [
            { title: 'Nairobi Industrial Area HQ', sub: '1,420 SKUs · Auto-deducted on invoice', pill: 'Optimal', tone: 'emerald' },
            { title: 'Nakuru Wholesale Depot', sub: 'Reorder Trigger · 6 SKUs below threshold', pill: 'Low Stock', tone: 'amber' },
            { title: 'Eldoret Rift Distribution Hub', sub: 'Inter-branch transfer #TR-091 received', pill: 'Synced', tone: 'sky' },
        ],
        footer: '3-Branch Live Stock Sync · Zero shrinkage variance',
    },
    {
        id: 'payroll',
        label: 'eTIMS & Payroll',
        metricLabel: 'Monthly Statutory Payroll',
        metricValue: 'KES 1,840,000',
        metricDelta: '42 Staff',
        progressLabel: 'PAYE, NHIF, NSSF & VAT Compliance',
        progressPct: 100,
        rows: [
            { title: 'KRA eTIMS Batch #418', sub: '48 Wholesale Invoices · QR Verified', pill: 'Transmitted', tone: 'sky' },
            { title: 'PAYE, NHIF & NSSF Schedules', sub: 'iTax & Bank Export Files Ready', pill: 'Verified', tone: 'emerald' },
            { title: 'Monthly VAT Input / Output', sub: 'Matched against supplier eTIMS CU', pill: 'Reconciled', tone: 'emerald' },
        ],
        footer: 'KRA iTax & Statutory Pack · Auditor-ready trial balance',
    },
]

const TRANSFORMATIONS = [
    {
        beforeTitle: 'Blind Inventory & Costly Stockouts',
        beforeDesc: 'Stock counts live in spreadsheets updated once a week — leading to overselling, pilferage, and missed wholesale orders.',
        afterTitle: 'Real-Time Multi-Branch Stock Control',
        afterDesc: 'Every invoice auto-deducts warehouse stock live across branches, with instant reorder alerts and verified transfer logs.',
    },
    {
        beforeTitle: 'Procurement Approvals Buried in WhatsApp',
        beforeDesc: 'Supplier LPOs approved informally over chat with no budget checks, duplicate invoices, and zero audit trail.',
        afterTitle: 'Tiered LPO & Supplier Governance',
        afterDesc: 'Raise digital LPOs, enforce spend limits, match Goods Received Notes (GRNs), and approve supplier payouts from any device.',
    },
    {
        beforeTitle: 'eTIMS & Manual M-Pesa Friction',
        beforeDesc: 'Staff re-key invoices into separate tax portals and manually match Till/Paybill statements at the end of every week.',
        afterTitle: 'Native KRA eTIMS & M-Pesa Settlement',
        afterDesc: 'Issue KRA-compliant fiscal invoices and auto-reconcile M-Pesa Paybill/Till payments straight into customer accounts.',
    },
    {
        beforeTitle: 'Three Phone Calls Just to Know Your Margin',
        beforeDesc: 'Owners wait weeks for accountants to close books before seeing true profitability, receivables aging, or cashflow.',
        afterTitle: 'Live Executive P&L & Cashflow',
        afterDesc: 'See daily revenue, gross margins by branch, overdue receivables, and cash position live on one dashboard.',
    },
]

const ROLE_CARDS = [
    {
        icon: BarChart3,
        role: 'Managing Director',
        desc: 'Monitor daily revenue, branch profitability, and overdue customer accounts in real time from Nairobi, Mombasa, or on the road.',
        outcome: 'Real-time margin clarity',
    },
    {
        icon: FileSpreadsheet,
        role: 'Finance & CFO',
        desc: 'Automate KRA eTIMS invoicing, M-Pesa & bank reconciliation, double-entry general ledgers, and statutory PAYE/NHIF/NSSF payroll.',
        outcome: 'Close books in hours',
    },
    {
        icon: Warehouse,
        role: 'Operations & Stores',
        desc: 'Track batch stock across depots, approve inter-branch transfers, enforce GRN verification, and prevent stockouts automatically.',
        outcome: 'Zero stock leakage',
    },
    {
        icon: ShoppingCart,
        role: 'Sales & Procurement',
        desc: 'Convert quotations to eTIMS invoices in one click, enforce customer credit limits, and process supplier LPOs without bottlenecks.',
        outcome: 'Faster order-to-cash',
    },
]

const MODULES = [
    {
        id: 'sales',
        tab: 'Sales & eTIMS',
        icon: ShoppingCart,
        tag: 'Order-to-Cash',
        title: 'From quotation to KRA eTIMS invoice in seconds.',
        desc: 'Manage wholesale, retail POS, and B2B credit sales with automatic KRA eTIMS transmission, customer credit limits, and instant M-Pesa settlement.',
        features: [
            'One-click Quotation → Sales Order → KRA eTIMS Fiscal Invoice',
            'M-Pesa Paybill, Till & Bank EFT auto-reconciliation',
            'Customer credit limit enforcement & automated aging reminders',
            'Sales rep commission tracking and territory performance',
        ],
        stats: [
            { v: 'KES 14.2M', l: 'Monthly Sales' },
            { v: '100%', l: 'eTIMS Synced' },
            { v: '142', l: 'Daily Orders' },
        ],
        bars: [
            { label: 'Nairobi Wholesale', pct: 94 },
            { label: 'Nakuru Branch', pct: 86 },
            { label: 'Eldoret Distribution', pct: 79 },
            { label: 'On-Time Collections', pct: 92 },
        ],
    },
    {
        id: 'inventory',
        tab: 'Multi-Branch Stock',
        icon: Warehouse,
        tag: 'Live Warehouse Sync',
        title: 'Know every unit in every branch right now.',
        desc: 'Control multi-warehouse inventory with real-time stock deductions, batch/expiry tracking, barcode support, and audited inter-branch transfers.',
        features: [
            'Real-time stock valuation across unlimited warehouses & shops',
            'Automated low-stock alerts & one-click reorder LPO drafts',
            'Batch, serial number & expiry tracking for FMCG and pharma',
            'Controlled inter-branch dispatch and receiving verification',
        ],
        stats: [
            { v: '3,410', l: 'Active SKUs' },
            { v: '96.4%', l: 'Order Fill Rate' },
            { v: '0', l: 'Ghost Stock' },
        ],
        bars: [
            { label: 'Nairobi HQ Depot', pct: 92 },
            { label: 'Nakuru Hub', pct: 86 },
            { label: 'Eldoret Depot', pct: 81 },
            { label: 'Stock Accuracy', pct: 98 },
        ],
    },
    {
        id: 'procurement',
        tab: 'Procurement & LPOs',
        icon: Truck,
        tag: 'Spend Governance',
        title: 'Approve every shilling before it leaves.',
        desc: 'Replace informal WhatsApp approvals with structured RFQs, tiered LPO sign-offs, Goods Received Notes, and 3-way supplier invoice matching.',
        features: [
            'RFQ comparisons and multi-tier LPO approval workflows',
            '3-way matching: LPO ↔ Goods Received Note ↔ Supplier Invoice',
            'Supplier ledger, payment history & lead-time tracking',
            'Departmental budget caps with automatic variance alerts',
        ],
        stats: [
            { v: '248', l: 'LPOs / Month' },
            { v: '100%', l: '3-Way Matched' },
            { v: '-22%', l: 'Spend Leakage' },
        ],
        bars: [
            { label: 'Raw Materials', pct: 88 },
            { label: 'Packaging & Logistics', pct: 74 },
            { label: 'Supplier SLA', pct: 93 },
            { label: 'Budget Compliance', pct: 97 },
        ],
    },
    {
        id: 'finance',
        tab: 'Finance & Ledger',
        icon: BarChart3,
        tag: 'Real-Time Accounting',
        title: 'Board-ready financials without month-end panic.',
        desc: 'Every sale, purchase, expense, and payroll run posts straight to a double-entry general ledger — delivering live P&L, balance sheets, and VAT packs.',
        features: [
            'Automated double-entry General Ledger & Chart of Accounts',
            'Live Profit & Loss, Balance Sheet & Cashflow statements',
            'Bank & M-Pesa statement reconciliation in minutes',
            'KRA VAT return packs reconciled with eTIMS invoices',
        ],
        stats: [
            { v: 'Live', l: 'P&L & Cashflow' },
            { v: '0', l: 'Trial Variance' },
            { v: 'iTax', l: 'VAT Ready' },
        ],
        bars: [
            { label: 'Gross Margin Visibility', pct: 96 },
            { label: 'Receivables Cleared', pct: 89 },
            { label: 'Bank Recon Speed', pct: 95 },
            { label: 'Audit Readiness', pct: 100 },
        ],
    },
    {
        id: 'hr',
        tab: 'HR & Payroll',
        icon: Users2,
        tag: 'Kenyan Statutory Ready',
        title: 'Run compliant payroll in one click.',
        desc: 'Manage employee contracts, leave, attendance, and automated Kenyan payroll with PAYE, NHIF, NSSF, Housing Levy, and KRA P10 exports built in.',
        features: [
            'Automated PAYE, NHIF, NSSF & Housing Levy calculations',
            'One-click KRA P10, bank upload schedules & PDF payslips',
            'Employee self-service leave requests & approval routing',
            'Branch payroll cost allocation straight into finance ledger',
        ],
        stats: [
            { v: '42', l: 'Staff Paid' },
            { v: '100%', l: 'Statutory OK' },
            { v: 'P10', l: 'Export Ready' },
        ],
        bars: [
            { label: 'Operations & Sales', pct: 68 },
            { label: 'Warehouse & Fleet', pct: 22 },
            { label: 'Finance & Admin', pct: 10 },
            { label: 'Statutory Compliance', pct: 100 },
        ],
    },
    {
        id: 'afcfta',
        tab: 'Multi-Currency & EAC',
        icon: Globe,
        tag: 'Cross-Border Ready',
        title: 'Scale seamlessly across East Africa.',
        desc: 'Trade across Kenya, Uganda, Tanzania, Rwanda, and beyond with multi-currency ledgers (KES, UGX, TZS, USD), automated FX gain/loss, and consolidated reporting.',
        features: [
            'Multi-currency invoicing & payables (KES, UGX, TZS, RWF, USD)',
            'Automatic exchange-rate revaluation & FX gain/loss posting',
            'Multi-entity consolidation for regional groups & holdings',
            'AfCFTA & EAC cross-border commercial documentation',
        ],
        stats: [
            { v: '5+', l: 'EA Currencies' },
            { v: 'Auto', l: 'FX Posting' },
            { v: 'AfCFTA', l: 'Trade Ready' },
        ],
        bars: [
            { label: 'Kenya Operations (KES)', pct: 94 },
            { label: 'Uganda Trade (UGX)', pct: 82 },
            { label: 'Tanzania & Rwanda', pct: 76 },
            { label: 'Consolidated Reporting', pct: 100 },
        ],
    },
]

const BUSINESS_TYPES = [
    { icon: Truck, label: 'Wholesale & Distribution' },
    { icon: ShoppingCart, label: 'Retail & Supermarkets' },
    { icon: Factory, label: 'Manufacturing' },
    { icon: Hammer, label: 'Construction & Hardware' },
    { icon: Sprout, label: 'Agribusiness & Trading' },
    { icon: Building2, label: 'Multi-Branch Enterprises' },
]

const INCLUDED_FEATURES = [
    'All 6 Connected ERP Modules Included',
    'Native KRA eTIMS & M-Pesa Integration',
    'Multi-Branch Real-Time Inventory Sync',
    'Automatic Daily Cloud Backups & Audit Logs',
    'On-Site Setup & Staff Training in 24 Hours',
    'Kenya-Based WhatsApp & Phone Support',
]

const FahariNexus = () => {
    const [heroViewIdx, setHeroViewIdx] = useState(0)
    const [activeModIdx, setActiveModIdx] = useState(0)
    const prefersReducedMotion = useReducedMotion()

    const activeHeroView = HERO_CONSOLE_VIEWS[heroViewIdx]
    const activeMod = MODULES[activeModIdx]
    const ActiveModIcon = activeMod.icon

    const fadeUp = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, animate: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    const revealOnScroll = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.14 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <div className="fa-page">
            <SEO
                title="Fahari Nexus — Business ERP for East African SMEs & Enterprises"
                description="Run your entire business on Fahari Nexus. Sales, multi-branch inventory, LPO procurement, KRA eTIMS, HR, and finance — unified. Start a 14-day free trial."
                path="/fahari-nexus"
            />

            {/* 1. HERO SECTION */}
            <section className="fa-hero" aria-labelledby="nexus-hero-heading">
                <div className="rss-hero-grid" aria-hidden="true" />
                <div className="fa-hero-glow" aria-hidden="true" />

                <div className="fa-container fa-hero-split">
                    <div className="fa-hero-copy">
                        <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                            <span className="rss-eyebrow-dot" aria-hidden="true" />
                            Fahari Nexus · East African Business ERP
                        </Motion.span>

                        <Motion.h1 id="nexus-hero-heading" className="fa-hero-title" {...fadeUp(0.1)}>
                            Your business should never{' '}
                            <span className="fa-accent">make decisions in the dark.</span>
                        </Motion.h1>

                        <Motion.p className="fa-hero-sub" {...fadeUp(0.16)}>
                            Fahari Nexus connects your sales, multi-branch inventory, LPO procurement, KRA eTIMS invoicing, and statutory payroll into one intelligent system — so you see your margins clearly and grow without chaos.
                        </Motion.p>

                        <Motion.div className="fa-hero-actions" {...fadeUp(0.22)}>
                            <Link to="/get-quote?service=Business ERP" className="rss-btn-primary">
                                Book a Free Demo <ArrowRight size={17} />
                            </Link>
                            <Link to="/get-quote?service=Business ERP" className="rss-btn-secondary">
                                Start 14-Day Free Trial
                            </Link>
                        </Motion.div>

                        <Motion.div className="fa-hero-pills" {...fadeUp(0.28)}>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> KRA eTIMS Ready
                            </span>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> M-Pesa Till &amp; Paybill
                            </span>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> Live in 24 Hours
                            </span>
                        </Motion.div>
                    </div>

                    {/* Interactive Live ERP Console Preview */}
                    <Motion.div className="fa-console-card" {...fadeUp(0.24)}>
                        <header className="rss-ui-card-header">
                            <div className="rss-ui-card-title-group">
                                <div className="rss-window-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                                <span className="rss-ui-card-title">Nexus ERP · Multi-Branch Console</span>
                            </div>
                            <span className="rss-live-tag">
                                <span className="rss-live-tag-dot" aria-hidden="true" />
                                eTIMS Ready
                            </span>
                        </header>

                        <div className="rss-workspace-viewbar">
                            <div className="rss-view-tabs" role="tablist" aria-label="Nexus console views">
                                {HERO_CONSOLE_VIEWS.map((view, idx) => (
                                    <button
                                        key={view.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={idx === heroViewIdx}
                                        className={`rss-view-tab ${idx === heroViewIdx ? 'is-active' : ''}`}
                                        onClick={() => setHeroViewIdx(idx)}
                                    >
                                        {view.label}
                                    </button>
                                ))}
                            </div>
                            <span className="rss-ledger-meta">NAIROBI HQ · 3 BRANCHES</span>
                        </div>

                        <AnimatePresence mode="wait">
                            <Motion.div
                                key={activeHeroView.id}
                                className="rss-ui-card-body"
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                                transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                            >
                                <div className="rss-metric-head">
                                    <div>
                                        <span className="rss-metric-label">{activeHeroView.metricLabel}</span>
                                        <span className="rss-metric-value">{activeHeroView.metricValue}</span>
                                    </div>
                                    <span className="rss-metric-delta">{activeHeroView.metricDelta}</span>
                                </div>

                                <div className="rss-progress-block">
                                    <div className="rss-progress-meta">
                                        <span>{activeHeroView.progressLabel}</span>
                                        <strong>{activeHeroView.progressPct}%</strong>
                                    </div>
                                    <div className="rss-progress-track">
                                        <Motion.div
                                            className="rss-progress-fill rss-progress-fill--orange"
                                            initial={prefersReducedMotion ? false : { width: 0 }}
                                            animate={{ width: `${activeHeroView.progressPct}%` }}
                                            transition={{ duration: 0.45, ease: EASE_ENTERPRISE }}
                                        />
                                    </div>
                                </div>

                                <div className="rss-data-rows">
                                    {activeHeroView.rows.map((row) => (
                                        <div key={row.title} className="rss-data-row">
                                            <div className="rss-data-row-main">
                                                <span className="rss-data-row-title">{row.title}</span>
                                                <span className="rss-data-row-sub">{row.sub}</span>
                                            </div>
                                            <span className={`rss-pill rss-pill--${row.tone}`}>{row.pill}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="rss-workspace-statusbar">
                                    <div className="rss-statusbar-left">
                                        <ShieldCheck size={15} aria-hidden="true" />
                                        <span>{activeHeroView.footer}</span>
                                    </div>
                                </div>
                            </Motion.div>
                        </AnimatePresence>
                    </Motion.div>
                </div>
            </section>

            {/* 2. THE REALITY — PAIN VS CLARITY */}
            <section className="fa-section fa-section--alt" aria-labelledby="nexus-reality-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">The Reality</span>
                        <h2 id="nexus-reality-heading" className="fa-section-title">
                            Stop running on guesswork. Start scaling with precision.
                        </h2>
                        <p className="fa-section-sub">
                            Growing East African businesses lose margin silently through stock leakage, informal approvals, and delayed accounting.
                        </p>
                    </Motion.div>

                    <Motion.blockquote className="fa-anchor-quote" {...revealOnScroll(0.06)}>
                        <p>
                            “This is not a growth problem. Your team is working hard. Your branches are busy. The problem is running a multi-million shilling operation on <strong>disconnected spreadsheets and WhatsApp</strong>.”
                        </p>
                    </Motion.blockquote>

                    <div className="fa-transform-grid">
                        {TRANSFORMATIONS.map((item, idx) => (
                            <Motion.article
                                key={item.beforeTitle}
                                className="fa-transform-card"
                                {...revealOnScroll(0.06 + idx * 0.06)}
                            >
                                <div className="fa-transform-before">
                                    <div className="fa-transform-head">
                                        <XCircle size={17} aria-hidden="true" />
                                        <span>{item.beforeTitle}</span>
                                    </div>
                                    <p>{item.beforeDesc}</p>
                                </div>

                                <div className="fa-transform-after">
                                    <div className="fa-transform-head">
                                        <CheckCircle2 size={17} aria-hidden="true" />
                                        <span>{item.afterTitle}</span>
                                    </div>
                                    <p>{item.afterDesc}</p>
                                </div>
                            </Motion.article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. FOUR ROLES TRANSFORMED */}
            <section className="fa-section fa-section--deep" aria-labelledby="nexus-roles-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">One Platform · Four Teams</span>
                        <h2 id="nexus-roles-heading" className="fa-section-title">
                            Built for every department that drives revenue.
                        </h2>
                        <p className="fa-section-sub">
                            Connect leadership, finance, warehouse teams, and sales reps on one live source of truth.
                        </p>
                    </Motion.div>

                    <div className="fa-roles-grid">
                        {ROLE_CARDS.map((card, idx) => {
                            const Icon = card.icon
                            return (
                                <Motion.article
                                    key={card.role}
                                    className="fa-role-card"
                                    {...revealOnScroll(0.05 + idx * 0.06)}
                                >
                                    <span className="fa-role-icon" aria-hidden="true">
                                        <Icon size={20} />
                                    </span>
                                    <h3>{card.role}</h3>
                                    <p>{card.desc}</p>
                                    <span className="fa-role-outcome">{card.outcome}</span>
                                </Motion.article>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* 4. SIX INTEGRATED ERP MODULES */}
            <section className="fa-section fa-section--alt" aria-labelledby="nexus-modules-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">6 Integrated ERP Modules</span>
                        <h2 id="nexus-modules-heading" className="fa-section-title">
                            Every branch. Every shilling. <span className="fa-accent">One login.</span>
                        </h2>
                        <p className="fa-section-sub">
                            Explore how Fahari Nexus unifies commercial operations, stock control, compliance, and finance.
                        </p>
                    </Motion.div>

                    <div className="fa-mod-tabs" role="tablist" aria-label="Fahari Nexus modules">
                        {MODULES.map((mod, idx) => {
                            const isActive = idx === activeModIdx
                            return (
                                <button
                                    key={mod.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    className={`rss-filter-pill ${isActive ? 'is-active' : ''}`}
                                    onClick={() => setActiveModIdx(idx)}
                                >
                                    {isActive && (
                                        <Motion.span
                                            layoutId={prefersReducedMotion ? undefined : 'fn-active-module-pill'}
                                            className="rss-filter-pill-bg"
                                            transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                                        />
                                    )}
                                    <span>{mod.tab}</span>
                                </button>
                            )
                        })}
                    </div>

                    <AnimatePresence mode="wait">
                        <Motion.div
                            key={activeMod.id}
                            className="fa-mod-spotlight"
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                            transition={{ duration: 0.26, ease: EASE_ENTERPRISE }}
                        >
                            <div className="fa-mod-info">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                                    <span className="fa-role-icon" aria-hidden="true">
                                        <ActiveModIcon size={21} />
                                    </span>
                                    <span className="rss-product-tag">{activeMod.tag}</span>
                                </div>

                                <h3 className="fa-mod-title">{activeMod.title}</h3>
                                <p className="fa-mod-desc">{activeMod.desc}</p>

                                <ul className="fa-mod-features">
                                    {activeMod.features.map((feat) => (
                                        <li key={feat}>
                                            <CheckCircle2 size={16} aria-hidden="true" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: 'auto' }}>
                                    <Link to="/get-quote?service=Business ERP" className="rss-btn-primary">
                                        Book a Live Demo <ArrowRight size={16} />
                                    </Link>
                                    <span style={{ fontSize: '0.84rem', color: 'var(--rss-text-muted)' }}>
                                        Includes 14-day free trial
                                    </span>
                                </div>
                            </div>

                            <div className="rss-workspace-panel">
                                <header className="rss-workspace-topbar">
                                    <div className="rss-workspace-brand">
                                        <div className="rss-window-dots" aria-hidden="true">
                                            <span />
                                            <span />
                                            <span />
                                        </div>
                                        <div>
                                            <div className="rss-workspace-name">Fahari Nexus · {activeMod.tab}</div>
                                            <div className="rss-workspace-env">LIVE TELEMETRY</div>
                                        </div>
                                    </div>
                                    <span className="rss-live-tag">
                                        <span className="rss-live-tag-dot" aria-hidden="true" />
                                        eTIMS Synced
                                    </span>
                                </header>

                                <div className="rss-workspace-body">
                                    <div className="rss-kpi-grid">
                                        {activeMod.stats.map((s) => (
                                            <div key={s.l} className="rss-kpi-box">
                                                <span className="rss-kpi-label">{s.l}</span>
                                                <span className="rss-kpi-val">{s.v}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="rss-chart-list">
                                        {activeMod.bars.map((bar, bIdx) => (
                                            <div key={bar.label} className="rss-chart-item">
                                                <div className="rss-chart-item-head">
                                                    <span className="rss-chart-item-label">{bar.label}</span>
                                                    <span className="rss-chart-item-meta">{bar.pct}%</span>
                                                </div>
                                                <div className="rss-chart-track">
                                                    <Motion.div
                                                        className={`rss-chart-bar ${bIdx === 1 ? 'rss-chart-bar--orange' : bIdx === 2 ? 'rss-chart-bar--sky' : ''}`}
                                                        style={{ width: `${bar.pct}%` }}
                                                        initial={prefersReducedMotion ? false : { scaleX: 0 }}
                                                        animate={{ scaleX: 1 }}
                                                        transition={{
                                                            duration: 0.44,
                                                            delay: prefersReducedMotion ? 0 : 0.05 + bIdx * 0.05,
                                                            ease: EASE_ENTERPRISE,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Motion.div>
                    </AnimatePresence>

                    {/* Proof Ribbon */}
                    <Motion.div className="rss-impact-strip" style={{ marginTop: '2.25rem', marginBottom: 0 }} {...revealOnScroll(0.1)}>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">40+</span>
                            <span className="rss-impact-label">Businesses Live</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">KES 2B+</span>
                            <span className="rss-impact-label">Volume Processed</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">5</span>
                            <span className="rss-impact-label">East African Markets</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">24 hrs</span>
                            <span className="rss-impact-label">Go-Live Setup</span>
                        </div>
                    </Motion.div>
                </div>
            </section>

            {/* 5. WHO IT'S FOR & TRANSPARENT PRICING */}
            <section className="fa-section fa-section--deep" aria-labelledby="nexus-pricing-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Simple, Transparent Pricing</span>
                        <h2 id="nexus-pricing-heading" className="fa-section-title">
                            Built for every growing East African enterprise.
                        </h2>
                        <p className="fa-section-sub">
                            One complete ERP platform scaled fairly to your branches and users — with zero hidden module fees.
                        </p>
                    </Motion.div>

                    <Motion.div className="fa-types-row" {...revealOnScroll(0.06)}>
                        {BUSINESS_TYPES.map((t) => {
                            const Icon = t.icon
                            return (
                                <span key={t.label} className="fa-type-pill">
                                    <Icon size={16} aria-hidden="true" />
                                    <span>{t.label}</span>
                                </span>
                            )
                        })}
                    </Motion.div>

                    <Motion.div className="fa-pricing-card" {...revealOnScroll(0.12)}>
                        <div className="fa-pricing-left">
                            <span className="rss-product-tag" style={{ alignSelf: 'flex-start' }}>
                                Scaled to Your Branches
                            </span>
                            <h3>Enterprise-grade ERP without enterprise bloat.</h3>
                            <p>
                                Whether you run a single wholesale depot or ten regional branches, you get the exact same real-time financial and inventory engine. Start with a 14-day free trial using your own live catalog.
                            </p>
                            <div className="fa-hero-actions" style={{ marginBottom: 0 }}>
                                <Link to="/get-quote?service=Business ERP" className="rss-btn-primary">
                                    Request a Custom Quote <ArrowRight size={16} />
                                </Link>
                                <Link to="/get-quote?service=Business ERP" className="rss-btn-secondary">
                                    Start 14-Day Free Trial
                                </Link>
                            </div>
                        </div>

                        <div className="fa-pricing-right">
                            <div>
                                <h4>Always Included:</h4>
                                <ul className="fa-mod-features" style={{ margin: 0 }}>
                                    {INCLUDED_FEATURES.map((feat) => (
                                        <li key={feat}>
                                            <CheckCircle2 size={16} aria-hidden="true" />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="fa-pricing-note">
                                * Includes guided data import for SKUs, suppliers, and opening balances. Custom integrations &amp; multi-entity plans available.
                            </div>
                        </div>
                    </Motion.div>
                </div>
            </section>

            {/* 6. FINAL CTA */}
            <section className="rss-cta-section" aria-labelledby="nexus-cta-heading">
                <div className="rss-cta-container">
                    <Motion.div className="rss-cta-card" {...revealOnScroll(0)}>
                        <div className="rss-cta-glow" aria-hidden="true" />
                        <div className="rss-cta-inner">
                            <span className="rss-eyebrow">
                                <span className="rss-eyebrow-dot" aria-hidden="true" />
                                20-Min On-Site Demo · 14-Day Free Trial
                            </span>
                            <h2 id="nexus-cta-heading" className="rss-cta-title">
                                See what your business looks like on Fahari Nexus.
                            </h2>
                            <p className="rss-cta-subtitle">
                                Book a free 20-minute demo. We come to your office. No commitment. No pressure. Start with a 14-day free trial.
                            </p>
                            <div className="rss-cta-actions">
                                <Link to="/get-quote?service=Business ERP" className="rss-btn-primary">
                                    Book Your Free Demo <ArrowRight size={17} />
                                </Link>
                                <a href="tel:+254759437978" className="rss-btn-secondary">
                                    <Phone size={16} aria-hidden="true" /> Call: +254 759 437 978
                                </a>
                                <a
                                    href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari%20Nexus."
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rss-btn-whatsapp"
                                >
                                    <MessageCircle size={16} aria-hidden="true" /> WhatsApp Us Now
                                </a>
                            </div>
                        </div>
                    </Motion.div>
                </div>
            </section>
        </div>
    )
}

export default FahariNexus
