import { useState } from 'react'
import {
    ArrowRight,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    GraduationCap,
    Landmark,
    ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const SHOWCASE_MODULES = [
    {
        id: 'schools',
        tabLabel: 'Schools & TVET',
        icon: GraduationCap,
        productBadge: 'Fahari Academia · Education OS',
        title: 'Fees, CBC assessments, and parent communication in one ledger.',
        description:
            'Eliminate manual M-Pesa statement reconciliation and scattered spreadsheets. Every payment posts directly to the student ledger and dispatches an instant SMS receipt.',
        route: '/fahari-academia',
        routeLabel: 'Explore Fahari Academia',
        workspaceName: 'Greenwood Academia · Term 2 Console',
        workspaceEnv: 'PAYBILL #402188',
        compliance: ['M-Pesa Daraja API', 'CBC / KNEC Compliant', 'NHIF / NSSF Payroll', 'Parent SMS Alerts'],
        workflow: [
            {
                step: '01',
                viewTab: 'Fee Ledger',
                title: 'Instant M-Pesa Paybill Reconciliation',
                detail: 'Parents pay via admission number; balances update in under a second with automated SMS receipts.',
                statusNote: 'Daraja C2B Webhook active · Last sync 2s ago',
                kpis: [
                    { label: 'Term Collection', value: 'KES 4.82M', sub: '92.4% collected' },
                    { label: 'Auto-Matched', value: '1,184', sub: 'M-Pesa receipts' },
                    { label: 'SMS Receipts', value: '0.4s', sub: 'Avg dispatch' },
                ],
                viewType: 'ledger',
                panelTitle: 'Live Fee & Arrears Stream',
                panelMeta: 'Term 2 · 428 Students',
                rows: [
                    {
                        primary: 'Mwangi Kamau — Grade 4 Blue',
                        secondary: 'M-Pesa Ref: SGL84K29P · Auto-receipted',
                        amount: 'KES 24,500',
                        status: 'M-Pesa Paid',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Amina Yusuf — Grade 6 East',
                        secondary: 'Term 2 Tuition · Balance reminder queued',
                        amount: 'KES 4,500',
                        status: 'Pending',
                        tone: 'amber',
                    },
                    {
                        primary: 'Otieno Ochieng — Grade 3 West',
                        secondary: 'Transport & Tuition · Full term settled',
                        amount: 'KES 31,000',
                        status: 'Cleared',
                        tone: 'sky',
                    },
                    {
                        primary: 'Faith Wambui — Form 2 North',
                        secondary: 'Boarding & Lab Levy · Bank EFT matched',
                        amount: 'KES 42,000',
                        status: 'Cleared',
                        tone: 'emerald',
                    },
                ],
            },
            {
                step: '02',
                viewTab: 'CBC Analytics',
                title: 'CBC, KCSE & TVET Competency Tracking',
                detail: 'Teachers capture formative rubrics and term exams from mobile or desktop with automated report cards.',
                statusNote: 'CBC Rubric Engine · 18 streams synced',
                kpis: [
                    { label: 'CBC Readiness', value: '100%', sub: 'KNEC format ready' },
                    { label: 'Mean Rubric', value: '3.6 / 4', sub: 'Exceeding exp.' },
                    { label: 'Report Cards', value: '428', sub: 'Ready to publish' },
                ],
                viewType: 'chart',
                panelTitle: 'Stream Competency Mastery (Term 2)',
                panelMeta: 'CBC & KCSE Telemetry',
                bars: [
                    { label: 'Grade 4 Blue — Mathematics & STEM', meta: '94% Mastery', pct: 94, tone: 'emerald' },
                    { label: 'Grade 6 East — Languages & Literacy', meta: '88% Mastery', pct: 88, tone: 'sky' },
                    { label: 'Junior Sec G8 — Pre-Technical Studies', meta: '91% Mastery', pct: 91, tone: 'emerald' },
                    { label: 'Form 2 North — Sciences & Practicals', meta: '83% Mastery', pct: 83, tone: 'orange' },
                ],
            },
            {
                step: '03',
                viewTab: 'Bursar & Payroll',
                title: 'Bursar Controls & Statutory Payroll',
                detail: 'Track arrears by stream, approve supplier vouchers, and run NHIF, NSSF, and PAYE in one click.',
                statusNote: 'Bursar Audit Trail · Zero unreconciled entries',
                kpis: [
                    { label: 'Staff Payroll', value: 'KES 1.48M', sub: '38 teachers & staff' },
                    { label: 'NHIF & NSSF', value: 'Filed', sub: 'Statutory verified' },
                    { label: 'Open Vouchers', value: '2', sub: 'Principal sign-off' },
                ],
                viewType: 'ledger',
                panelTitle: 'Bursar Vouchers & Statutory Schedule',
                panelMeta: 'Audit Locked · Term 2',
                rows: [
                    {
                        primary: 'Monthly Staff Payroll & PAYE',
                        secondary: '38 Staff · NHIF, NSSF & Housing Levy verified',
                        amount: 'KES 1,480,000',
                        status: 'Verified',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Highland Produce — Kitchen Supply',
                        secondary: 'Voucher #BV-314 · Verified by Bursar',
                        amount: 'KES 164,000',
                        status: 'Approved',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Kenya Power & Borehole Utility',
                        secondary: 'Auto-scheduled EFT · Due in 2 days',
                        amount: 'KES 48,200',
                        status: 'Scheduled',
                        tone: 'sky',
                    },
                ],
            },
        ],
    },
    {
        id: 'erp',
        tabLabel: 'SME & Nexus ERP',
        icon: Building2,
        productBadge: 'Fahari Nexus · Business ERP',
        title: 'Sales, multi-branch inventory, and LPO approvals without friction.',
        description:
            'Connect procurement, warehouse stock, invoicing, and payroll in one real-time workspace built for East African distributors, wholesalers, and growing enterprises.',
        route: '/fahari-nexus',
        routeLabel: 'Explore Fahari Nexus',
        workspaceName: 'Nexus ERP · Multi-Branch Operations',
        workspaceEnv: 'KRA eTIMS SYNCED',
        compliance: ['KRA eTIMS Ready', 'M-Pesa Till & Paybill', 'NHIF / NSSF / PAYE', 'Multi-Branch Sync'],
        workflow: [
            {
                step: '01',
                viewTab: 'LPO & Revenue',
                title: 'Procurement & Tiered LPO Approvals',
                detail: 'Raise purchase orders, enforce budget limits, and approve supplier invoices from any device.',
                statusNote: 'Approval Policy Engine · 2-tier sign-off active',
                kpis: [
                    { label: 'Monthly Revenue', value: 'KES 14.2M', sub: '+18.6% vs last mo' },
                    { label: 'Stock Health', value: '89.4%', sub: '3 branches live' },
                    { label: 'Pending LPOs', value: '4', sub: 'Awaiting sign-off' },
                ],
                viewType: 'ledger',
                panelTitle: 'Active Procurement & Revenue Queue',
                panelMeta: 'FY 2026 · Nairobi HQ',
                rows: [
                    {
                        primary: 'Safari Bakers Ltd — LPO #208',
                        secondary: 'Raw Materials · Approved by Operations Lead',
                        amount: 'KES 248,000',
                        status: 'Approved',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Rift Distributors — INV #1142',
                        secondary: 'Wholesale Dispatch · Awaiting Finance Sign-off',
                        amount: 'KES 112,500',
                        status: 'Pending',
                        tone: 'amber',
                    },
                    {
                        primary: 'Mombasa Coastal Hardware',
                        secondary: 'eTIMS Fiscal Receipt #KR-88412 · Paid via Paybill',
                        amount: 'KES 386,000',
                        status: 'Synced',
                        tone: 'sky',
                    },
                    {
                        primary: 'Monthly Statutory Payroll Run',
                        secondary: '42 Staff · PAYE, NHIF & NSSF schedules verified',
                        amount: 'KES 1,840,000',
                        status: 'Verified',
                        tone: 'emerald',
                    },
                ],
            },
            {
                step: '02',
                viewTab: 'Branch Stock',
                title: 'Real-Time Multi-Branch Inventory',
                detail: 'Auto-deduct stock on invoice issuance with low-stock alerts and inter-branch transfer logs.',
                statusNote: 'Nairobi, Nakuru & Eldoret depots synchronized',
                kpis: [
                    { label: 'Stock Value', value: 'KES 22.8M', sub: '3,410 active SKUs' },
                    { label: 'Fill Rate', value: '96.4%', sub: 'Same-day dispatch' },
                    { label: 'Low Stock', value: '6 SKUs', sub: 'Auto-LPO ready' },
                ],
                viewType: 'chart',
                panelTitle: 'Warehouse Capacity & Stock Health',
                panelMeta: 'Live Depot Telemetry',
                bars: [
                    { label: 'Nairobi Industrial Area HQ', meta: '92% Stocked · 1,420 SKUs', pct: 92, tone: 'emerald' },
                    { label: 'Nakuru Wholesale Depot', meta: '86% Stocked · 1,080 SKUs', pct: 86, tone: 'orange' },
                    { label: 'Eldoret Rift Distribution Hub', meta: '79% Stocked · 910 SKUs', pct: 79, tone: 'sky' },
                    { label: 'Inter-Branch Transit Manifest', meta: '95% On-Time SLA', pct: 95, tone: 'emerald' },
                ],
            },
            {
                step: '03',
                viewTab: 'eTIMS & Payroll',
                title: 'KRA eTIMS Invoicing & Statutory Payroll',
                detail: 'Generate tax-compliant invoices and process staff payroll with NHIF, NSSF, Housing Levy, and PAYE.',
                statusNote: 'KRA eTIMS Gateway · 100% fiscal receipts transmitted',
                kpis: [
                    { label: 'eTIMS Synced', value: '1,042', sub: 'Zero rejected CU' },
                    { label: 'VAT Output', value: 'KES 2.27M', sub: 'iTax CSV ready' },
                    { label: 'Payroll Run', value: '42 Staff', sub: 'Statutory cleared' },
                ],
                viewType: 'ledger',
                panelTitle: 'Fiscal Receipts & Statutory Filings',
                panelMeta: 'KRA eTIMS & Payroll',
                rows: [
                    {
                        primary: 'eTIMS Batch #418 — Wholesale',
                        secondary: '48 Fiscal Invoices · Control Unit QR stamped',
                        amount: 'KES 3,120,000',
                        status: 'Synced',
                        tone: 'sky',
                    },
                    {
                        primary: 'PAYE, NHIF & NSSF Remittance',
                        secondary: '42 Employees · Bank & iTax schedules exported',
                        amount: 'KES 512,400',
                        status: 'Verified',
                        tone: 'emerald',
                    },
                    {
                        primary: 'VAT Monthly Return Pack',
                        secondary: 'Input/Output reconciled against supplier eTIMS',
                        amount: 'KES 418,900',
                        status: 'Ready',
                        tone: 'emerald',
                    },
                ],
            },
        ],
    },
    {
        id: 'sacco',
        tabLabel: 'SACCO & Finance',
        icon: Landmark,
        productBadge: 'Fahari Ledger · SACCO Core',
        title: 'Member deposits, loan books, and SASRA audit trails with total clarity.',
        description:
            'Give credit committees and members transparent, double-entry accounting with automated M-Pesa C2B collections, B2C loan disbursements, and instant dividend calculations.',
        route: '/fahari-ledger',
        routeLabel: 'Explore Fahari Ledger',
        workspaceName: 'Umoja SACCO · Member & Loan Core',
        workspaceEnv: 'SASRA COMPLIANT',
        compliance: ['M-Pesa C2B & B2C', 'SASRA Reporting Ready', 'Double-Entry Ledger', 'Member Self-Service'],
        workflow: [
            {
                step: '01',
                viewTab: 'Member Ledger',
                title: 'Automated Member Contributions & Shares',
                detail: 'Reconcile monthly check-offs and M-Pesa deposits straight into member savings and share capital ledgers.',
                statusNote: 'Member Ledger · Double-entry balanced to the cent',
                kpis: [
                    { label: 'Member Deposits', value: 'KES 48.6M', sub: '1,240 active members' },
                    { label: 'Performing Book', value: '96.2%', sub: '3.8% PAR > 30d' },
                    { label: 'B2C Payouts', value: '< 15s', sub: 'M-Pesa disbursement' },
                ],
                viewType: 'ledger',
                panelTitle: 'Member Ledger & Disbursement Feed',
                panelMeta: '1,240 Members · Audit Locked',
                rows: [
                    {
                        primary: 'Wanjiku Njoroge — Member #0418',
                        secondary: 'Monthly Share Deposit · M-Pesa C2B Matched',
                        amount: 'KES 25,000',
                        status: 'Posted',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Juma Hassan — Dev Loan #412',
                        secondary: 'Approved by Credit Committee · B2C Disbursed',
                        amount: 'KES 180,000',
                        status: 'M-Pesa B2C',
                        tone: 'sky',
                    },
                    {
                        primary: 'Grace Mutua — Member #0892',
                        secondary: 'Annual Dividend Credit · 11.5% Rebate Applied',
                        amount: 'KES 14,200',
                        status: 'Cleared',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Peter Kipchoge — Emergency Loan',
                        secondary: 'Guarantor Verification (2 of 3 confirmed)',
                        amount: 'KES 65,000',
                        status: 'In Review',
                        tone: 'amber',
                    },
                ],
            },
            {
                step: '02',
                viewTab: 'Loan Book',
                title: 'Loan Origination, Guarantors & B2C Payout',
                detail: 'Verify guarantor limits automatically, run credit committee approvals, and disburse via M-Pesa B2C.',
                statusNote: 'Guarantor Lock Engine · 14 active loan products',
                kpis: [
                    { label: 'Active Loans', value: 'KES 39.2M', sub: '312 active facilities' },
                    { label: 'Recovery Rate', value: '96.2%', sub: 'On-time repayments' },
                    { label: 'Avg Approval', value: '4 mins', sub: 'Auto guarantor check' },
                ],
                viewType: 'chart',
                panelTitle: 'Loan Portfolio Recovery by Product',
                panelMeta: 'Credit Committee Telemetry',
                bars: [
                    { label: 'Development Loans (36 mo)', meta: '97% Performing · KES 22.4M', pct: 97, tone: 'emerald' },
                    { label: 'Emergency Instant B2C Loans', meta: '95% Performing · KES 8.1M', pct: 95, tone: 'sky' },
                    { label: 'School Fees & Education Loans', meta: '98% Performing · KES 5.6M', pct: 98, tone: 'emerald' },
                    { label: 'Asset & Biashara Financing', meta: '91% Performing · KES 3.1M', pct: 91, tone: 'orange' },
                ],
            },
            {
                step: '03',
                viewTab: 'SASRA Pack',
                title: 'SASRA Returns & Dividend Distribution',
                detail: 'Generate regulatory liquidity ratios, trial balances, and annual member dividend postings in minutes.',
                statusNote: 'SASRA Statutory Pack · Ready for quarterly filing',
                kpis: [
                    { label: 'Liquidity Ratio', value: '24.8%', sub: 'Min 15% required' },
                    { label: 'Core Capital', value: '14.2%', sub: 'SASRA compliant' },
                    { label: 'Dividend Rate', value: '11.5%', sub: 'Auto-calculated' },
                ],
                viewType: 'ledger',
                panelTitle: 'Regulatory Returns & Annual Rebates',
                panelMeta: 'SASRA Form 1–4 Ready',
                rows: [
                    {
                        primary: 'SASRA Liquidity & Capital Return',
                        secondary: 'Q2 Statutory Schedule · Trial Balance Verified',
                        amount: '24.8% Ratio',
                        status: 'Compliant',
                        tone: 'emerald',
                    },
                    {
                        primary: 'Annual Member Dividend Run',
                        secondary: '1,240 Member Statements · Pro-rata share rebates',
                        amount: 'KES 5,589,000',
                        status: 'Ready',
                        tone: 'sky',
                    },
                    {
                        primary: 'External Audit General Ledger',
                        secondary: 'Immutable journal entries · Zero variance',
                        amount: 'Balanced',
                        status: 'Audit Locked',
                        tone: 'emerald',
                    },
                ],
            },
        ],
    },
]

const Services = () => {
    const [activeTabId, setActiveTabId] = useState('schools')
    const [tabDirection, setTabDirection] = useState(1)
    const [selectedStepIdx, setSelectedStepIdx] = useState(0)
    const prefersReducedMotion = useReducedMotion()

    const activeIndex = SHOWCASE_MODULES.findIndex((item) => item.id === activeTabId)
    const activeModule = SHOWCASE_MODULES[activeIndex] || SHOWCASE_MODULES[0]
    const activeWorkflowStep = activeModule.workflow[selectedStepIdx] || activeModule.workflow[0]

    // The two recessed background windows peeking behind the active window
    const backMidModule = SHOWCASE_MODULES[(activeIndex + 1) % SHOWCASE_MODULES.length]
    const backFarModule = SHOWCASE_MODULES[(activeIndex + 2) % SHOWCASE_MODULES.length]

    const handleTabChange = (id) => {
        if (id === activeTabId) return
        const prevIdx = SHOWCASE_MODULES.findIndex((item) => item.id === activeTabId)
        const nextIdx = SHOWCASE_MODULES.findIndex((item) => item.id === id)
        setTabDirection(nextIdx >= prevIdx ? 1 : -1)
        setActiveTabId(id)
        setSelectedStepIdx(0)
    }

    const revealOnScroll = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 12 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.15 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section id="services" className="rss-showcase" aria-labelledby="showcase-heading">
            <div className="rss-showcase-glow" aria-hidden="true" />

            <div className="rss-showcase-container">
                <Motion.div className="rss-showcase-header" {...revealOnScroll(0)}>
                    <div className="rss-showcase-heading-wrap">
                        <span className="rss-section-kicker">Interactive Product Showcase</span>
                        <h2 id="showcase-heading" className="rss-showcase-title">
                            One unified operating system. Built for every East African workflow.
                        </h2>
                        <p className="rss-showcase-subtitle">
                            Inspect how Fahari powers daily collections, statutory compliance, and real-time reporting across schools, SMEs, and SACCOs.
                        </p>
                    </div>

                    <Link to="/products-services" className="rss-link-inline">
                        Explore Full Ecosystem <ArrowUpRight size={16} />
                    </Link>
                </Motion.div>

                {/* Domain Switcher Tabs */}
                <Motion.div
                    className="rss-tab-bar"
                    role="tablist"
                    aria-label="Fahari product modules"
                    {...revealOnScroll(0.08)}
                >
                    {SHOWCASE_MODULES.map((mod) => {
                        const Icon = mod.icon
                        const isActive = mod.id === activeTabId
                        return (
                            <button
                                key={mod.id}
                                type="button"
                                role="tab"
                                id={`tab-${mod.id}`}
                                aria-selected={isActive}
                                aria-controls={`panel-${mod.id}`}
                                className={`rss-tab-btn ${isActive ? 'is-active' : ''}`}
                                onClick={() => handleTabChange(mod.id)}
                            >
                                {isActive && (
                                    <Motion.span
                                        layoutId={prefersReducedMotion ? undefined : 'rss-active-tab-pill'}
                                        className="rss-tab-active-bg"
                                        transition={{ duration: 0.26, ease: EASE_ENTERPRISE }}
                                    />
                                )}
                                <Icon size={17} aria-hidden="true" />
                                <span>{mod.tabLabel}</span>
                            </button>
                        )
                    })}
                </Motion.div>

                {/* Interactive Split Showcase */}
                <div className="rss-showcase-grid">
                    {/* Left Column: Workflow & Compliance */}
                    <AnimatePresence mode="wait">
                        <Motion.div
                            key={`info-${activeModule.id}`}
                            id={`panel-${activeModule.id}`}
                            role="tabpanel"
                            aria-labelledby={`tab-${activeModule.id}`}
                            className="rss-showcase-info"
                            initial={prefersReducedMotion ? false : { opacity: 0, x: tabDirection * 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, x: tabDirection * -10 }}
                            transition={{ duration: 0.28, ease: EASE_ENTERPRISE }}
                        >
                            <div>
                                <span className="rss-domain-badge">{activeModule.productBadge}</span>
                                <h3 className="rss-domain-title">{activeModule.title}</h3>
                                <p className="rss-domain-desc">{activeModule.description}</p>
                            </div>

                            <div className="rss-workflow-steps" role="list" aria-label="Operational workflow steps">
                                {activeModule.workflow.map((item, idx) => {
                                    const isSelected = idx === selectedStepIdx
                                    return (
                                        <button
                                            key={item.step}
                                            type="button"
                                            className={`rss-workflow-step ${isSelected ? 'is-selected' : ''}`}
                                            onClick={() => setSelectedStepIdx(idx)}
                                            aria-pressed={isSelected}
                                        >
                                            <span className="rss-step-num">{item.step}</span>
                                            <span>
                                                <span className="rss-step-title">{item.title}</span>
                                                <span className="rss-step-detail">{item.detail}</span>
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="rss-compliance-strip" aria-label="Compliance and integrations">
                                {activeModule.compliance.map((badge) => (
                                    <span key={badge} className="rss-compliance-chip">
                                        <CheckCircle2 size={14} aria-hidden="true" />
                                        <span>{badge}</span>
                                    </span>
                                ))}
                            </div>

                            <div className="rss-domain-footer">
                                <Link to="/get-quote" className="rss-btn-primary">
                                    Book a Live Demo <ArrowRight size={16} />
                                </Link>
                                <Link to={activeModule.route} className="rss-link-inline">
                                    {activeModule.routeLabel} <ArrowUpRight size={15} />
                                </Link>
                            </div>
                        </Motion.div>
                    </AnimatePresence>

                    {/* Right Column: Stacked App-Window Depth + Multi-View Dashboard */}
                    <div className="rss-window-stack">
                        {/* Far Background Window — clickable to bring forward */}
                        <button
                            type="button"
                            className="rss-window-back rss-window-back--far"
                            onClick={() => handleTabChange(backFarModule.id)}
                            aria-label={`Switch to ${backFarModule.tabLabel} workspace`}
                        >
                            <div className="rss-ui-card-title-group">
                                <div className="rss-window-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                                <span className="rss-window-back-title">{backFarModule.workspaceName}</span>
                            </div>
                            <span className="rss-window-back-tag">{backFarModule.workspaceEnv}</span>
                        </button>

                        {/* Mid Background Window — clickable to bring forward */}
                        <button
                            type="button"
                            className="rss-window-back rss-window-back--mid"
                            onClick={() => handleTabChange(backMidModule.id)}
                            aria-label={`Switch to ${backMidModule.tabLabel} workspace`}
                        >
                            <div className="rss-ui-card-title-group">
                                <div className="rss-window-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </div>
                                <span className="rss-window-back-title">{backMidModule.workspaceName}</span>
                            </div>
                            <span className="rss-window-back-tag">{backMidModule.workspaceEnv}</span>
                        </button>

                        {/* Foreground Active Expanding Window */}
                        <AnimatePresence mode="wait">
                            <Motion.div
                                key={`window-${activeModule.id}`}
                                className="rss-workspace-panel"
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.965 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.975 }}
                                transition={{ duration: 0.34, ease: EASE_ENTERPRISE }}
                            >
                                <header className="rss-workspace-topbar">
                                    <div className="rss-workspace-brand">
                                        <div className="rss-window-dots" aria-hidden="true">
                                            <span />
                                            <span />
                                            <span />
                                        </div>
                                        <div>
                                            <div className="rss-workspace-name">{activeModule.workspaceName}</div>
                                            <div className="rss-workspace-env">{activeModule.workspaceEnv}</div>
                                        </div>
                                    </div>
                                    <span className="rss-live-tag">
                                        <span className="rss-live-tag-dot" aria-hidden="true" />
                                        1 Day Go-Live
                                    </span>
                                </header>

                                {/* Internal Screen State Switcher Bar */}
                                <div className="rss-workspace-viewbar">
                                    <div className="rss-view-tabs" role="tablist" aria-label="Dashboard screen views">
                                        {activeModule.workflow.map((step, idx) => (
                                            <button
                                                key={step.step}
                                                type="button"
                                                role="tab"
                                                aria-selected={idx === selectedStepIdx}
                                                className={`rss-view-tab ${idx === selectedStepIdx ? 'is-active' : ''}`}
                                                onClick={() => setSelectedStepIdx(idx)}
                                            >
                                                {step.viewTab}
                                            </button>
                                        ))}
                                    </div>
                                    <span className="rss-ledger-meta">{activeWorkflowStep.panelMeta}</span>
                                </div>

                                <AnimatePresence mode="wait">
                                    <Motion.div
                                        key={`${activeModule.id}-view-${activeWorkflowStep.step}`}
                                        className="rss-workspace-body"
                                        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                                        transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                                    >
                                        <div className="rss-kpi-grid">
                                            {activeWorkflowStep.kpis.map((kpi, idx) => (
                                                <Motion.div
                                                    key={kpi.label}
                                                    className="rss-kpi-box"
                                                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{
                                                        duration: 0.26,
                                                        delay: prefersReducedMotion ? 0 : idx * 0.04,
                                                        ease: EASE_ENTERPRISE,
                                                    }}
                                                >
                                                    <span className="rss-kpi-label">{kpi.label}</span>
                                                    <span className="rss-kpi-val">{kpi.value}</span>
                                                    <span className="rss-kpi-sub">{kpi.sub}</span>
                                                </Motion.div>
                                            ))}
                                        </div>

                                        <div className="rss-ledger-section">
                                            <div className="rss-ledger-header">
                                                <span className="rss-ledger-title">{activeWorkflowStep.panelTitle}</span>
                                                <span className="rss-ledger-meta">View {activeWorkflowStep.step}</span>
                                            </div>

                                            {activeWorkflowStep.viewType === 'chart' ? (
                                                <div className="rss-chart-list">
                                                    {activeWorkflowStep.bars.map((bar, idx) => (
                                                        <div key={bar.label} className="rss-chart-item">
                                                            <div className="rss-chart-item-head">
                                                                <span className="rss-chart-item-label">{bar.label}</span>
                                                                <span className="rss-chart-item-meta">{bar.meta}</span>
                                                            </div>
                                                            <div className="rss-chart-track">
                                                                <Motion.div
                                                                    className={`rss-chart-bar ${
                                                                        bar.tone === 'orange'
                                                                            ? 'rss-chart-bar--orange'
                                                                            : bar.tone === 'sky'
                                                                            ? 'rss-chart-bar--sky'
                                                                            : ''
                                                                    }`}
                                                                    style={{ width: `${bar.pct}%` }}
                                                                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                                                                    animate={{ scaleX: 1 }}
                                                                    transition={{
                                                                        duration: 0.45,
                                                                        delay: prefersReducedMotion ? 0 : 0.06 + idx * 0.06,
                                                                        ease: EASE_ENTERPRISE,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="rss-ledger-table">
                                                    {activeWorkflowStep.rows.map((row, idx) => (
                                                        <Motion.div
                                                            key={row.primary}
                                                            className="rss-ledger-row"
                                                            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{
                                                                duration: 0.24,
                                                                delay: prefersReducedMotion ? 0 : 0.04 + idx * 0.035,
                                                                ease: EASE_ENTERPRISE,
                                                            }}
                                                        >
                                                            <div>
                                                                <span className="rss-ledger-primary">{row.primary}</span>
                                                                <span className="rss-ledger-secondary">{row.secondary}</span>
                                                            </div>
                                                            <span className="rss-ledger-amount">{row.amount}</span>
                                                            <span className={`rss-pill rss-pill--${row.tone}`}>
                                                                {row.status}
                                                            </span>
                                                        </Motion.div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="rss-workspace-statusbar">
                                            <div className="rss-statusbar-left">
                                                <ShieldCheck size={16} aria-hidden="true" />
                                                <span>{activeWorkflowStep.statusNote}</span>
                                            </div>
                                            <span className="rss-statusbar-right">Step {activeWorkflowStep.step} Active</span>
                                        </div>
                                    </Motion.div>
                                </AnimatePresence>
                            </Motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Services
