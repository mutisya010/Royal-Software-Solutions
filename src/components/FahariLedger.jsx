import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    ArrowRight,
    BarChart3,
    Building2,
    CheckCircle2,
    FileSpreadsheet,
    GraduationCap,
    Landmark,
    MessageCircle,
    Phone,
    PiggyBank,
    ShieldCheck,
    Smartphone,
    Sprout,
    Users,
    Wallet,
    XCircle,
} from 'lucide-react'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import SEO from './SEO'
import './academiaRevamp.css'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const HERO_CONSOLE_VIEWS = [
    {
        id: 'deposits',
        label: 'Member Ledger',
        metricLabel: 'Member Deposits & Shares',
        metricValue: 'KES 48,600,000',
        metricDelta: '1,240 Members',
        progressLabel: 'Check-off & M-Pesa C2B Auto-Posting',
        progressPct: 99.6,
        rows: [
            { title: 'Wanjiku Njoroge · #0418', sub: 'Monthly Share Deposit · M-Pesa C2B Matched', pill: 'Posted', tone: 'emerald' },
            { title: 'County Staff Check-off · June', sub: '312 Members · Employer Remittance Reconciled', pill: 'Balanced', tone: 'sky' },
            { title: 'Grace Mutua · #0892', sub: 'Annual Dividend Credit · 11.5% Applied', pill: 'Cleared', tone: 'emerald' },
        ],
        footer: 'Double-entry member ledger · balanced to the cent',
    },
    {
        id: 'loans',
        label: 'Loan Book',
        metricLabel: 'Active Loan Portfolio',
        metricValue: 'KES 39,200,000',
        metricDelta: '96.2% Performing',
        progressLabel: 'On-Time Repayment Rate',
        progressPct: 96.2,
        rows: [
            { title: 'Juma Hassan · Dev Loan #412', sub: 'Credit Committee Approved · B2C in 11s', pill: 'Disbursed', tone: 'sky' },
            { title: 'Peter Kipchoge · Emergency Loan', sub: 'Guarantors 2 of 3 confirmed · Auto-locked', pill: 'In Review', tone: 'amber' },
            { title: 'School Fees Loan Product', sub: '98% performing · KES 5.6M outstanding', pill: 'Healthy', tone: 'emerald' },
        ],
        footer: 'Guarantor lock engine · 14 active loan products',
    },
    {
        id: 'sasra',
        label: 'SASRA Pack',
        metricLabel: 'Liquidity Ratio',
        metricValue: '24.8%',
        metricDelta: 'Min 15% Required',
        progressLabel: 'Quarterly Statutory Return Readiness',
        progressPct: 100,
        rows: [
            { title: 'SASRA Liquidity & Capital Return', sub: 'Q2 Schedules · Trial balance verified', pill: 'Compliant', tone: 'emerald' },
            { title: 'Core Capital Adequacy', sub: '14.2% · Above regulatory threshold', pill: 'Verified', tone: 'sky' },
            { title: 'External Audit General Ledger', sub: 'Immutable journals · Zero variance', pill: 'Audit Locked', tone: 'emerald' },
        ],
        footer: 'SASRA Forms ready · export to auditors in one click',
    },
]

const TRANSFORMATIONS = [
    {
        beforeTitle: 'Manual Ledger Cards & Spreadsheet Books',
        beforeDesc: 'Member savings tracked in ledger cards and Excel — balances drift, statements take days, and members lose trust.',
        afterTitle: 'Live Double-Entry Member Ledger',
        afterDesc: 'Every deposit, share, and withdrawal posts instantly to a balanced ledger. Members see accurate statements on demand.',
    },
    {
        beforeTitle: 'Loan Calculations by Hand',
        beforeDesc: 'Interest, penalties, and guarantor exposure computed manually — errors cost money and invite disputes.',
        afterTitle: 'Automated Loan Lifecycle',
        afterDesc: 'Configurable products compute interest and schedules automatically, lock guarantor shares, and track arrears in real time.',
    },
    {
        beforeTitle: 'Slow, Cash-Heavy Disbursements',
        beforeDesc: 'Approved members wait days for cheques or cash collection while staff manually reconcile M-Pesa statements.',
        afterTitle: 'M-Pesa C2B & B2C in Seconds',
        afterDesc: 'Contributions auto-match via Paybill, and approved loans disburse straight to members’ phones via M-Pesa B2C.',
    },
    {
        beforeTitle: 'SASRA Returns Every Quarter = Panic',
        beforeDesc: 'Finance teams spend weeks compiling liquidity, capital adequacy, and portfolio quality schedules for the regulator.',
        afterTitle: 'Regulator-Ready Reports on Demand',
        afterDesc: 'Generate SASRA schedules, trial balances, and audit trails instantly from the same live ledger.',
    },
]

