import { useState } from 'react'
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    BarChart3,
    Building2,
    CheckCircle2,
    Cloud,
    Code2,
    Cpu,
    Database,
    Globe,
    GraduationCap,
    HeartHandshake,
    Landmark,
    Lock,
    MessageCircle,
    Phone,
    ShoppingBag,
    Smartphone,
    Stethoscope,
    Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import SEO from './SEO'
import './academiaRevamp.css'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const ECOSYSTEM_SUITES = [
    {
        id: 'academia',
        category: 'education-finance',
        name: 'Fahari Academia',
        sector: 'Schools, TVETs & Colleges',
        icon: GraduationCap,
        desc: 'Automated M-Pesa fee reconciliation, CBC, KCSE & TVET assessments, parent SMS receipts, HR payroll, and procurement in one institutional login.',
        tags: ['M-Pesa Paybill', 'CBC & KNEC', 'KRA P10 Payroll'],
        link: '/fahari-academia',
        cta: 'Explore Fahari Academia',
    },
    {
        id: 'nexus',
        category: 'business-public',
        name: 'Fahari Nexus',
        sector: 'SMEs, Retail & Distribution',
        icon: ShoppingBag,
        desc: 'Multi-branch inventory control, tiered LPO procurement, KRA eTIMS fiscal invoicing, M-Pesa settlement, and real-time P&L dashboards.',
        tags: ['KRA eTIMS', 'Multi-Branch Stock', '3-Way LPO Match'],
        link: '/fahari-nexus',
        cta: 'Explore Fahari Nexus',
    },
    {
        id: 'ledger',
        category: 'education-finance',
        name: 'Fahari Ledger',
        sector: 'SACCOs & Microfinance',
        icon: Landmark,
        desc: 'Double-entry member savings and share ledgers, guarantor-locked loans, M-Pesa C2B/B2C disbursements, and automated SASRA statutory packs.',
        tags: ['M-Pesa C2B & B2C', 'SASRA Compliant', 'Member Portal'],
        link: '/fahari-ledger',
        cta: 'Explore Fahari Ledger',
    },
    {
        id: 'aid',
        category: 'business-public',
        name: 'Fahari Aid',
        sector: 'NGOs & Foundations',
        icon: HeartHandshake,
        desc: 'Multi-donor grant tracking, field imprest reconciliation, beneficiary M-Pesa disbursements, and donor-ready IFRS financial reporting.',
        tags: ['Multi-Donor Grants', 'Field Imprest', 'IFRS Audit'],
        link: '/get-quote?service=Fahari%20Aid',
        cta: 'Book NGO Demo',
    },
    {
        id: 'gov',
        category: 'business-public',
        name: 'Fahari Gov',
        sector: 'MDAs & Public Sector',
        icon: Building2,
        desc: 'Own-source revenue collection, digital permits and cess, eCitizen & M-Pesa reconciliation, and PFM Act compliant vote-head accounting.',
        tags: ['eCitizen Sync', 'PFM Act Ledger', 'Audit Locked'],
        link: '/get-quote?service=Fahari%20Gov',
        cta: 'Book MDA Demo',
    },
    {
        id: 'care',
        category: 'business-public',
        name: 'Fahari Care',
        sector: 'Health Institutions',
        icon: Stethoscope,
        desc: 'Connected outpatient triage, ward billing, SHA pre-authorisations and claims tracking, pharmacy batch inventory, and lab result routing.',
        tags: ['SHA Claims', 'EMR & Triage', 'Pharmacy & Lab'],
        link: '/get-quote?service=Fahari%20Care',
        cta: 'Book Health Demo',
    },
]

const SUITE_FILTERS = [
    { id: 'all', label: 'All 6 Suites' },
    { id: 'education-finance', label: 'Education & Finance' },
    { id: 'business-public', label: 'Business, NGOs, MDAs & Health' },
]

