import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
    ArrowRight,
    BarChart3,
    BookOpen,
    Briefcase,
    Building2,
    CheckCircle2,
    CreditCard,
    FileText,
    Globe,
    GraduationCap,
    MessageCircle,
    Phone,
    School,
    ShieldCheck,
    Users,
    XCircle,
} from 'lucide-react'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import SEO from './SEO'
import './academiaRevamp.css'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const HERO_CONSOLE_VIEWS = [
    {
        id: 'fees',
        label: 'Fee Ledger',
        metricLabel: 'Term 2 Fee Collection',
        metricValue: 'KES 4,820,000',
        metricDelta: '92.4% Collected',
        progressLabel: 'M-Pesa Paybill Auto-Reconciliation',
        progressPct: 92.4,
        rows: [
            { title: 'Mwangi Kamau · Grade 4 Blue', sub: 'M-Pesa SGL84K29P · SMS Receipt Sent', pill: 'Paid', tone: 'emerald' },
            { title: 'Amina Yusuf · Grade 6 East', sub: 'Balance KES 4,500 · Reminder Queued', pill: 'Pending', tone: 'amber' },
            { title: 'Otieno Ochieng · Form 2 West', sub: 'Full Term Tuition & Transport', pill: 'Cleared', tone: 'sky' },
        ],
        footer: 'Daraja C2B Webhook · 0.4s reconciliation',
    },
    {
        id: 'cbc',
        label: 'CBC & Exams',
        metricLabel: 'Branded Report Cards',
        metricValue: '428 Ready',
        metricDelta: 'CBC & KCSE',
        progressLabel: 'Term 2 Rubric Entry Completion',
        progressPct: 96,
        rows: [
            { title: 'Grade 4–6 Formative Rubrics', sub: '18 Streams · KNEC Strands Mapped', pill: 'Verified', tone: 'emerald' },
            { title: 'Junior Sec Grade 8 Assessment', sub: 'Pre-Technical & STEM Auto-Ranked', pill: 'Published', tone: 'sky' },
            { title: 'Parent Portal Academic Sync', sub: 'Instant Digital Report Access', pill: 'Live', tone: 'emerald' },
        ],
        footer: 'CBC, 8-4-4 & TVET Grading Engine Active',
    },
    {
        id: 'payroll',
        label: 'HR & Payroll',
        metricLabel: 'Monthly Staff Payroll',
        metricValue: 'KES 1,480,000',
        metricDelta: '38 Staff',
        progressLabel: 'KRA P10, NHIF & NSSF Compliance',
        progressPct: 100,
        rows: [
            { title: 'Teaching & Admin Payroll Run', sub: 'Payslips & Bank Schedule Generated', pill: 'Verified', tone: 'emerald' },
            { title: 'NHIF, NSSF & Housing Levy', sub: 'Statutory Returns Ready to File', pill: 'Compliant', tone: 'sky' },
            { title: 'Leave & Appraisal Approvals', sub: 'Principal Sign-Off Audit Trail', pill: 'Synced', tone: 'emerald' },
        ],
        footer: 'Auditor-Ready Statutory Schedules · KRA P10 OK',
    },
]

const TRANSFORMATIONS = [
    {
        beforeTitle: 'Fee Leakage & Reconciliation Delays',
        beforeDesc: 'Paper receipt books and manual M-Pesa statement matching leave balances outdated for days every term.',
        afterTitle: 'Real-Time M-Pesa Fee Tracking',
        afterDesc: 'Parents pay via Paybill using the admission number. Ledgers update in under a second and SMS receipts fire automatically.',
    },
    {
        beforeTitle: 'Days Lost Computing Report Cards',
        beforeDesc: 'Teachers compile CBC rubrics and exam marks in spreadsheets — errors creep in and parents lose confidence.',
        afterTitle: 'Enter Marks Once. Publish Everything.',
        afterDesc: 'Full CBC, KCSE, and TVET grading computes totals, ranks, and school-branded report cards in one click.',
    },
    {
        beforeTitle: 'Payroll & Statutory Stress',
        beforeDesc: 'Salaries calculated by hand with scattered NHIF, NSSF, Housing Levy, and PAYE documentation at audit time.',
        afterTitle: 'Auditor-Ready Kenyan Payroll',
        afterDesc: 'Auto-calculate statutory deductions, generate employee payslips, and export KRA P10 returns in seconds.',
    },
    {
        beforeTitle: 'Zero Real-Time Leadership Visibility',
        beforeDesc: 'Directors and principals wait until end-of-term to discover fee arrears, cashflow gaps, or stream dips.',
        afterTitle: 'Live Executive & Principal Dashboard',
        afterDesc: 'Monitor collections, arrears by class, procurement spend, and academic progress live from any device.',
    },
]