const ROLE_CARDS = [
    {
        icon: Landmark,
        role: 'Board & CEO',
        desc: 'Monitor deposit growth, portfolio at risk, liquidity, and capital adequacy live — walk into every board meeting with clarity.',
        outcome: 'Governance with confidence',
    },
    {
        icon: Users,
        role: 'Credit Committee',
        desc: 'Review applications with automated guarantor checks, member history, and repayment capacity before approving.',
        outcome: 'Approvals in minutes',
    },
    {
        icon: FileSpreadsheet,
        role: 'Finance & Accounts',
        desc: 'Reconcile check-offs and M-Pesa automatically, close books faster, and export SASRA and audit packs with one click.',
        outcome: 'Zero unreconciled entries',
    },
    {
        icon: Smartphone,
        role: 'Members',
        desc: 'Check balances, download statements, apply for loans, and receive instant SMS confirmations — from any phone.',
        outcome: 'Transparency members trust',
    },
]

const MODULES = [
    {
        id: 'members',
        tab: 'Members & Shares',
        icon: Users,
        tag: 'Full Member Lifecycle',
        title: 'Every member, every shilling, one profile.',
        desc: 'Onboard members digitally with KYC, manage savings and share capital, process withdrawals, and track nominees — all in one secure profile.',
        features: [
            'Digital member registration with ID & KYC document capture',
            'Savings, share capital & fixed deposit accounts per member',
            'Employer check-off import and automatic reconciliation',
            'Nominee, next-of-kin & membership exit workflows',
        ],
        stats: [
            { v: '1,240', l: 'Active Members' },
            { v: 'KES 48.6M', l: 'Deposits' },
            { v: '99.6%', l: 'Auto-Posted' },
        ],
        bars: [
            { label: 'Savings Accounts', pct: 94 },
            { label: 'Share Capital Target', pct: 82 },
            { label: 'Check-off Reconciled', pct: 99 },
            { label: 'KYC Completeness', pct: 97 },
        ],
    },
    {
        id: 'loans',
        tab: 'Loans & Guarantors',
        icon: Wallet,
        tag: 'Credit Engine',
        title: 'Loans that approve fast and stay healthy.',
        desc: 'Configure unlimited loan products, automate guarantor share locks, run credit committee approvals, and monitor arrears before they become losses.',
        features: [
            'Unlimited loan products with flat or reducing-balance interest',
            'Automatic guarantor eligibility checks & share locking',
            'Multi-level credit committee approval workflow',
            'Arrears aging, penalties & automated SMS reminders',
        ],
        stats: [
            { v: 'KES 39.2M', l: 'Portfolio' },
            { v: '96.2%', l: 'Performing' },
            { v: '4 min', l: 'Avg Approval' },
        ],
        bars: [
            { label: 'Development Loans', pct: 97 },
            { label: 'Emergency Loans', pct: 95 },
            { label: 'School Fees Loans', pct: 98 },
            { label: 'Asset Financing', pct: 91 },
        ],
    },
    {
        id: 'mpesa',
        tab: 'M-Pesa C2B & B2C',
        icon: Smartphone,
        tag: 'Mobile Money Native',
        title: 'Contributions in. Loans out. Instantly.',
        desc: 'Members pay contributions via Paybill using their member number, and approved loans disburse directly to their phones — no cash, no cheques.',
        features: [
            'M-Pesa Paybill C2B auto-matching to member accounts',
            'M-Pesa B2C loan disbursement in seconds after approval',
            'Instant SMS confirmations for every transaction',
            'Daily M-Pesa settlement reconciliation with zero manual work',
        ],
        stats: [
            { v: '< 15s', l: 'B2C Payout' },
            { v: '99.8%', l: 'C2B Matched' },
            { v: '0', l: 'Cash Handling' },
        ],
        bars: [
            { label: 'Contributions via M-Pesa', pct: 88 },
            { label: 'Loan Repayments via M-Pesa', pct: 84 },
            { label: 'B2C Disbursement Success', pct: 99 },
            { label: 'Settlement Reconciled', pct: 100 },
        ],
    },
    {
        id: 'accounting',
        tab: 'Accounting & GL',
        icon: BarChart3,
        tag: 'Double-Entry Core',
        title: 'Books that balance themselves.',
        desc: 'Every member transaction, loan, and expense posts to an immutable double-entry general ledger — giving you live financial statements at any moment.',
        features: [
            'SACCO-tailored chart of accounts & general ledger',
            'Live income statement, balance sheet & cashflow',
            'Bank and M-Pesa reconciliation in minutes',
            'Budget vs. actual tracking for board reviews',
        ],
        stats: [
            { v: 'Live', l: 'Trial Balance' },
            { v: '0', l: 'Variance' },
            { v: '1-Click', l: 'Statements' },
        ],
        bars: [
            { label: 'Ledger Accuracy', pct: 100 },
            { label: 'Bank Reconciliation', pct: 96 },
            { label: 'Expense Control', pct: 92 },
            { label: 'Audit Readiness', pct: 100 },
        ],
    },
    {
        id: 'sasra',
        tab: 'SASRA & Dividends',
        icon: ShieldCheck,
        tag: 'Regulatory Ready',
        title: 'Compliance without the quarterly scramble.',
        desc: 'Generate SASRA statutory returns, monitor liquidity and capital adequacy live, and calculate annual dividends and interest rebates automatically.',
        features: [
            'SASRA liquidity, capital adequacy & portfolio quality schedules',
            'Real-time prudential ratio monitoring with alerts',
            'Automated dividend & interest-on-deposit calculation',
            'Immutable audit trail for external auditors',
        ],
        stats: [
            { v: '24.8%', l: 'Liquidity' },
            { v: '14.2%', l: 'Core Capital' },
            { v: '11.5%', l: 'Dividend' },
        ],
        bars: [
            { label: 'Liquidity Compliance', pct: 100 },
            { label: 'Capital Adequacy', pct: 100 },
            { label: 'Portfolio Quality', pct: 96 },
            { label: 'Return Filing Readiness', pct: 100 },
        ],
    },
    {
        id: 'portal',
        tab: 'Member Portal',
        icon: PiggyBank,
        tag: 'Self-Service',
        title: 'Members serve themselves, 24/7.',
        desc: 'Give members a secure portal and mobile access to view balances, download statements, track loans, and apply online — reducing office queues.',
        features: [
            'Real-time balance & statement downloads',
            'Online loan applications with guarantor requests',
            'Loan repayment schedules and arrears visibility',
            'Secure login with SMS one-time passwords',
        ],
        stats: [
            { v: '24/7', l: 'Access' },
            { v: '-70%', l: 'Office Queries' },
            { v: 'OTP', l: 'Secured' },
        ],
        bars: [
            { label: 'Members Onboarded to Portal', pct: 78 },
            { label: 'Online Loan Applications', pct: 64 },
            { label: 'Statement Self-Service', pct: 86 },
            { label: 'Member Satisfaction', pct: 94 },
        ],
    },
]