const CUSTOM_CAPABILITIES = [
    {
        icon: Code2,
        title: 'Custom Enterprise ERPs',
        desc: 'Bespoke operational platforms tailored to complex multi-entity or industry-specific workflows.',
    },
    {
        icon: Smartphone,
        title: 'Web & Mobile Applications',
        desc: 'Fast, resilient web portals, Android/iOS apps, and offline-capable field tools built for East Africa.',
    },
    {
        icon: Activity,
        title: 'M-Pesa, eTIMS & Bank APIs',
        desc: 'Direct Daraja C2B/B2C, KRA eTIMS, eCitizen, SHA, and core banking integrations with audit logging.',
    },
    {
        icon: BarChart3,
        title: 'POS & Supply Chain Systems',
        desc: 'High-volume retail point of sale, warehouse telemetry, and fleet dispatch tools synced to finance.',
    },
]

const CONSULTING_STEPS = [
    { n: '01', title: 'System & Workflow Analysis', desc: 'We audit current bottlenecks, revenue leakage points, and compliance obligations on site.' },
    { n: '02', title: 'Process & Architecture Design', desc: 'We map a clean, unified target architecture that eliminates duplicate data entry.' },
    { n: '03', title: 'Security & Compliance Hardening', desc: 'Role-based access, encrypted backups, and statutory alignment built in from day one.' },
    { n: '04', title: '24-Hour Rollout & Staff Training', desc: 'Guided data migration, hands-on training in English & Swahili, and ongoing local SLA support.' },
]

const ARCHITECTURE_PILLARS = [
    { icon: Lock, title: 'Unified Authentication', desc: 'Single sign-on across every Fahari module with session security and audit trails.' },
    { icon: Users, title: 'Granular RBAC', desc: 'Strict role-based approvals for directors, bursars, procurement leads, and auditors.' },
    { icon: Globe, title: 'East Africa API Layer', desc: 'Pre-wired connectors for M-Pesa Daraja, KRA eTIMS, SMS gateways, and bank feeds.' },
    { icon: Database, title: 'Double-Entry Core', desc: 'Immutable financial journals engineered to stay balanced to the cent across modules.' },
    { icon: Cpu, title: 'Real-Time Analytics', desc: 'Live executive dashboards, arrears alerts, and statutory export packs on demand.' },
    { icon: Cloud, title: 'Automated Daily Backups', desc: 'Encrypted cloud replication with high-availability monitoring and disaster recovery.' },
]

