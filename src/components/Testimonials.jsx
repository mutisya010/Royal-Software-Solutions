import { useState } from 'react'
import { CheckCircle2, Quote, Star } from 'lucide-react'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const IMPACT_STATS = [
    { value: '24 hrs', label: 'Average Go-Live' },
    { value: '99.8%', label: 'M-Pesa Auto-Match' },
    { value: '6 Sectors', label: 'Production Ready' },
    { value: 'KE & UG', label: 'Local On-Site Support' },
]

const FEATURED_STORY = {
    sector: 'schools',
    product: 'Fahari Academia',
    quote:
        'Fahari Academia transformed how we manage fee collection. What used to take our bursar three full days of manual M-Pesa reconciliation now takes less than an hour — with instant SMS receipts to every parent.',
    role: 'School Administrator',
    org: 'Prosper Primary School',
    location: 'Nakuru, Kenya',
    initials: 'PP',
    metricHeadline: '72 hrs → 45 min',
    metricLabel: 'Term Fee Reconciliation',
    highlights: ['100% Paybill Auto-Matched', 'CBC Report Cards Synced', 'Live in 24 Hours'],
}

const TESTIMONIAL_ITEMS = [
    {
        id: 'fahari-secondary',
        sector: 'schools',
        product: 'Fahari Academia',
        outcome: 'Real-Time Fee Visibility',
        quote:
            "The M-Pesa integration alone was worth the switch. Parents pay, the student ledger updates instantly, and I can see the school's financial position in real time.",
        role: 'School Director',
        org: 'Fahari Secondary School',
        location: 'Kenya',
        initials: 'FS',
    },
    {
        id: 'bataka-shops',
        sector: 'erp',
        product: 'Fahari Nexus',
        outcome: '3 Branches Synced',
        quote:
            'Fahari Nexus brought all our branches together. Inventory, LPO approvals, and sales are now perfectly synced, and the reporting is exactly what our management team needed.',
        role: 'Operations Manager',
        org: 'Bataka Shops',
        location: 'Kakamega, Kenya',
        initials: 'BS',
    },
    {
        id: 'teachers-sacco',
        sector: 'saccos',
        product: 'Fahari Ledger',
        outcome: 'SASRA Compliant',
        quote:
            'SASRA compliance was always a headache until we moved to Fahari Ledger. Automated regulatory reporting, guarantor checks, and member portals completely transformed our SACCO.',
        role: 'SACCO Chief Executive',
        org: 'Teachers SACCO',
        location: 'Uganda',
        initials: 'TS',
    },
    {
        id: 'ngo-consortium',
        sector: 'public',
        product: 'Fahari Aid',
        outcome: 'Live in 24 Hours',
        quote:
            'The speed of implementation was unbelievable. We went live in 24 hours with full multi-donor grant tracking, and the local support team walked our staff through every workflow.',
        role: 'Finance Director',
        org: 'East Africa NGO Consortium',
        location: 'Nairobi, Kenya',
        initials: 'NC',
    },
    {
        id: 'rift-clinic',
        sector: 'public',
        product: 'Fahari Care',
        outcome: '98% SHA Claim Match',
        quote:
            'Connecting triage, pharmacy stock, M-Pesa billing, and SHA pre-authorisations in one screen eliminated our discharge delays and gave finance clean daily cashbooks.',
        role: 'Hospital Administrator',
        org: 'Rift Valley Community Clinic',
        location: 'Eldoret, Kenya',
        initials: 'RV',
    },
    {
        id: 'county-permits',
        sector: 'public',
        product: 'Fahari Gov',
        outcome: 'PFM Audit Ready',
        quote:
            'Own-source revenue reconciliation and permit issuance moved from paper books to instant digital receipts with a locked audit trail ready for external review at any time.',
        role: 'Revenue Systems Lead',
        org: 'Regional Permits & Licensing Unit',
        location: 'Kenya',
        initials: 'RP',
    },
]

const SECTOR_FILTERS = [
    { id: 'all', label: 'All Sectors' },
    { id: 'schools', label: 'Schools & Colleges' },
    { id: 'erp', label: 'SMEs & ERP' },
    { id: 'saccos', label: 'SACCOs' },
    { id: 'public', label: 'NGOs, MDAs & Health' },
]