const INSTITUTION_TYPES = [
    { icon: Landmark, label: 'Deposit-Taking SACCOs' },
    { icon: Building2, label: 'Non-Deposit-Taking SACCOs' },
    { icon: GraduationCap, label: 'Teachers & Staff SACCOs' },
    { icon: Sprout, label: 'Farmer & Agri Co-operatives' },
    { icon: Wallet, label: 'Microfinance & Chamas' },
]

const INCLUDED_FEATURES = [
    'All 6 Integrated SACCO Modules',
    'Native M-Pesa C2B & B2C Integration',
    'SASRA Statutory Reporting Pack',
    'Member Self-Service Portal & SMS Alerts',
    'Data Migration & Staff Training in 24 Hours',
    'Kenya-Based WhatsApp & Phone Support',
]

const FahariLedger = () => {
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
                title="Fahari Ledger — SACCO & Microfinance Core System for East Africa"
                description="SACCO core banking built for Kenya: member savings & shares, guarantor-locked loans, M-Pesa C2B & B2C, double-entry accounting, and SASRA reporting. Start a 14-day free trial."
                path="/fahari-ledger"
            />

            {/* 1. HERO */}
            <section className="fa-hero" aria-labelledby="ledger-hero-heading">
                <div className="rss-hero-grid" aria-hidden="true" />
                <div className="fa-hero-glow" aria-hidden="true" />

                <div className="fa-container fa-hero-split">
                    <div className="fa-hero-copy">
                        <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                            <span className="rss-eyebrow-dot" aria-hidden="true" />
                            Fahari Ledger · SACCOs &amp; Microfinance
                        </Motion.span>

                        <Motion.h1 id="ledger-hero-heading" className="fa-hero-title" {...fadeUp(0.1)}>
                            Every member trusts you with their savings.{' '}
                            <span className="fa-accent">Give that trust the infrastructure it deserves.</span>
                        </Motion.h1>

                        <Motion.p className="fa-hero-sub" {...fadeUp(0.16)}>
                            The SACCO core system built for East Africa — unifying member savings and shares, guarantor-locked loans, M-Pesa C2B &amp; B2C, double-entry accounting, and SASRA reporting in one transparent ledger.
                        </Motion.p>

                        <Motion.div className="fa-hero-actions" {...fadeUp(0.22)}>
                            <Link to="/get-quote?service=Fahari%20Ledger" className="rss-btn-primary">
                                Book a Free Demo <ArrowRight size={17} />
                            </Link>
                            <Link to="/get-quote?service=Fahari%20Ledger" className="rss-btn-secondary">
                                Start 14-Day Free Trial
                            </Link>
                        </Motion.div>

                        <Motion.div className="fa-hero-pills" {...fadeUp(0.28)}>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> SASRA Ready
                            </span>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> M-Pesa C2B &amp; B2C
                            </span>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> Live in 24 Hours
                            </span>
                        </Motion.div>
                    </div>

                    <Motion.div className="fa-console-card" {...fadeUp(0.24)}>
                        <header className="rss-ui-card-header">
                            <div className="rss-ui-card-title-group">
                                <div className="rss-window-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                                <span className="rss-ui-card-title">Umoja SACCO · Core Console</span>
                            </div>
                            <span className="rss-live-tag">
                                <span className="rss-live-tag-dot" aria-hidden="true" />
                                SASRA Ready
                            </span>
                        </header>

                        <div className="rss-workspace-viewbar">
                            <div className="rss-view-tabs" role="tablist" aria-label="Ledger console views">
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
                            <span className="rss-ledger-meta">1,240 MEMBERS</span>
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
                                            className="rss-progress-fill"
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

            {/* 2. REALITY */}
            <section className="fa-section fa-section--alt" aria-labelledby="ledger-reality-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">The Reality</span>
                        <h2 id="ledger-reality-heading" className="fa-section-title">
                            Your members deserve better than ledger cards.
                        </h2>
                        <p className="fa-section-sub">
                            Many East African SACCOs still run on manual books, hand-calculated loans, and quarterly reporting marathons — putting member trust and regulatory standing at risk.
                        </p>
                    </Motion.div>

                    <Motion.blockquote className="fa-anchor-quote" {...revealOnScroll(0.06)}>
                        <p>
                            “This is not a people problem. Your credit committee is diligent. Your accountant is careful. The problem is managing millions in member savings on <strong>infrastructure that was never built for it</strong>.”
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

            {/* 3. ROLES */}
            <section className="fa-section fa-section--deep" aria-labelledby="ledger-roles-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">One Ledger · Four Roles</span>
                        <h2 id="ledger-roles-heading" className="fa-section-title">
                            Built for everyone accountable for member money.
                        </h2>
                        <p className="fa-section-sub">
                            From the boardroom to the member’s phone — everyone sees the same accurate, live numbers.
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

            {/* 4. MODULES */}
            <section className="fa-section fa-section--alt" aria-labelledby="ledger-modules-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">6 Integrated Modules</span>
                        <h2 id="ledger-modules-heading" className="fa-section-title">
                            Your entire SACCO. <span className="fa-accent">One transparent ledger.</span>
                        </h2>
                        <p className="fa-section-sub">
                            Members, loans, mobile money, accounting, compliance, and self-service — connected live.
                        </p>
                    </Motion.div>

                    <div className="fa-mod-tabs" role="tablist" aria-label="Fahari Ledger modules">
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
                                            layoutId={prefersReducedMotion ? undefined : 'fl-active-module-pill'}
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
                                    <Link to="/get-quote?service=Fahari%20Ledger" className="rss-btn-primary">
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
                                            <div className="rss-workspace-name">Fahari Ledger · {activeMod.tab}</div>
                                            <div className="rss-workspace-env">LIVE TELEMETRY</div>
                                        </div>
                                    </div>
                                    <span className="rss-live-tag">
                                        <span className="rss-live-tag-dot" aria-hidden="true" />
                                        SASRA Ready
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

                    <Motion.div className="rss-impact-strip" style={{ marginTop: '2.25rem', marginBottom: 0 }} {...revealOnScroll(0.1)}>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">&lt; 15s</span>
                            <span className="rss-impact-label">M-Pesa Loan Payout</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">99.8%</span>
                            <span className="rss-impact-label">Contributions Auto-Matched</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">1-Click</span>
                            <span className="rss-impact-label">SASRA Returns</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">24 hrs</span>
                            <span className="rss-impact-label">Migration &amp; Go-Live</span>
                        </div>
                    </Motion.div>
                </div>
            </section>

            {/* 5. WHO IT'S FOR & PRICING */}
            <section className="fa-section fa-section--deep" aria-labelledby="ledger-pricing-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Simple, Transparent Pricing</span>
                        <h2 id="ledger-pricing-heading" className="fa-section-title">
                            Built for every co-operative that holds member savings.
                        </h2>
                        <p className="fa-section-sub">
                            One complete core system, priced fairly to your membership size — no hidden module fees.
                        </p>
                    </Motion.div>

                    <Motion.div className="fa-types-row" {...revealOnScroll(0.06)}>
                        {INSTITUTION_TYPES.map((t) => {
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
                                Scaled to Membership
                            </span>
                            <h3>Core-banking reliability, without core-banking costs.</h3>
                            <p>
                                Whether you serve 200 members or 20,000, you get the same regulator-ready ledger, loan engine, and M-Pesa integration. Start with a 14-day free trial using your own member structures.
                            </p>
                            <div className="fa-hero-actions" style={{ marginBottom: 0 }}>
                                <Link to="/get-quote?service=Fahari%20Ledger" className="rss-btn-primary">
                                    Request a Custom Quote <ArrowRight size={16} />
                                </Link>
                                <Link to="/get-quote?service=Fahari%20Ledger" className="rss-btn-secondary">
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
                                * Includes guided migration of member balances, loan books, and opening ledger positions. Multi-branch SACCO plans available.
                            </div>
                        </div>
                    </Motion.div>
                </div>
            </section>

            {/* 6. CTA */}
            <section className="rss-cta-section" aria-labelledby="ledger-cta-heading">
                <div className="rss-cta-container">
                    <Motion.div className="rss-cta-card" {...revealOnScroll(0)}>
                        <div className="rss-cta-glow" aria-hidden="true" />
                        <div className="rss-cta-inner">
                            <span className="rss-eyebrow">
                                <span className="rss-eyebrow-dot" aria-hidden="true" />
                                20-Min On-Site Demo · 14-Day Free Trial
                            </span>
                            <h2 id="ledger-cta-heading" className="rss-cta-title">
                                See what your SACCO looks like on Fahari Ledger.
                            </h2>
                            <p className="rss-cta-subtitle">
                                Book a free 20-minute demo. We come to your office. No commitment. No pressure. Start with a 14-day free trial.
                            </p>
                            <div className="rss-cta-actions">
                                <Link to="/get-quote?service=Fahari%20Ledger" className="rss-btn-primary">
                                    Book Your Free Demo <ArrowRight size={17} />
                                </Link>
                                <a href="tel:+254759437978" className="rss-btn-secondary">
                                    <Phone size={16} aria-hidden="true" /> Call: +254 759 437 978
                                </a>
                                <a
                                    href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari%20Ledger."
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

export default FahariLedger
