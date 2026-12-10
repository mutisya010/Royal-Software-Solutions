import {
    ArrowUpRight,
    Building2,
    Factory,
    GraduationCap,
    Hammer,
    HeartHandshake,
    Landmark,
    ShoppingBag,
    Sprout,
    Stethoscope,
    Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion as Motion, useReducedMotion } from 'framer-motion'

const EASE_ENTERPRISE = [0.22, 1, 0.36, 1]

const CORE_INDUSTRIES = [
    {
        id: 'education',
        name: 'Schools & Colleges',
        product: 'Fahari Academia',
        icon: GraduationCap,
        desc: 'Automated M-Pesa fee reconciliation, CBC & KCSE assessments, parent SMS receipts, and statutory payroll in one system.',
        tags: ['M-Pesa Paybill', 'CBC & KNEC', 'Parent SMS'],
        link: '/fahari-academia',
        cta: 'Explore Academia',
    },
    {
        id: 'saccos',
        name: 'SACCOs & Microfinance',
        product: 'Fahari Ledger',
        icon: Landmark,
        desc: 'Double-entry member deposits, guarantor-locked loans, M-Pesa C2B/B2C disbursements, and automated SASRA statutory packs.',
        tags: ['M-Pesa C2B & B2C', 'SASRA Ready', 'Member Portal'],
        link: '/fahari-ledger',
        cta: 'Explore Ledger',
    },
    {
        id: 'smes',
        name: 'SMEs, Retail & Distribution',
        product: 'Fahari Nexus',
        icon: ShoppingBag,
        desc: 'Multi-branch inventory, tiered LPO approvals, KRA eTIMS fiscal invoicing, and NHIF/NSSF payroll running in real time.',
        tags: ['KRA eTIMS', 'Multi-Branch Stock', 'LPO Approvals'],
        link: '/fahari-nexus',
        cta: 'Explore Nexus',
    },
    {
        id: 'ngos',
        name: 'NGOs & Foundations',
        product: 'Fahari Aid',
        icon: HeartHandshake,
        desc: 'Multi-donor grant tracking, field imprest reconciliation, beneficiary disbursements, and donor-ready IFRS audit trails.',
        tags: ['Multi-Donor Grants', 'Field Imprest', 'IFRS Audit'],
        link: '/get-quote',
        cta: 'Book NGO Demo',
    },
    {
        id: 'mdas',
        name: 'MDAs & Public Sector',
        product: 'Fahari Gov',
        icon: Building2,
        desc: 'Own-source revenue collection, digital permits, eCitizen & M-Pesa reconciliation, and PFM Act compliant vote-head accounting.',
        tags: ['eCitizen Sync', 'PFM Act Ledger', 'Permits & Cess'],
        link: '/get-quote',
        cta: 'Book MDA Demo',
    },
    {
        id: 'health',
        name: 'Health Institutions',
        product: 'Fahari Care',
        icon: Stethoscope,
        desc: 'Connected outpatient triage, ward billing, SHA pre-authorisations, pharmacy batch tracking, and lab result routing.',
        tags: ['SHA Claims', 'Triage & EMR', 'Pharmacy & Lab'],
        link: '/get-quote',
        cta: 'Book Health Demo',
    },
]

const ADJACENT_VERTICALS = [
    { name: 'Manufacturing', icon: Factory },
    { name: 'Logistics & Fleet', icon: Truck },
    { name: 'Construction', icon: Hammer },
    { name: 'Agribusiness', icon: Sprout },
]

const Industries = () => {
    const prefersReducedMotion = useReducedMotion()

    const revealProps = (delay = 0) =>
        prefersReducedMotion
            ? { initial: false, whileInView: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 14 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.14 },
                  transition: { duration: 0.4, delay, ease: EASE_ENTERPRISE },
              }

    return (
        <section id="industries" className="rss-industries-section" aria-labelledby="industries-heading">
            <div className="rss-industries-glow" aria-hidden="true" />

            <div className="rss-industries-container">
                <Motion.div className="rss-industries-header" {...revealProps(0)}>
                    <span className="rss-section-kicker">Sectors We Power</span>
                    <h2 id="industries-heading" className="rss-industries-title">
                        Industries We Serve
                    </h2>
                    <p className="rss-industries-subtitle">
                        Six production-ready institutional suites tailored for East African compliance, payments, and daily operations.
                    </p>
                </Motion.div>

                <div className="rss-industries-grid">
                    {CORE_INDUSTRIES.map((sector, index) => {
                        const Icon = sector.icon
                        return (
                            <Motion.article
                                key={sector.id}
                                className="rss-sector-card"
                                {...revealProps(0.05 + index * 0.06)}
                            >
                                <div className="rss-sector-card-top">
                                    <span className="rss-sector-icon-badge" aria-hidden="true">
                                        <Icon size={20} />
                                    </span>
                                    <div className="rss-sector-badges">
                                        <span className="rss-product-tag">{sector.product}</span>
                                        <span className="rss-ready-pill">
                                            <span className="rss-live-tag-dot" aria-hidden="true" />
                                            Ready
                                        </span>
                                    </div>
                                </div>

                                <div className="rss-sector-card-body">
                                    <h3>{sector.name}</h3>
                                    <p>{sector.desc}</p>
                                </div>

                                <div className="rss-sector-tags" aria-label={`${sector.name} capabilities`}>
                                    {sector.tags.map((tag) => (
                                        <span key={tag} className="rss-sector-tag">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <Link to={sector.link} className="rss-sector-link">
                                    <span>{sector.cta}</span>
                                    <ArrowUpRight size={15} aria-hidden="true" />
                                </Link>
                            </Motion.article>
                        )
                    })}
                </div>

                {/* Adjacent Enterprise Verticals Strip */}
                <Motion.div className="rss-also-strip" {...revealProps(0.24)}>
                    <span className="rss-also-label">Also powering</span>
                    <div className="rss-also-pills">
                        {ADJACENT_VERTICALS.map((vert) => {
                            const Icon = vert.icon
                            return (
                                <span key={vert.name} className="rss-also-pill">
                                    <Icon size={15} aria-hidden="true" />
                                    <span>{vert.name}</span>
                                </span>
                            )
                        })}
                    </div>
                </Motion.div>
            </div>
        </section>
    )
}

export default Industries