const ROLE_CARDS = [
    {
        icon: BarChart3,
        role: 'Director & Owner',
        desc: 'Track real-time fee collections, arrears aging, and net cashflow across campuses without waiting for end-of-month spreadsheets.',
        outcome: 'Zero blind spots',
    },
    {
        icon: GraduationCap,
        role: 'Principal & Dean',
        desc: 'Oversee CBC, KCSE, and TVET assessments, teacher mark entry, discipline logs, and branded report cards from one screen.',
        outcome: 'Academic rigor, zero chase',
    },
    {
        icon: CreditCard,
        role: 'Bursar & Accounts',
        desc: 'Eliminate manual M-Pesa matching, control supplier LPOs against budgets, and run compliant NHIF/NSSF/PAYE payroll in minutes.',
        outcome: '72 hrs → 45 min recon',
    },
    {
        icon: Users,
        role: 'Parents & Guardians',
        desc: 'Receive instant SMS confirmation the moment M-Pesa clears, view transparent fee statements, and track learner progress.',
        outcome: 'Total parent trust',
    },
]

const MODULES = [
    {
        id: 'fees',
        tab: 'Fee & M-Pesa',
        icon: CreditCard,
        tag: 'Zero Manual Entry',
        title: 'Fee collection that reconciles itself.',
        desc: 'Parents pay via M-Pesa Paybill or Bank EFT. Receipts generate instantly, student balances update automatically, and arrears reminders go out on schedule.',
        features: [
            'M-Pesa Paybill & Till integration with instant Daraja reconciliation',
            'Automated SMS receipts and term fee statements to parents',
            'Arrears tracking by class/stream with configurable reminders',
            'Flexible fee structures for tuition, boarding, transport & bursaries',
        ],
        stats: [
            { v: 'KES 4.82M', l: 'Collected' },
            { v: '99.8%', l: 'Auto-Matched' },
            { v: '0.4s', l: 'SMS Receipt' },
        ],
        bars: [
            { label: 'Form 1 / Grade 7', pct: 94 },
            { label: 'Form 2 / Grade 8', pct: 86 },
            { label: 'Form 3 / Grade 9', pct: 91 },
            { label: 'Form 4 / TVET Cohort', pct: 97 },
        ],
    },
    {
        id: 'students',
        tab: 'Student Records',
        icon: Users,
        tag: 'Full Learner Lifecycle',
        title: 'Every learner. Every record. One profile.',
        desc: 'From digital admission to graduation, keep academics, attendance, health notes, discipline logs, and guardian contacts unified with role-based permissions.',
        features: [
            'Digital admissions with birth certificate & transfer uploads',
            'Annual class promotion, stream allocation & alumni archive',
            'Attendance, discipline & pastoral care tracking',
            'Parent portal with real-time fee and academic visibility',
        ],
        stats: [
            { v: '1,240', l: 'Learners' },
            { v: '32', l: 'Streams' },
            { v: '100%', l: 'Paperless' },
        ],
        bars: [
            { label: 'Early Years (PP1–PP2)', pct: 90 },
            { label: 'Lower & Upper Primary', pct: 95 },
            { label: 'Junior Secondary', pct: 88 },
            { label: 'Senior / TVET', pct: 84 },
        ],
    },
    {
        id: 'exams',
        tab: 'Exams & CBC',
        icon: FileText,
        tag: 'CBC, KCSE & TVET',
        title: 'Enter marks once. Publish branded reports.',
        desc: 'Purpose-built for Kenyan and East African curricula — supporting CBC competency rubrics, 8-4-4 / KCSE grading, IGCSE, and TVET modular assessments.',
        features: [
            'CBC formative & summative rubrics aligned to KNEC strands',
            'Automatic stream ranking, mean scores & subject analytics',
            'School-branded printable & digital report cards in one click',
            'Exam timetables, invigilator rosters & mark-entry audit logs',
        ],
        stats: [
            { v: '428', l: 'Report Cards' },
            { v: 'CBC', l: 'KNEC Aligned' },
            { v: '< 1 min', l: 'Bulk Publish' },
        ],
        bars: [
            { label: 'Mathematics & STEM', pct: 89 },
            { label: 'Languages & Literacy', pct: 92 },
            { label: 'Sciences & Practicals', pct: 85 },
            { label: 'Pre-Technical & TVET', pct: 94 },
        ],
    },
    {
        id: 'hr',
        tab: 'HR & Payroll',
        icon: Briefcase,
        tag: 'Kenyan Statutory Ready',
        title: 'Payroll that passes every audit.',
        desc: 'Process teaching and non-teaching payroll with NHIF, NSSF, Housing Levy, and PAYE calculated automatically — plus one-click KRA P10 exports.',
        features: [
            'Auto-calculated NHIF, NSSF, Housing Levy & PAYE deductions',
            'One-click KRA P10 returns, bank schedules & PDF payslips',
            'Staff leave balances, approvals & contract renewals',
            'TSC / staff file management and performance appraisals',
        ],
        stats: [
            { v: '86', l: 'Staff' },
            { v: '100%', l: 'Statutory OK' },
            { v: 'P10', l: 'Export Ready' },
        ],
        bars: [
            { label: 'Teaching Faculty', pct: 74 },
            { label: 'Administration', pct: 16 },
            { label: 'Support & Operations', pct: 10 },
            { label: 'Statutory Compliance', pct: 100 },
        ],
    },
    {
        id: 'finance',
        tab: 'Finance & Ledger',
        icon: BarChart3,
        tag: 'Real-Time General Ledger',
        title: 'Board-ready financial clarity every day.',
        desc: 'Every fee receipt, supplier voucher, and payroll run posts straight to a double-entry general ledger — giving directors and boards live income, expenditure, and cashflow.',
        features: [
            'Double-entry chart of accounts tailored for schools & colleges',
            'Term, annual & departmental income and expenditure reports',
            'Cashbook, bank & M-Pesa settlement reconciliation',
            'Budget vs. actual variance tracking for board reviews',
        ],
        stats: [
            { v: '+34%', l: 'Collection Lift' },
            { v: '0', l: 'Unmatched' },
            { v: 'Live', l: 'Trial Balance' },
        ],
        bars: [
            { label: 'Tuition & Boarding Fees', pct: 82 },
            { label: 'Transport & Activities', pct: 68 },
            { label: 'Budget Discipline', pct: 93 },
            { label: 'Audit Readiness', pct: 100 },
        ],
    },
    {
        id: 'procurement',
        tab: 'Procurement & Stores',
        icon: Globe,
        tag: 'Zero Leakage',
        title: 'Account for every shilling spent.',
        desc: 'Raise LPOs, enforce principal sign-off limits, manage kitchen and stationery stores, and reconcile supplier invoices against approved term budgets.',
        features: [
            'Digital LPO creation with tiered approval workflows',
            'Verified supplier register with payment history',
            'Kitchen, lab & stationery store stock with reorder alerts',
            'Goods received notes (GRN) matched to invoices before payout',
        ],
        stats: [
            { v: '240', l: 'LPOs Tracked' },
            { v: '32', l: 'Suppliers' },
            { v: '100%', l: 'GRN Matched' },
        ],
        bars: [
            { label: 'Kitchen & Boarding Stores', pct: 88 },
            { label: 'Stationery & Print', pct: 79 },
            { label: 'Lab & ICT Equipment', pct: 91 },
            { label: 'Budget Adherence', pct: 96 },
        ],
    },
]

