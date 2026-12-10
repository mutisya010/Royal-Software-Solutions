import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
    AnimatePresence,
    motion as Motion,
    useReducedMotion,
} from 'framer-motion'

const TRUST_BADGES = [
    'M-Pesa Integrated',
    'CBC Compliant',
    'NHIF/NSSF Ready',
    '1 Day Go-Live',
]

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const HERO_WINDOWS = [
    {
        id: 'schools',
        sectorLabel: 'Schools and Colleges',
        shortName: 'Greenwood Academia',
        windowTitle: 'Greenwood Academia — Fees',
        liveBadge: 'M-Pesa Live',
        footerLeft: 'CBC & Parent SMS Sync',
        footerRight: '0.4s latency',
        views: [
            {
                id: 'fees',
                label: 'Fee Ledger',
                metricLabel: 'Term 2 Collection',
                metricValue: 'KES 1,245,000',
                metricDelta: '+14.2%',
                progressLabel: 'Fee Reconciliation',
                progressValue: '91.4%',
                progressPct: 91.4,
                progressTone: 'emerald',
                rows: [
                    { title: 'Mwangi Kamau', sub: 'Grade 4 Blue · Paybill #402188', pill: 'M-Pesa Paid', tone: 'emerald' },
                    { title: 'Amina Yusuf', sub: 'Grade 6 East · Balance KES 4,500', pill: 'Pending', tone: 'amber' },
                    { title: 'Otieno Ochieng', sub: 'Grade 3 West · Receipt #FA-904', pill: 'Cleared', tone: 'sky' },
                ],
            },
            {
                id: 'cbc',
                label: 'CBC & SMS',
                metricLabel: 'Parent Receipts Sent',
                metricValue: '1,184 SMS',
                metricDelta: '99.8% delivered',
                progressLabel: 'CBC Term 2 Rubrics',
                progressValue: '96.0%',
                progressPct: 96,
                progressTone: 'emerald',
                rows: [
                    { title: 'Grade 4–6 Formative Rubrics', sub: '18 Streams · KNEC Format Synced', pill: 'Verified', tone: 'emerald' },
                    { title: 'Auto Arrears Reminder Batch', sub: '42 Parents · Scheduled 08:00 EAT', pill: 'Queued', tone: 'sky' },
                    { title: 'Bursar Daily Cashbook', sub: 'M-Pesa + Bank EFT Auto-Matched', pill: 'Balanced', tone: 'emerald' },
                ],
            },
        ],
    },
    {
        id: 'saccos',
        sectorLabel: 'SACCOs',
        shortName: 'Umoja SACCO',
        windowTitle: 'Umoja SACCO — Member Ledger',
        liveBadge: 'SASRA Ready',
        footerLeft: 'Double-Entry Audit Trail',
        footerRight: '1,240 Members',
        views: [
            {
                id: 'deposits',
                label: 'Deposits',
                metricLabel: 'Member Deposits Pool',
                metricValue: 'KES 4,860,000',
                metricDelta: '96.2% PAR',
                progressLabel: 'Loan Recovery Rate',
                progressValue: '96.2%',
                progressPct: 96.2,
                progressTone: 'emerald',
                rows: [
                    { title: 'Wanjiku Njoroge', sub: 'Share Deposit · KES 25,000', pill: 'Posted', tone: 'emerald' },
                    { title: 'Juma Hassan', sub: 'Dev Loan #412 · KES 18,400', pill: 'M-Pesa B2C', tone: 'sky' },
                    { title: 'Grace Mutua', sub: 'Dividend Credit · KES 14,200', pill: 'Cleared', tone: 'emerald' },
                ],
            },
            {
                id: 'loans',
                label: 'Loan Book',
                metricLabel: 'Active Loan Portfolio',
                metricValue: 'KES 3,920,000',
                metricDelta: '14 Products',
                progressLabel: 'SASRA Liquidity Ratio',
                progressValue: '24.8%',
                progressPct: 84,
                progressTone: 'emerald',
                rows: [
                    { title: 'Development Loan #418', sub: '3 Guarantors Verified · Auto-Lock', pill: 'Approved', tone: 'emerald' },
                    { title: 'Emergency B2C Payout', sub: 'M-Pesa Disbursed in 11 seconds', pill: 'Settled', tone: 'sky' },
                    { title: 'Quarterly SASRA Pack', sub: 'Capital Adequacy & Trial Balance', pill: 'Ready', tone: 'emerald' },
                ],
            },
        ],
    },
    {
        id: 'businesses',
        sectorLabel: 'Businesses',
        shortName: 'Nexus ERP',
        windowTitle: 'Nexus ERP — SME Operations',
        liveBadge: 'eTIMS Ready',
        footerLeft: '3-Branch Stock Sync',
        footerRight: 'KRA eTIMS OK',
        views: [
            {
                id: 'ops',
                label: 'Revenue & LPOs',
                metricLabel: 'Monthly Sales Revenue',
                metricValue: 'KES 1,420,000',
                metricDelta: '+18.6%',
                progressLabel: 'Warehouse Inventory Level',
                progressValue: '89.0%',
                progressPct: 89,
                progressTone: 'orange',
                rows: [
                    { title: 'Safari Bakers LPO #208', sub: 'Procurement · KES 248,000', pill: 'Approved', tone: 'emerald' },
                    { title: 'Rift Distributors Invoice', sub: 'Accounts Payable · KES 112,500', pill: 'Pending', tone: 'amber' },
                    { title: 'Payroll & NHIF / NSSF Run', sub: '42 Staff · Statutory Ready', pill: 'Verified', tone: 'sky' },
                ],
            },
            {
                id: 'stock',
                label: 'Branch Stock',
                metricLabel: 'Active Stock Valuation',
                metricValue: 'KES 6,840,000',
                metricDelta: '3 Depots Live',
                progressLabel: 'Order Fulfillment SLA',
                progressValue: '94.5%',
                progressPct: 94.5,
                progressTone: 'orange',
                rows: [
                    { title: 'Nairobi Industrial Depot', sub: '1,420 SKUs · Stock Healthy', pill: 'Optimal', tone: 'emerald' },
                    { title: 'Nakuru Wholesale Hub', sub: 'Reorder Trigger: Cooking Oil 20L', pill: 'Low Stock', tone: 'amber' },
                    { title: 'KRA eTIMS Batch #418', sub: '48 Fiscal Invoices Transmitted', pill: 'Synced', tone: 'sky' },
                ],
            },
        ],
    },
    {
        id: 'ngos',
        sectorLabel: 'NGOs',
        shortName: 'Fahari Aid (NGOs)',
        windowTitle: 'Fahari Aid — Grants & Impact',
        liveBadge: 'Donor Ready',
        footerLeft: 'Multi-Donor Audit Trail',
        footerRight: '14 Active Grants',
        views: [
            {
                id: 'grants',
                label: 'Grant Ledger',
                metricLabel: 'Active Grant Portfolio',
                metricValue: 'KES 18,450,000',
                metricDelta: '94.1% Utilized',
                progressLabel: 'Program Budget Absorption',
                progressValue: '94.1%',
                progressPct: 94.1,
                progressTone: 'emerald',
                rows: [
                    { title: 'Turkana WASH Program', sub: 'Donor Tranche #03 · M-Pesa B2C Stipends', pill: 'Disbursed', tone: 'emerald' },
                    { title: 'Kisumu Youth Livelihoods', sub: 'Beneficiary Verification · 320 Enrolled', pill: 'Verified', tone: 'sky' },
                    { title: 'Quarterly Donor Financial Pack', sub: 'IFRS & Grant Cost-Center Audit', pill: 'Compliant', tone: 'emerald' },
                ],
            },
            {
                id: 'field',
                label: 'Field Ops',
                metricLabel: 'Verified Beneficiaries',
                metricValue: '4,820',
                metricDelta: '6 Counties',
                progressLabel: 'Field Imprest Reconciliation',
                progressValue: '98.2%',
                progressPct: 98.2,
                progressTone: 'emerald',
                rows: [
                    { title: 'Community Health Kits Batch', sub: 'Last-Mile Delivery · GPS & Photo Signed', pill: 'Delivered', tone: 'emerald' },
                    { title: 'Field Imprest #IM-204', sub: 'Receipts Uploaded · Awaiting Finance Sign-off', pill: 'Pending', tone: 'amber' },
                    { title: 'Donor Milestone Report Q2', sub: 'Auto-compiled from live ledger', pill: 'Ready', tone: 'sky' },
                ],
            },
        ],
    },
    {
        id: 'mdas',
        sectorLabel: 'MDAs',
        shortName: 'Fahari Gov (MDAs)',
        windowTitle: 'Fahari Gov — Public Sector & MDAs',
        liveBadge: 'PFM Ready',
        footerLeft: 'Public Audit & Citizen Portal',
        footerRight: 'eCitizen Synced',
        views: [
            {
                id: 'revenue',
                label: 'Revenue & PFM',
                metricLabel: 'Own-Source Revenue',
                metricValue: 'KES 32,600,000',
                metricDelta: '+21.4% YoY',
                progressLabel: 'Vote-Head Budget Compliance',
                progressValue: '97.6%',
                progressPct: 97.6,
                progressTone: 'emerald',
                rows: [
                    { title: 'Single Business Permits', sub: 'eCitizen & M-Pesa Auto-Receipted', pill: 'Reconciled', tone: 'emerald' },
                    { title: 'Public Works Tender #PW-118', sub: 'Procurement Committee Review', pill: 'In Review', tone: 'amber' },
                    { title: 'Treasury Exchequer Return', sub: 'PFM Act Double-Entry Ledger Locked', pill: 'Verified', tone: 'sky' },
                ],
            },
            {
                id: 'services',
                label: 'Citizen Desk',
                metricLabel: 'Digital Permits Issued',
                metricValue: '2,940',
                metricDelta: 'Avg 3 mins',
                progressLabel: 'SLA Resolution Rate',
                progressValue: '95.8%',
                progressPct: 95.8,
                progressTone: 'emerald',
                rows: [
                    { title: 'Land Rates & Cess Collection', sub: '48 Sub-County Agents · Live Sync', pill: 'Active', tone: 'emerald' },
                    { title: 'Fleet & Asset Register', sub: '184 Public Assets · Maintenance Tracked', pill: 'Audited', tone: 'sky' },
                    { title: 'Auditor-General Export Pack', sub: 'Immutable Vouchers & Trial Balance', pill: 'Ready', tone: 'emerald' },
                ],
            },
        ],
    },
    {
        id: 'health',
        sectorLabel: 'Health Institutions',
        shortName: 'Fahari Care (Health)',
        windowTitle: 'Fahari Care — Hospital & Clinic OS',
        liveBadge: 'SHA Ready',
        footerLeft: 'EMR, Pharmacy & Billing Sync',
        footerRight: '24/7 Triage Live',
        views: [
            {
                id: 'billing',
                label: 'Billing & SHA',
                metricLabel: 'Daily Facility Revenue',
                metricValue: 'KES 984,500',
                metricDelta: '98% Claim Match',
                progressLabel: 'SHA & Insurance Pre-Auth',
                progressValue: '94.8%',
                progressPct: 94.8,
                progressTone: 'emerald',
                rows: [
                    { title: 'Outpatient Triage & Lab', sub: '142 Patients Today · M-Pesa & SHA', pill: 'Settled', tone: 'emerald' },
                    { title: 'SHA Maternity Claim #SH-804', sub: 'Digital Pre-Auth Submitted', pill: 'Approved', tone: 'sky' },
                    { title: 'Inpatient Ward B Billing', sub: 'Discharge Summary & Co-Pay Cleared', pill: 'Cleared', tone: 'emerald' },
                ],
            },
            {
                id: 'pharmacy',
                label: 'Pharmacy & Lab',
                metricLabel: 'Prescriptions Dispensed',
                metricValue: '318 Rx',
                metricDelta: 'Zero Stockouts',
                progressLabel: 'Essential Medicines Stock',
                progressValue: '92.5%',
                progressPct: 92.5,
                progressTone: 'orange',
                rows: [
                    { title: 'Central Pharmacy Batch Sync', sub: 'Expiry Alerts & Auto-Deduction Active', pill: 'Optimal', tone: 'emerald' },
                    { title: 'Lab Results Queue (CBC / Lipid)', sub: 'Auto-routed to Attending Clinician', pill: 'Live', tone: 'sky' },
                    { title: 'Reagent Reorder — MEDS LPO', sub: 'Threshold Triggered · Ready for Sign-off', pill: 'Pending', tone: 'amber' },
                ],
            },
        ],
    },
]