const ProductsServices = () => {
    const [activeFilter, setActiveFilter] = useState('all')
    const prefersReducedMotion = useReducedMotion()

    const visibleSuites =
        activeFilter === 'all'
            ? ECOSYSTEM_SUITES
            : ECOSYSTEM_SUITES.filter((s) => s.category === activeFilter)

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
                title="The Fahari Ecosystem — Schools, Business, SACCO, NGO, MDA & Health Software"
                description="Explore all 6 production-ready Fahari suites, custom software engineering, and IT advisory by Royal Software Solutions. Built in Kenya. Start a 14-day free trial."
                path="/products-services"
            />

            {/* 1. ECOSYSTEM HERO */}
            <section className="gq-hero" style={{ paddingBottom: '84px' }} aria-labelledby="ecosystem-hero-heading">
                <div className="rss-hero-grid" aria-hidden="true" />
                <div className="fa-hero-glow" aria-hidden="true" />

                <div className="fa-container">
                    <Motion.span className="rss-eyebrow" {...fadeUp(0.04)}>
                        <span className="rss-eyebrow-dot" aria-hidden="true" />
                        The Fahari Ecosystem · Royal Software Solutions
                    </Motion.span>

                    <Motion.h1 id="ecosystem-hero-heading" className="gq-hero-title" {...fadeUp(0.1)}>
                        One Ecosystem. <span className="fa-accent">Six Production-Ready Suites.</span>
                    </Motion.h1>

                    <Motion.p className="gq-hero-sub" {...fadeUp(0.16)}>
                        From schools and SACCOs to enterprises, NGOs, MDAs, and health institutions — every Fahari suite shares one resilient core, native M-Pesa reconciliation, and 24-hour go-live.
                    </Motion.p>

                    <Motion.div className="rss-hero-actions" style={{ marginBottom: '2rem' }} {...fadeUp(0.22)}>
                        <Link to="/get-quote" className="rss-btn-primary">
                            Book a Free Demo <ArrowRight size={17} />
                        </Link>
                        <a href="#fahari-suites" className="rss-btn-secondary">
                            Explore All 6 Suites
                        </a>
                    </Motion.div>

                    <Motion.div className="rss-trust-strip" style={{ marginBottom: 0 }} {...fadeUp(0.28)}>
                        <span className="rss-trust-pill">
                            <CheckCircle2 size={14} aria-hidden="true" /> 14-Day Free Trial
                        </span>
                        <span className="rss-trust-pill">
                            <CheckCircle2 size={14} aria-hidden="true" /> M-Pesa &amp; KRA eTIMS Native
                        </span>
                        <span className="rss-trust-pill">
                            <CheckCircle2 size={14} aria-hidden="true" /> Live in 24 Hours
                        </span>
                    </Motion.div>
                </div>
            </section>

            {/* 2. THE 6 PRODUCTION-READY FAHARI SUITES */}
            <section id="fahari-suites" className="fa-section fa-section--alt" aria-labelledby="suites-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Flagship Product Suites</span>
                        <h2 id="suites-heading" className="fa-section-title">
                            Purpose-built software for East African institutions.
                        </h2>
                        <p className="fa-section-sub">
                            Every suite is live, tested in real Kenyan and East African environments, and backed by local on-site support.
                        </p>
                    </Motion.div>

                    <div className="rss-filter-bar" role="tablist" aria-label="Filter Fahari suites">
                        {SUITE_FILTERS.map((f) => {
                            const isActive = f.id === activeFilter
                            return (
                                <button
                                    key={f.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    className={`rss-filter-pill ${isActive ? 'is-active' : ''}`}
                                    onClick={() => setActiveFilter(f.id)}
                                >
                                    {isActive && (
                                        <Motion.span
                                            layoutId={prefersReducedMotion ? undefined : 'ps-suite-filter-bg'}
                                            className="rss-filter-pill-bg"
                                            transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                                        />
                                    )}
                                    <span>{f.label}</span>
                                </button>
                            )
                        })}
                    </div>

                    <AnimatePresence mode="wait">
                        <Motion.div
                            key={activeFilter}
                            className="rss-industries-grid"
                            style={{ marginBottom: 0 }}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                            transition={{ duration: 0.26, ease: EASE_ENTERPRISE }}
                        >
                            {visibleSuites.map((suite, idx) => {
                                const Icon = suite.icon
                                return (
                                    <Motion.article
                                        key={suite.id}
                                        className="rss-sector-card"
                                        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.12 }}
                                        transition={{
                                            duration: 0.36,
                                            delay: prefersReducedMotion ? 0 : idx * 0.05,
                                            ease: EASE_ENTERPRISE,
                                        }}
                                    >
                                        <div className="rss-sector-card-top">
                                            <span className="rss-sector-icon-badge" aria-hidden="true">
                                                <Icon size={20} />
                                            </span>
                                            <div className="rss-sector-badges">
                                                <span className="rss-product-tag">{suite.sector}</span>
                                                <span className="rss-ready-pill">
                                                    <span className="rss-live-tag-dot" aria-hidden="true" />
                                                    Ready
                                                </span>
                                            </div>
                                        </div>

                                        <div className="rss-sector-card-body">
                                            <h3>{suite.name}</h3>
                                            <p>{suite.desc}</p>
                                        </div>

                                        <div className="rss-sector-tags">
                                            {suite.tags.map((tag) => (
                                                <span key={tag} className="rss-sector-tag">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <Link to={suite.link} className="rss-sector-link">
                                            <span>{suite.cta}</span>
                                            <ArrowUpRight size={15} aria-hidden="true" />
                                        </Link>
                                    </Motion.article>
                                )
                            })}
                        </Motion.div>
                    </AnimatePresence>
                </div>
            </section>

            {/* 3. CUSTOM ENGINEERING & IT ADVISORY */}
            <section className="fa-section fa-section--deep" aria-labelledby="custom-advisory-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Custom Engineering &amp; Advisory</span>
                        <h2 id="custom-advisory-heading" className="fa-section-title">
                            Need a bespoke system or digital transformation partner?
                        </h2>
                        <p className="fa-section-sub">
                            Beyond our ready-to-launch Fahari suites, our engineering team designs custom enterprise systems, API integrations, and modernization roadmaps.
                        </p>
                    </Motion.div>

                    <div className="ps-advisory-grid">
                        <div className="ps-custom-grid">
                            {CUSTOM_CAPABILITIES.map((cap, idx) => {
                                const Icon = cap.icon
                                return (
                                    <Motion.article
                                        key={cap.title}
                                        className="ps-custom-card"
                                        {...revealOnScroll(0.05 + idx * 0.06)}
                                    >
                                        <span className="fa-role-icon" aria-hidden="true">
                                            <Icon size={19} />
                                        </span>
                                        <h3>{cap.title}</h3>
                                        <p>{cap.desc}</p>
                                    </Motion.article>
                                )
                            })}
                        </div>

                        <Motion.div className="gq-side-card" {...revealOnScroll(0.14)}>
                            <span className="gq-side-kicker">IT Consulting Pathway</span>
                            <h3 className="gq-side-heading">How we modernize institutions cleanly</h3>
                            <div className="gq-timeline">
                                {CONSULTING_STEPS.map((step) => (
                                    <div key={step.n} className="gq-tl-row">
                                        <span className="gq-tl-badge" aria-hidden="true">
                                            {step.n}
                                        </span>
                                        <div>
                                            <span className="gq-tl-title">{step.title}</span>
                                            <span className="gq-tl-desc">{step.desc}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginTop: '1.5rem' }}>
                                <Link to="/get-quote?service=Custom%20Software%20Development" className="rss-btn-primary" style={{ width: '100%' }}>
                                    Discuss Your Custom Project <ArrowRight size={16} />
                                </Link>
                            </div>
                        </Motion.div>
                    </div>
                </div>
            </section>

            {/* 4. SHARED CLOUD ARCHITECTURE */}
            <section className="fa-section fa-section--alt" aria-labelledby="architecture-heading">
                <div className="fa-container">
                    <Motion.div className="fa-section-header" {...revealOnScroll(0)}>
                        <span className="rss-section-kicker">Shared Core Infrastructure</span>
                        <h2 id="architecture-heading" className="fa-section-title">
                            Secure, modular architecture built for scale.
                        </h2>
                        <p className="fa-section-sub">
                            Every Fahari suite runs on the same battle-tested core — so your security, compliance, and uptime are guaranteed from day one.
                        </p>
                    </Motion.div>

                    <div className="ps-arch-grid">
                        {ARCHITECTURE_PILLARS.map((item, idx) => {
                            const Icon = item.icon
                            return (
                                <Motion.div
                                    key={item.title}
                                    className="ps-arch-card"
                                    {...revealOnScroll(0.04 + idx * 0.05)}
                                >
                                    <span className="gq-product-icon" aria-hidden="true">
                                        <Icon size={18} />
                                    </span>
                                    <div>
                                        <h3>{item.title}</h3>
                                        <p>{item.desc}</p>
                                    </div>
                                </Motion.div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* 5. FINAL CONVERSION CTA */}
            <section className="rss-cta-section" aria-labelledby="ecosystem-cta-heading">
                <div className="rss-cta-container">
                    <Motion.div className="rss-cta-card" {...revealOnScroll(0)}>
                        <div className="rss-cta-glow" aria-hidden="true" />
                        <div className="rss-cta-inner">
                            <span className="rss-eyebrow">
                                <span className="rss-eyebrow-dot" aria-hidden="true" />
                                20-Min On-Site Demo · 14-Day Free Trial
                            </span>
                            <h2 id="ecosystem-cta-heading" className="rss-cta-title">
                                Ready to transform your institution or enterprise?
                            </h2>
                            <p className="rss-cta-subtitle">
                                Book a free 20-minute demo tailored to your sector and start your 14-day free trial — backed by our local team in Kenya.
                            </p>
                            <div className="rss-cta-actions">
                                <Link to="/get-quote" className="rss-btn-primary">
                                    Book Your Free Demo <ArrowRight size={17} />
                                </Link>
                                <a href="tel:+254759437978" className="rss-btn-secondary">
                                    <Phone size={16} aria-hidden="true" /> Call: +254 759 437 978
                                </a>
                                <a
                                    href="https://wa.me/254759437978?text=Hi%2C%20I%27d%20like%20to%20explore%20the%20Fahari%20Ecosystem."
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

export default ProductsServices