const INSTITUTION_TYPES = [
    { icon: School, label: 'Private Primary Schools' },
    { icon: GraduationCap, label: 'Secondary Schools' },
    { icon: Globe, label: 'International Schools' },
    { icon: BookOpen, label: 'Faith-Based Schools' },
    { icon: Building2, label: 'TVETs & Colleges' },
]

const INCLUDED_FEATURES = [
    'All 6 Integrated Modules Included',
    'Zero-Manual-Entry M-Pesa Paybill Sync',
    'Unlimited Staff & Teacher Accounts',
    'Automatic Daily Cloud Backups',
    'On-Site Setup & Staff Training in 24 Hours',
    'Kenya-Based WhatsApp & Phone Support',
]

const FahariAcademia = () => {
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
                title="Fahari Academia — School & College Management System for East Africa"
                description="The complete institutional OS for Kenyan and East African schools, TVETs, and colleges. M-Pesa fee reconciliation, CBC & KCSE report cards, HR, payroll, and procurement. Start a 14-day free trial."
                path="/fahari-academia"
            />

            {/* 1. HERO SECTION */}
            <section className="fa-hero" aria-labelledby="academia-hero-heading">
                <div className="rss-hero-grid" aria-hidden="true" />
                <div className="fa-hero-glow" aria-hidden="true" />

                <div className="fa-container fa-hero-split">
                    <div className="fa-hero-copy">
                        <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                            <span className="rss-eyebrow-dot" aria-hidden="true" />
                            Fahari Academia · Schools, TVETs &amp; Colleges
                        </Motion.span>

                        <Motion.h1 id="academia-hero-heading" className="fa-hero-title" {...fadeUp(0.1)}>
                            Your school deserves to run with{' '}
                            <span className="fa-accent">clarity, calm, and pride.</span>
                        </Motion.h1>

                        <Motion.p className="fa-hero-sub" {...fadeUp(0.16)}>
                            The complete institutional operating system built for East African schools, TVETs, and colleges — uniting M-Pesa fee collection, CBC &amp; KCSE assessments, statutory payroll, procurement, and live leadership visibility in one login.
                        </Motion.p>

                        <Motion.div className="fa-hero-actions" {...fadeUp(0.22)}>
                            <Link to="/get-quote?service=Academic ERP" className="rss-btn-primary">
                                Book a Free Demo <ArrowRight size={17} />
                            </Link>
                            <Link to="/get-quote?service=Academic ERP" className="rss-btn-secondary">
                                Start 14-Day Free Trial
                            </Link>
                        </Motion.div>

                        <Motion.div className="fa-hero-pills" {...fadeUp(0.28)}>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> M-Pesa Paybill Native
                            </span>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> CBC, KCSE &amp; TVET Ready
                            </span>
                            <span className="rss-trust-pill">
                                <CheckCircle2 size={14} aria-hidden="true" /> Live in 24 Hours
                            </span>
                        </Motion.div>
                    </div>

                    {/* Interactive Live Console Preview */}
                    <Motion.div className="fa-console-card" {...fadeUp(0.24)}>
                        <header className="rss-ui-card-header">
                            <div className="rss-ui-card-title-group">
                                <div className="rss-window-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                                <span className="rss-ui-card-title">Greenwood Academia · Live Console</span>
                            </div>
                            <span className="rss-live-tag">
                                <span className="rss-live-tag-dot" aria-hidden="true" />
                                M-Pesa Live
                            </span>
                        </header>

                        <div className="rss-workspace-viewbar">
                            <div className="rss-view-tabs" role="tablist" aria-label="Academia console views">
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
                            <span className="rss-ledger-meta">PAYBILL #402188</span>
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

            {/* 2. THE REALITY — PAIN VS CLARITY */}
            <section className="fa-section fa-section--alt" aria-labelledby="academia-reality-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">The Reality</span>
                        <h2 id="academia-reality-heading" className="fa-section-title">
                            Stop managing chaos. Start leading growth.
                        </h2>
                        <p className="fa-section-sub">
                            Too many East African schools and colleges still run fees on paper, exams on spreadsheets, and payroll by hand — losing revenue and hours every single term.
                        </p>
                    </Motion.div>

                    <Motion.blockquote className="fa-anchor-quote" {...revealOnScroll(0.06)}>
                        <p>
                            “This is not a people problem. Your bursar is working hard. Your principal is stretched thin. The problem is the <strong>infrastructure</strong> they are working with.”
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
            <section className="fa-section fa-section--deep" aria-labelledby="academia-roles-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">One Platform · Four Roles</span>
                        <h2 id="academia-roles-heading" className="fa-section-title">
                            Built for every person who keeps your school running.
                        </h2>
                        <p className="fa-section-sub">
                            Every stakeholder gets the exact view they need — connected in real time, with strict role-based controls.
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

            {/* 4. SIX INTEGRATED MODULES */}
            <section className="fa-section fa-section--alt" aria-labelledby="academia-modules-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">6 Integrated Modules</span>
                        <h2 id="academia-modules-heading" className="fa-section-title">
                            Everything your institution needs. <span className="fa-accent">In one login.</span>
                        </h2>
                        <p className="fa-section-sub">
                            No more juggling disconnected apps, spreadsheets, and paper registers. Every department speaks to every other department live.
                        </p>
                    </Motion.div>

                    <div className="fa-mod-tabs" role="tablist" aria-label="Fahari Academia modules">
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
                                            layoutId={prefersReducedMotion ? undefined : 'fa-active-module-pill'}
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
                                    <Link to="/get-quote?service=Academic ERP" className="rss-btn-primary">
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
                                            <div className="rss-workspace-name">Fahari Academia · {activeMod.tab}</div>
                                            <div className="rss-workspace-env">LIVE TELEMETRY</div>
                                        </div>
                                    </div>
                                    <span className="rss-live-tag">
                                        <span className="rss-live-tag-dot" aria-hidden="true" />
                                        1 Day Go-Live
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
                            <span className="rss-impact-label">Schools &amp; Colleges Live</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">24 hrs</span>
                            <span className="rss-impact-label">Setup &amp; Staff Training</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">CBC &amp; KCSE</span>
                            <span className="rss-impact-label">+ TVET &amp; IGCSE Ready</span>
                        </div>
                        <div className="rss-impact-cell">
                            <span className="rss-impact-value">EN &amp; SW</span>
                            <span className="rss-impact-label">Local Kenya Support</span>
                        </div>
                    </Motion.div>
                </div>
            </section>

            {/* 5. WHO IT'S FOR & TRANSPARENT PRICING */}
            <section className="fa-section fa-section--deep" aria-labelledby="academia-pricing-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Simple, Transparent Pricing</span>
                        <h2 id="academia-pricing-heading" className="fa-section-title">
                            Built for every school, TVET, and college.
                        </h2>
                        <p className="fa-section-sub">
                            No hidden fees. No upfront hardware costs. Every institution gets the full platform scaled fairly to student enrollment.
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
                                Scaled to Enrollment
                            </span>
                            <h3>Enterprise-grade ERP, priced for your actual student body.</h3>
                            <p>
                                You should never have to compromise on financial control or CBC reporting because of your school&apos;s size. Start with a 14-day free trial and see every module live with your own data.
                            </p>
                            <div className="fa-hero-actions" style={{ marginBottom: 0 }}>
                                <Link to="/get-quote?service=Academic ERP" className="rss-btn-primary">
                                    Request a Custom Quote <ArrowRight size={16} />
                                </Link>
                                <Link to="/get-quote?service=Academic ERP" className="rss-btn-secondary">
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
                                * One-time onboarding &amp; historical data migration applies based on institution size. Multi-campus pricing available.
                            </div>
                        </div>
                    </Motion.div>
                </div>
            </section>

            {/* 6. FINAL CTA */}
            <section className="rss-cta-section" aria-labelledby="academia-cta-heading">
                <div className="rss-cta-container">
                    <Motion.div className="rss-cta-card" {...revealOnScroll(0)}>
                        <div className="rss-cta-glow" aria-hidden="true" />
                        <div className="rss-cta-inner">
                            <span className="rss-eyebrow">
                                <span className="rss-eyebrow-dot" aria-hidden="true" />
                                20-Min On-Site Demo · 14-Day Free Trial
                            </span>
                            <h2 id="academia-cta-heading" className="rss-cta-title">
                                See what your school looks like on Fahari Academia.
                            </h2>
                            <p className="rss-cta-subtitle">
                                Book a free 20-minute demo. We come to your campus. No commitment. No pressure. Start with a 14-day free trial.
                            </p>
                            <div className="rss-cta-actions">
                                <Link to="/get-quote?service=Academic ERP" className="rss-btn-primary">
                                    Book Your Free Demo <ArrowRight size={17} />
                                </Link>
                                <a href="tel:+254759437978" className="rss-btn-secondary">
                                    <Phone size={16} aria-hidden="true" /> Call: +254 759 437 978
                                </a>
                                <a
                                    href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20learn%20more%20about%20Fahari%20Academia."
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

export default FahariAcademia