const CURSOR_ARM_DELAY_MS = 350
const SWIPE_COOLDOWN_MS = 520
const TYPE_CHAR_MS = 46
const DELETE_CHAR_MS = 26
const HOLD_WORD_MS = 2100
const NEXT_WORD_PAUSE_MS = 220

const Hero = () => {
    const [activeIndex, setActiveIndex] = useState(0)
    const [headlineSectorIndex, setHeadlineSectorIndex] = useState(0)
    const [typedText, setTypedText] = useState(HERO_WINDOWS[0].sectorLabel)
    const [isDeleting, setIsDeleting] = useState(false)
    const [hasUserInteracted, setHasUserInteracted] = useState(false)
    const [subViewIndices, setSubViewIndices] = useState({
        schools: 0,
        saccos: 0,
        businesses: 0,
        ngos: 0,
        mdas: 0,
        health: 0,
    })
    const [isDeckArmed, setIsDeckArmed] = useState(false)
    const prefersReducedMotion = useReducedMotion()

    const deckRef = useRef(null)
    const armTimerRef = useRef(null)
    const lastSwipeTimeRef = useRef(0)
    const activeIndexRef = useRef(activeIndex)
    const isDeckArmedRef = useRef(isDeckArmed)

    useEffect(() => {
        activeIndexRef.current = activeIndex
    }, [activeIndex])

    useEffect(() => {
        isDeckArmedRef.current = isDeckArmed
    }, [isDeckArmed])

    // Smooth, uniform machine-typewriter effect across all 6 ready sectors
    useEffect(() => {
        if (prefersReducedMotion) return undefined

        const targetWord = HERO_WINDOWS[headlineSectorIndex]?.sectorLabel || HERO_WINDOWS[0].sectorLabel
        const shouldAutoAdvance = !isDeckArmed && !hasUserInteracted

        let timer

        if (!isDeleting) {
            if (typedText === targetWord) {
                if (shouldAutoAdvance) {
                    timer = setTimeout(() => {
                        setIsDeleting(true)
                    }, HOLD_WORD_MS)
                }
            } else if (targetWord.startsWith(typedText)) {
                timer = setTimeout(() => {
                    setTypedText(targetWord.slice(0, typedText.length + 1))
                }, TYPE_CHAR_MS)
            } else {
                // Target sector changed via click/swipe — smoothly sweep back before typing the new sector
                timer = setTimeout(() => {
                    setIsDeleting(true)
                }, 0)
            }
        } else if (typedText.length > 0 && !targetWord.startsWith(typedText)) {
            timer = setTimeout(() => {
                setTypedText((prev) => prev.slice(0, -1))
            }, DELETE_CHAR_MS)
        } else if (typedText.length > 0 && shouldAutoAdvance) {
            timer = setTimeout(() => {
                setTypedText((prev) => prev.slice(0, -1))
            }, DELETE_CHAR_MS)
        } else {
            timer = setTimeout(() => {
                setIsDeleting(false)
                if (shouldAutoAdvance && typedText.length === 0) {
                    setHeadlineSectorIndex((prev) => (prev + 1) % HERO_WINDOWS.length)
                }
            }, NEXT_WORD_PAUSE_MS)
        }

        return () => clearTimeout(timer)
    }, [typedText, isDeleting, headlineSectorIndex, isDeckArmed, hasUserInteracted, prefersReducedMotion])

    const handleDeckPointerEnter = () => {
        if (prefersReducedMotion || window.innerWidth <= 900) return
        if (armTimerRef.current) clearTimeout(armTimerRef.current)
        armTimerRef.current = setTimeout(() => {
            setIsDeckArmed(true)
            setHeadlineSectorIndex(activeIndexRef.current)
        }, CURSOR_ARM_DELAY_MS)
    }

    const handleDeckPointerLeave = () => {
        if (armTimerRef.current) {
            clearTimeout(armTimerRef.current)
            armTimerRef.current = null
        }
        setIsDeckArmed(false)
    }

    useEffect(() => {
        return () => {
            if (armTimerRef.current) clearTimeout(armTimerRef.current)
        }
    }, [])

    // Non-passive wheel listener on the deck so scrolling swipes screens ONLY after cursor focuses on them
    useEffect(() => {
        const node = deckRef.current
        if (!node || prefersReducedMotion) return undefined

        const handleWheel = (event) => {
            if (window.innerWidth <= 900 || !isDeckArmedRef.current) return
            if (Math.abs(event.deltaY) < 8) return

            const direction = event.deltaY > 0 ? 1 : -1
            const current = activeIndexRef.current
            const atEnd = direction > 0 && current >= HERO_WINDOWS.length - 1
            const atStart = direction < 0 && current <= 0

            // Once all screens have been focused in the scroll direction, release back to normal page scroll
            if (atEnd || atStart) return

            event.preventDefault()
            const now = Date.now()
            if (now - lastSwipeTimeRef.current < SWIPE_COOLDOWN_MS) return

            lastSwipeTimeRef.current = now
            setHasUserInteracted(true)
            setActiveIndex((prev) => {
                const next = Math.min(HERO_WINDOWS.length - 1, Math.max(0, prev + direction))
                setHeadlineSectorIndex(next)
                return next
            })
        }

        node.addEventListener('wheel', handleWheel, { passive: false })
        return () => node.removeEventListener('wheel', handleWheel)
    }, [prefersReducedMotion])

    const selectWindow = (idx) => {
        setHasUserInteracted(true)
        setActiveIndex(idx)
        setHeadlineSectorIndex(idx)
    }

    const fadeUp = (delay = 0, distance = 12) =>
        prefersReducedMotion
            ? { initial: false, animate: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: distance },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    const getSlotPosition = (index) => {
        const diff = (index - activeIndex + HERO_WINDOWS.length) % HERO_WINDOWS.length
        if (diff === 0) return 'front'
        if (diff === 1) return 'right'
        if (diff === HERO_WINDOWS.length - 1) return 'left'
        return 'hidden'
    }

    const handleSubViewToggle = (winId, viewIdx, e) => {
        e.stopPropagation()
        setSubViewIndices((prev) => ({ ...prev, [winId]: viewIdx }))
    }

    return (
        <section id="home" className="rss-hero">
            <div className="rss-hero-grid" aria-hidden="true" />
            <div className="rss-hero-glow" aria-hidden="true" />

            <div className="rss-hero-container">
                <div className="rss-hero-header">
                    <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                        <span className="rss-eyebrow-dot" aria-hidden="true" />
                        BUILT FOR EAST AFRICA. BUILT FOR HERE.
                    </Motion.span>

                    <Motion.h1 className="rss-hero-title" {...fadeUp(0.1)}>
                        The infrastructure of African excellence.
                        <span className="rss-hero-title-cycle-row">
                            Built for{' '}
                            {prefersReducedMotion ? (
                                <span className="rss-cycle-word">
                                    Schools and Colleges, SACCOs, Businesses, NGOs, MDAs &amp; Health Institutions
                                </span>
                            ) : (
                                <span className="rss-cycle-slot" aria-live="polite">
                                    <span className="rss-cycle-word">{typedText || '\u00A0'}</span>
                                    <span className="rss-type-cursor" aria-hidden="true" />
                                </span>
                            )}
                        </span>
                    </Motion.h1>

                    <Motion.p className="rss-hero-subtitle" {...fadeUp(0.16)}>
                        Your school, your business, your SACCO — finally running with clarity.
                    </Motion.p>

                    <Motion.div className="rss-hero-actions" {...fadeUp(0.22)}>
                        <Link to="/get-quote" className="rss-btn-primary">
                            Get a Free Demo <ArrowRight size={17} />
                        </Link>
                        <a href="#services" className="rss-btn-secondary">
                            <Play size={15} /> See How It Works
                        </a>
                    </Motion.div>
                </div>

                {/* Dedicated zero-overlap compliance & capability pill bar */}
                <Motion.div
                    className="rss-trust-strip"
                    role="list"
                    aria-label="Platform readiness highlights"
                    {...fadeUp(0.28)}
                >
                    {TRUST_BADGES.map((label) => (
                        <span key={label} className="rss-trust-pill" role="listitem">
                            <CheckCircle2 size={15} aria-hidden="true" />
                            <span>{label}</span>
                        </span>
                    ))}
                </Motion.div>

                {/* Dynamic Stacked-to-Focused App-Window Deck (Swipes on scroll once cursor focuses on screens) */}
                <Motion.div
                    ref={deckRef}
                    className="rss-deck-wrapper"
                    onPointerEnter={handleDeckPointerEnter}
                    onPointerLeave={handleDeckPointerLeave}
                    {...fadeUp(0.34, 14)}
                >
                    <div className="rss-deck-stage">
                        {HERO_WINDOWS.map((win, index) => {
                            const slot = getSlotPosition(index)
                            const isFront = slot === 'front'
                            const isHidden = slot === 'hidden'
                            const subIdx = subViewIndices[win.id] || 0
                            const currentView = win.views[subIdx]

                            const targetX = slot === 'front' ? 0 : slot === 'left' ? -265 : slot === 'right' ? 265 : 0
                            const targetY = slot === 'front' ? 0 : slot === 'hidden' ? 32 : 22
                            const targetScale = slot === 'front' ? 1 : slot === 'hidden' ? 0.78 : 0.86
                            const targetOpacity = slot === 'front' ? 1 : slot === 'hidden' ? 0 : 0.68
                            const targetZ = slot === 'front' ? 30 : slot === 'hidden' ? 1 : 10

                            return (
                                <Motion.div
                                    key={win.id}
                                    className={`rss-deck-card-slot ${isFront ? 'is-front' : ''}`}
                                    style={{ zIndex: targetZ, pointerEvents: isHidden ? 'none' : 'auto' }}
                                    animate={{ x: targetX, y: targetY, scale: targetScale, opacity: targetOpacity }}
                                    transition={
                                        prefersReducedMotion
                                            ? { duration: 0.01 }
                                            : { duration: 0.48, ease: EASE_ENTERPRISE }
                                    }
                                    onClick={() => {
                                        if (!isFront && !isHidden) selectWindow(index)
                                    }}
                                    role={isFront || isHidden ? undefined : 'button'}
                                    tabIndex={isFront || isHidden ? undefined : 0}
                                    aria-hidden={isHidden ? true : undefined}
                                    aria-label={isFront || isHidden ? undefined : `Bring ${win.shortName} preview to front`}
                                    onKeyDown={(e) => {
                                        if (!isFront && !isHidden && (e.key === 'Enter' || e.key === ' ')) {
                                            e.preventDefault()
                                            selectWindow(index)
                                        }
                                    }}
                                >
                                    <article
                                        className={`rss-ui-card ${isFront ? 'rss-ui-card--featured' : ''}`}
                                        aria-label={`${win.windowTitle} preview`}
                                    >
                                        <header className="rss-ui-card-header">
                                            <div className="rss-ui-card-title-group">
                                                <div className="rss-window-dots" aria-hidden="true">
                                                    <span />
                                                    <span />
                                                    <span />
                                                </div>
                                                <span className="rss-ui-card-title">{win.windowTitle}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                {isFront && (
                                                    <div className="rss-subview-pills" role="group" aria-label="Screen view">
                                                        {win.views.map((v, vIdx) => (
                                                            <button
                                                                key={v.id}
                                                                type="button"
                                                                className={`rss-subview-pill ${vIdx === subIdx ? 'is-active' : ''}`}
                                                                onClick={(e) => handleSubViewToggle(win.id, vIdx, e)}
                                                            >
                                                                {v.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                                <span className="rss-live-tag">
                                                    <span className="rss-live-tag-dot" aria-hidden="true" />
                                                    {win.liveBadge}
                                                </span>
                                            </div>
                                        </header>

                                        <AnimatePresence mode="wait">
                                            <Motion.div
                                                key={`${win.id}-${currentView.id}`}
                                                className="rss-ui-card-body"
                                                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                                                transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                                            >
                                                <div className="rss-metric-head">
                                                    <div>
                                                        <span className="rss-metric-label">{currentView.metricLabel}</span>
                                                        <span className="rss-metric-value">{currentView.metricValue}</span>
                                                    </div>
                                                    <span className="rss-metric-delta">{currentView.metricDelta}</span>
                                                </div>

                                                <div className="rss-progress-block">
                                                    <div className="rss-progress-meta">
                                                        <span>{currentView.progressLabel}</span>
                                                        <strong>{currentView.progressValue}</strong>
                                                    </div>
                                                    <div className="rss-progress-track">
                                                        <Motion.div
                                                            className={`rss-progress-fill ${
                                                                currentView.progressTone === 'orange'
                                                                    ? 'rss-progress-fill--orange'
                                                                    : ''
                                                            }`}
                                                            initial={prefersReducedMotion ? false : { width: 0 }}
                                                            animate={{ width: `${currentView.progressPct}%` }}
                                                            transition={{ duration: 0.5, ease: EASE_ENTERPRISE }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="rss-data-rows">
                                                    {currentView.rows.map((row) => (
                                                        <div key={row.title} className="rss-data-row">
                                                            <div className="rss-data-row-main">
                                                                <span className="rss-data-row-title">{row.title}</span>
                                                                <span className="rss-data-row-sub">{row.sub}</span>
                                                            </div>
                                                            <span className={`rss-pill rss-pill--${row.tone}`}>
                                                                {row.pill}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <footer className="rss-ui-card-footer">
                                                    <span>{win.footerLeft}</span>
                                                    <span>{win.footerRight}</span>
                                                </footer>
                                            </Motion.div>
                                        </AnimatePresence>
                                    </article>
                                </Motion.div>
                            )
                        })}
                    </div>

                    {/* Interactive Window Focus Controls */}
                    <div className="rss-deck-controls" role="tablist" aria-label="Switch active dashboard window">
                        {HERO_WINDOWS.map((win, idx) => (
                            <button
                                key={win.id}
                                type="button"
                                role="tab"
                                aria-selected={idx === activeIndex}
                                className={`rss-deck-switch-btn ${idx === activeIndex ? 'is-active' : ''}`}
                                onClick={() => selectWindow(idx)}
                            >
                                <span className="rss-deck-switch-dot" aria-hidden="true" />
                                <span>{win.shortName}</span>
                            </button>
                        ))}
                    </div>

                    {/* Cursor-Focused Scroll Cue */}
                    <div className={`rss-scroll-cue ${isDeckArmed ? 'is-armed' : ''}`} aria-hidden="true">
                        <span className="rss-scroll-cue-label">
                            <span className="rss-scroll-cue-dot" />
                            {isDeckArmed
                                ? `Scroll to swipe screens · ${activeIndex + 1} / ${HERO_WINDOWS.length}`
                                : `Hover screens to swipe on scroll · ${activeIndex + 1} / ${HERO_WINDOWS.length}`}
                        </span>
                        <div className="rss-scroll-progress-track">
                            <Motion.div
                                className="rss-scroll-progress-fill"
                                animate={{ scaleX: (activeIndex + 1) / HERO_WINDOWS.length }}
                                transition={
                                    prefersReducedMotion
                                        ? { duration: 0.01 }
                                        : { duration: 0.35, ease: EASE_ENTERPRISE }
                                }
                            />
                        </div>
                    </div>
                </Motion.div>
            </div>
        </section>
    )
}

export default Hero