const Testimonials = () => {
    const [activeFilter, setActiveFilter] = useState('all')
    const prefersReducedMotion = useReducedMotion()

    const visibleItems =
        activeFilter === 'all'
            ? TESTIMONIAL_ITEMS
            : TESTIMONIAL_ITEMS.filter((item) => item.sector === activeFilter)

    const revealProps = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.14 },
                  transition: { duration: 0.42, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section
            id="testimonials"
            className="rss-testimonials-section"
            aria-labelledby="testimonials-heading"
        >
            <div className="rss-testimonials-glow" aria-hidden="true" />

            <div className="rss-testimonials-container">
                <Motion.div className="rss-testimonials-header" {...revealProps(0)}>
                    <span className="rss-section-kicker">Trusted Across East Africa</span>
                    <h2 id="testimonials-heading" className="rss-testimonials-title">
                        What institutions are saying about Fahari.
                    </h2>
                    <p className="rss-testimonials-subtitle">
                        Verified operational outcomes from schools, SMEs, SACCOs, NGOs, MDAs, and health facilities running Fahari daily.
                    </p>
                </Motion.div>

                {/* Compact 4-Stat Impact Strip */}
                <Motion.div className="rss-impact-strip" {...revealProps(0.06)}>
                    {IMPACT_STATS.map((stat) => (
                        <div key={stat.label} className="rss-impact-cell">
                            <span className="rss-impact-value">{stat.value}</span>
                            <span className="rss-impact-label">{stat.label}</span>
                        </div>
                    ))}
                </Motion.div>

                {/* Featured Flagship Spotlight */}
                <Motion.article className="rss-spotlight-card" {...revealProps(0.12)}>
                    <div className="rss-spotlight-main">
                        <div className="rss-spotlight-top">
                            <span className="rss-product-tag">{FEATURED_STORY.product}</span>
                            <div className="rss-stars" aria-label="5 out of 5 stars">
                                {[...Array(5)].map((_, idx) => (
                                    <Star key={idx} size={14} fill="currentColor" aria-hidden="true" />
                                ))}
                            </div>
                        </div>

                        <blockquote className="rss-spotlight-quote">
                            <Quote size={24} className="rss-quote-mark" aria-hidden="true" />
                            <span>{FEATURED_STORY.quote}</span>
                        </blockquote>

                        <div className="rss-testimonial-author">
                            <div className="rss-monogram-badge" aria-hidden="true">
                                {FEATURED_STORY.initials}
                            </div>
                            <div className="rss-author-meta">
                                <span className="rss-author-role">{FEATURED_STORY.role}</span>
                                <span className="rss-author-org">
                                    {FEATURED_STORY.org} · {FEATURED_STORY.location}
                                </span>
                            </div>
                        </div>
                    </div>

                    <aside className="rss-spotlight-outcome" aria-label="Measured outcome">
                        <span className="rss-outcome-kicker">Verified Outcome</span>
                        <span className="rss-outcome-metric">{FEATURED_STORY.metricHeadline}</span>
                        <span className="rss-outcome-caption">{FEATURED_STORY.metricLabel}</span>
                        <ul className="rss-outcome-list">
                            {FEATURED_STORY.highlights.map((item) => (
                                <li key={item}>
                                    <CheckCircle2 size={14} aria-hidden="true" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </aside>
                </Motion.article>

                {/* Sector Filter Bar */}
                <Motion.div
                    className="rss-filter-bar"
                    role="tablist"
                    aria-label="Filter testimonials by sector"
                    {...revealProps(0.16)}
                >
                    {SECTOR_FILTERS.map((filter) => {
                        const isActive = filter.id === activeFilter
                        return (
                            <button
                                key={filter.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                className={`rss-filter-pill ${isActive ? 'is-active' : ''}`}
                                onClick={() => setActiveFilter(filter.id)}
                            >
                                {isActive && (
                                    <Motion.span
                                        layoutId={prefersReducedMotion ? undefined : 'rss-testimonial-filter-bg'}
                                        className="rss-filter-pill-bg"
                                        transition={{ duration: 0.24, ease: EASE_ENTERPRISE }}
                                    />
                                )}
                                <span>{filter.label}</span>
                            </button>
                        )
                    })}
                </Motion.div>

                {/* Balanced 3-Column Dark-Glass Proof Grid */}
                <AnimatePresence mode="wait">
                    <Motion.div
                        key={activeFilter}
                        className="rss-testimonials-grid"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.26, ease: EASE_ENTERPRISE }}
                    >
                        {visibleItems.map((item, idx) => (
                            <Motion.article
                                key={item.id}
                                className="rss-proof-card"
                                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.12 }}
                                transition={{
                                    duration: 0.36,
                                    delay: prefersReducedMotion ? 0 : idx * 0.05,
                                    ease: EASE_ENTERPRISE,
                                }}
                            >
                                <div className="rss-proof-card-top">
                                    <span className="rss-product-tag">{item.product}</span>
                                    <span className="rss-outcome-pill">{item.outcome}</span>
                                </div>

                                <div className="rss-stars" aria-label="5 out of 5 stars">
                                    {[...Array(5)].map((_, sIdx) => (
                                        <Star key={sIdx} size={13} fill="currentColor" aria-hidden="true" />
                                    ))}
                                </div>

                                <p className="rss-proof-quote">“{item.quote}”</p>

                                <div className="rss-testimonial-author rss-testimonial-author--compact">
                                    <div className="rss-monogram-badge rss-monogram-badge--sm" aria-hidden="true">
                                        {item.initials}
                                    </div>
                                    <div className="rss-author-meta">
                                        <span className="rss-author-role">{item.role}</span>
                                        <span className="rss-author-org">
                                            {item.org} · {item.location}
                                        </span>
                                    </div>
                                </div>
                            </Motion.article>
                        ))}
                    </Motion.div>
                </AnimatePresence>
            </div>
        </section>
    )
}

export default Testimonials
